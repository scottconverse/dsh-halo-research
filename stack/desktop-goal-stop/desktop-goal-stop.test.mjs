import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import test from 'node:test';
import { apply } from './index.mjs';

function fixture(t, { jobs = [], goal, nativeError, killError } = {}) {
  const lead = { id: 'lead' };
  const other = { id: 'other' };
  const agents = new Map([[lead.id, lead], [other.id, other]]);
  const callbacks = new Map();
  const waits = new Map();
  const calls = [];
  const warnings = [];
  const accepted = { accepted: true };
  let initiator;
  let goalState = goal;
  let restore;
  const originalCancel = function (request) {
    assert.equal(this, commands);
    calls.push(['nativeCancel', request]);
    if (nativeError) throw nativeError;
    return accepted;
  };
  const commands = { cancel: originalCancel };
  const ctx = {
    agents: {
      get: id => agents.get(id),
      currentInitiator: () => initiator,
    },
    goals: {
      get: () => goalState,
      pause(agent, ref) {
        calls.push(['pause', agent.id, ref]);
        goalState = { ...goalState, phase: 'paused' };
        callbacks.get('goal/changed')({ agent, change: { operation: 'pause' } });
      },
    },
    jobs: {
      list: () => jobs,
      wait(id, timeout, owner, signal) {
        assert.ok(timeout > 0);
        calls.push(['wait', id, owner]);
        return new Promise((resolve, reject) => {
          waits.set(id, { resolve, signal });
          signal.addEventListener('abort', () => reject(signal.reason), { once: true });
        });
      },
      kill(id, owner, reason) {
        calls.push(['kill', id, owner]);
        assert.equal(waits.get(id).signal.aborted, false);
        assert.match(reason, /stopped by the user/i);
        if (killError) throw killError;
      },
    },
    sessionController: { commands },
    logger: { warn: (...args) => warnings.push(args) },
    on: (name, callback) => callbacks.set(name, callback),
    effect: install => { restore = install(); },
  };
  apply(ctx);
  const dispose = () => {
    restore?.();
    restore = undefined;
  };
  t.after(dispose);
  return {
    accepted, calls, commands, dispose, originalCancel, waits, warnings,
    pause({ asAgent = false, operation = 'pause' } = {}) {
      initiator = asAgent ? lead : undefined;
      callbacks.get('goal/changed')({ agent: lead, change: { operation } });
    },
  };
}

test('human goal pause waits first and kills only running jobs owned by the session', async t => {
  const running = { id: 'first', owner: 'lead', status: 'running' };
  const f = fixture(t, {
    jobs: [
      running,
      { id: 'foreign', owner: 'other', status: 'running' },
      { id: 'unowned', status: 'running' },
      { id: 'finished', owner: 'lead', status: 'completed' },
      { id: 'stopping', owner: 'lead', status: 'stopping' },
    ],
  });
  f.pause({ asAgent: true });
  f.pause({ operation: 'edit' });
  assert.deepEqual(f.calls, []);
  f.pause();
  f.pause();
  assert.deepEqual(f.calls, [
    ['wait', 'first', 'lead'],
    ['kill', 'first', 'lead'],
    ['wait', 'stopping', 'lead'],
  ]);
  running.status = 'killed';
  f.waits.get('first').resolve(running);
  await setImmediate();
  f.pause();
  assert.equal(f.calls.length, 3);
});

test('Stop preserves native cancellation and pauses the active goal without duplicate kills', t => {
  const f = fixture(t, {
    goal: { id: 'goal', revision: 3, phase: 'active' },
    jobs: [{ id: 'job', owner: 'lead', status: 'running' }],
  });
  const request = { sessionId: 'lead' };
  assert.equal(f.commands.cancel(request), f.accepted);
  assert.deepEqual(f.calls, [
    ['nativeCancel', request],
    ['pause', 'lead', { id: 'goal', revision: 3 }],
    ['wait', 'job', 'lead'],
    ['kill', 'job', 'lead'],
  ]);
});

test('Stop also cancels session jobs when the goal is already paused or missing', t => {
  for (const goal of [{ id: 'goal', revision: 3, phase: 'paused' }, undefined]) {
    const f = fixture(t, {
      goal,
      jobs: [{ id: 'job', owner: 'lead', status: 'running' }],
    });
    const request = { sessionId: 'lead' };
    assert.equal(f.commands.cancel(request), f.accepted);
    assert.deepEqual(f.calls, [
      ['nativeCancel', request],
      ['wait', 'job', 'lead'],
      ['kill', 'job', 'lead'],
    ]);
  }
});

test('native rejection is propagated before any goal or job mutation', t => {
  const nativeError = new Error('session ownership rejected');
  const f = fixture(t, {
    nativeError,
    goal: { id: 'goal', revision: 3, phase: 'active' },
    jobs: [{ id: 'job', owner: 'lead', status: 'running' }],
  });
  const request = { sessionId: 'lead' };
  assert.throws(() => f.commands.cancel(request), error => error === nativeError);
  assert.deepEqual(f.calls, [['nativeCancel', request]]);
});

test('disposal aborts owned waiters and restores the native method', async t => {
  const f = fixture(t, { jobs: [{ id: 'job', owner: 'lead', status: 'running' }] });
  f.pause();
  const observer = f.waits.get('job').signal;
  assert.equal(observer.aborted, false);
  f.dispose();
  await setImmediate();
  assert.equal(observer.aborted, true);
  assert.equal(f.commands.cancel, f.originalCancel);
  assert.deepEqual(f.warnings, []);
});

test('disposal leaves a later replacement of the native method in place', t => {
  const f = fixture(t);
  const later = () => ({ accepted: true });
  f.commands.cancel = later;
  f.dispose();
  assert.equal(f.commands.cancel, later);
});

test('a job kill failure clears its waiter and allows retry', async t => {
  const f = fixture(t, {
    killError: new Error('job registry unavailable'),
    jobs: [{ id: 'job', owner: 'lead', status: 'running' }],
  });
  f.pause();
  assert.equal(f.waits.get('job').signal.aborted, true);
  await setImmediate();
  f.pause();
  assert.deepEqual(f.calls, [
    ['wait', 'job', 'lead'],
    ['kill', 'job', 'lead'],
    ['wait', 'job', 'lead'],
    ['kill', 'job', 'lead'],
  ]);
  assert.equal(f.warnings.length, 2);
});
