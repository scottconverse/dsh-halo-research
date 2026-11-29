export const inject = ['agents', 'goals', 'jobs', 'sessionController'];

const REASON = 'stopped by the user in Desktop';
const WAIT_FOR_SETTLEMENT_MS = 2 ** 31 - 1;

export function apply(ctx) {
  const commands = ctx.sessionController.commands;
  if (typeof commands?.cancel !== 'function') {
    throw new Error('Desktop goal stop requires the rc.5 session controller');
  }

  const originalCancel = commands.cancel;
  const lifetime = new AbortController();
  const waiting = new Set();

  function stopJobs(owner) {
    for (const job of ctx.jobs.list(owner)) {
      if (job.owner !== owner || !['running', 'stopping'].includes(job.status) || waiting.has(job.id)) continue;
      const signal = new AbortController();
      waiting.add(job.id);
      // A registry waiter marks the settlement as awaited. The job tools
      // then retain the result without sending an automatic completion turn.
      void ctx.jobs.wait(job.id, WAIT_FOR_SETTLEMENT_MS, owner, AbortSignal.any([lifetime.signal, signal.signal]))
        .catch(error => {
          if (!lifetime.signal.aborted && !signal.signal.aborted) {
            ctx.logger.warn('Could not observe stopped Desktop job %s: %s', job.id, String(error));
          }
        })
        .finally(() => waiting.delete(job.id));
      try {
        if (job.status === 'running') ctx.jobs.kill(job.id, owner, REASON);
      } catch (error) {
        signal.abort();
        ctx.logger.warn('Could not stop Desktop job %s: %s', job.id, String(error));
      }
    }
  }

  ctx.on('goal/changed', ({ agent, change }) => {
    if (change.operation === 'pause' && ctx.agents.currentInitiator() !== agent) stopJobs(agent.id);
  });

  function cancel(request) {
    // Keep native access/ownership checks and ordinary turn cancellation.
    const result = originalCancel.call(this, request);
    const agent = ctx.agents.get(request.sessionId);
    if (agent) {
      try {
        const goal = ctx.goals.get(agent);
        if (goal?.phase === 'active') ctx.goals.pause(agent, { id: goal.id, revision: goal.revision });
      } finally {
        stopJobs(agent.id);
      }
    }
    return result;
  }

  ctx.effect(() => {
    commands.cancel = cancel;
    return () => {
      if (commands.cancel === cancel) commands.cancel = originalCancel;
      lifetime.abort();
    };
  });
}
