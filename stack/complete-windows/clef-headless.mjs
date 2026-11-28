import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [directory, surface] = process.argv.slice(2);
assert(directory && ['web', 'desktop'].includes(surface), 'Usage: node clef-headless.mjs INSTALL_ROOT web|desktop');
const root = resolve(directory);
const require = createRequire(join(root, 'package.json'));
const { parse } = require('yaml');
const rows = parse(readFileSync(join(root, 'home/profiles', surface, 'cordis.patch.yml'), 'utf8'));
const pluginRows = rows.find(row => row.insert);
const presetIds = ['cloud-coding', 'local-lean', 'townreporter-clef'];
pluginRows.insert = pluginRows.insert.filter(row => presetIds.includes(row.config?.id));
const clef = pluginRows.insert.find(row => row.id === 'townreporter-clef').config.plugins.find(row => row.id === 'mcp-clef-local');
const settings = JSON.parse(readFileSync(clef.config.args[1], 'utf8'));
const config = JSON.parse(readFileSync(join(root, 'components.json'), 'utf8'));
assert.equal(settings.origin, `http://127.0.0.1:${config.ports.ollama}`);
assert.equal(rows.find(row => row.id === 'agent-preset-registry').config.default, 'cloud-coding');

const home = mkdtempSync(join(tmpdir(), 'dsh-clef-headless-'));
const body = 'City Council Agenda. April 7, 2026.';
const model = 'clef-flash:pilot-4k';
const requests = [];
const failures = [];
const server = createServer(async (req, res) => {
  try {
    assert.equal(req.method, 'POST');
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const input = JSON.parse(Buffer.concat(chunks));
    assert.equal(input.model, model);
    requests.push(req.url);
    let output;
    if (req.url === '/api/show') {
      output = {
        capabilities: ['decision', 'vision'], parameters: 'num_ctx 4096',
        details: { family: 'clef', format: 'gguf', quantization_level: 'Q8_0' },
        modelfile: [
          'FROM C:\\mock\\sha256-d7c352faf1bdd9ea24d0b9347e8eb1eb4bbadeff6c02383bf750215a74f2f1f1',
          'FROM C:\\mock\\sha256-a98ed89767816b8505e126904c4f9102976d35c88321d9deb97ac67d1626d143',
        ].join('\n'),
      };
    } else {
      assert.equal(req.url, '/v1/systemone');
      assert.equal(input.keep_alive, 0);
      assert(input.state.includes(body));
      assert.deepEqual(Object.keys(input.questions).sort(), ['document_type', 'meeting_date']);
      output = {
        model, usage: { input_tokens: 120, output_tokens: 0 },
        answers: {
          document_type: { type: 'choice', choice: 'agenda', probabilities: { agenda: .9, minutes: .02, public_notice: .03, other: .03, unclear: .02 }, confidence: .8 },
          meeting_date: { type: 'choice', choice: 'yes', probabilities: { yes: .98, no: .02 }, confidence: .9 },
        },
      };
    }
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(output));
  } catch (error) {
    failures.push(error.message);
    res.writeHead(502).end();
  }
});

let app;
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const fixtureSettings = join(home, 'clef-settings.json');
  writeFileSync(fixtureSettings, JSON.stringify({ ...settings, origin }));
  clef.config.args[1] = fixtureSettings;
  const providers = rows.find(row => row.id === 'llm-pi-ai').config.providers;
  for (const provider of Object.values(providers)) provider.baseURL = `${origin}/v1`;
  const profileDirectory = join(home, 'profiles', surface);
  mkdirSync(profileDirectory, { recursive: true });
  writeFileSync(join(profileDirectory, 'package.json'), readFileSync(join(root, 'home/profiles', surface, 'package.json')));
  writeFileSync(join(profileDirectory, 'cordis.patch.yml'), JSON.stringify(rows));
  Object.assign(process.env, {
    DSH_HOME: home, DSH_AGENTS_HOME: join(home, 'agents'), DSH_TELEMETRY_DISABLED: '1',
    DSH_OLLAMA_LOCAL_TOKEN: 'fixture-only', DSH_CLIENT_VERSION: config.dsh,
  });
  process.chdir(home);
  const [{ runProfile }, { loadLayeredEnv }, { scopeOf }] = await Promise.all([
    'dsh/lib/profile-boot.js', 'dsh-app-boot/lib/index.js', 'dsh-scope/lib/index.js',
  ].map(entry => import(pathToFileURL(join(root, 'node_modules/@deepseek-ai', entry)))));
  app = await runProfile({ profile: surface, patchFiles: [], args: ['--no-open', '--host', '127.0.0.1', '--port', '0'], environment: loadLayeredEnv('dsh', home) });
  const { ctx } = app;
  const sessions = ctx.get('sessionController');
  const toolName = 'mcp__clef_local__classify_document';
  assert(!ctx.tools.get(toolName));
  for (const id of presetIds) {
    const { sessionId } = await sessions.create({ cwd: home, agentPreset: id });
    const agent = ctx.agents.get(sessionId);
    const scope = scopeOf(agent.ctx);
    assert(scope);
    const tool = ctx.tools.get(toolName, scope);
    if (id !== 'townreporter-clef') {
      assert(!tool, id);
      continue;
    }
    assert(tool, 'Clef tool is not exposed to its opt-in preset');
    assert.deepEqual(requests, [], 'Opening sessions must not invoke Clef');
    const result = JSON.stringify(await tool.execute({ text: body }, { agent, signal: AbortSignal.timeout(10000) }));
    assert.match(result, /agenda/i);
    assert.doesNotMatch(result, /"isError":true/);
  }
  assert.deepEqual(failures, []);
  assert.deepEqual(requests, ['/api/show', '/v1/systemone']);
  console.log('CLEF_VERIFICATION ' + JSON.stringify({ surface, fixture: 'loopback HTTP mock', defaultAndWorkerToolAbsent: true, requests, actualModelRequests: 0 }));
} finally {
  process.chdir(root);
  try {
    await app?.ctx.fiber.dispose();
  } finally {
    server.closeAllConnections();
    await new Promise(resolveClose => server.close(resolveClose));
    rmSync(home, { recursive: true, force: true });
  }
}
