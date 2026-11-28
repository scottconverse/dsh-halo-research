import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { MODEL, SOURCE, prepareModel, readOrigin } from './ollama.mjs';

const pinnedSource = '73e026ff389b28464bb26f8978f3164851a76832f0d339032747e2c56f98ea29';
const alias = {
  capabilities: ['decision', 'vision'],
  details: { family: 'clef', format: 'gguf', quantization_level: 'Q8_0' },
  parameters: 'num_ctx                        4096',
  modelfile: [
    '# Generated Modelfile',
    '# FROM clef-flash:pilot-4k',
    'FROM C:\\Pilot store\\sha256-d7c352faf1bdd9ea24d0b9347e8eb1eb4bbadeff6c02383bf750215a74f2f1f1',
    'FROM C:\\Pilot store\\sha256-a98ed89767816b8505e126904c4f9102976d35c88321d9deb97ac67d1626d143',
    'PARAMETER num_ctx 4096',
  ].join('\r\n'),
};

async function fixture(t, dispatch) {
  const calls = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const request = { route: req.url, method: req.method, body: chunks.length ? JSON.parse(Buffer.concat(chunks)) : undefined };
    calls.push(request);
    const data = dispatch(request);
    res.writeHead(data ? 200 : 404, { 'content-type': 'application/json' }).end(JSON.stringify(data ?? {}));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  return { calls, origin: new URL(`http://127.0.0.1:${server.address().port}`) };
}

async function settings(t, origin) {
  const folder = await mkdtemp(join(tmpdir(), 'dsh-clef-test-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const file = join(folder, 'settings.json');
  await writeFile(file, JSON.stringify({ origin }));
  return file;
}

async function mcp(t, origin) {
  const file = await settings(t, origin);
  const child = spawn(process.execPath, [fileURLToPath(new URL('./mcp.mjs', import.meta.url)), file], {
    windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'],
  });
  const exit = once(child, 'exit');
  const lines = createInterface({ input: child.stdout });
  const queue = lines[Symbol.asyncIterator]();
  t.after(async () => {
    child.stdin.end();
    assert.deepEqual(await exit, [0, null]);
  });
  let id = 0;
  return async (method, params) => {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }) + '\n');
    const { value } = await queue.next();
    const response = JSON.parse(value);
    assert.equal(response.id, id);
    return response.result;
  };
}

const choice = (choice, probabilities) => ({ type: 'choice', choice, probabilities });
const answers = {
  document_type: choice('agenda', { agenda: .9, minutes: .02, public_notice: .03, other: .03, unclear: .02 }),
  meeting_date: choice('yes', { yes: .98, no: .02 }),
};

test('MCP advertises one read-only tool and submits only fixed local questions', { timeout: 10_000 }, async t => {
  const { origin, calls } = await fixture(t, ({ route }) => {
    if (route === '/api/show') return alias;
    if (route === '/v1/systemone') return { model: MODEL, answers };
  });
  const request = await mcp(t, origin.href);
  const list = await request('tools/list');
  assert.deepEqual(list.tools.map(({ name, annotations }) => [name, annotations.readOnlyHint]), [['classify_document', true]]);
  assert.deepEqual(calls, []);
  const image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j44sAAAAASUVORK5CYII=';
  const result = await request('tools/call', { name: 'classify_document', arguments: { text: 'City Council agenda', image_base64: image } });
  assert.deepEqual(JSON.parse(result.content[0].text).answers, answers);
  const [show, classify] = calls;
  assert.deepEqual(calls.map(call => [call.method, call.route]), [['POST', '/api/show'], ['POST', '/v1/systemone']]);
  assert.deepEqual(show.body, { model: MODEL });
  assert.equal(classify.body.model, MODEL);
  assert.equal(classify.body.keep_alive, 0);
  assert.deepEqual(classify.body.images, [image]);
  assert.deepEqual(Object.keys(classify.body.questions), ['document_type', 'meeting_date']);
  const bad = await request('tools/call', { name: 'classify_document', arguments: { text: 'Agenda', model: 'clef:cloud' } });
  assert.equal(bad.isError, true);
  assert.equal(calls.length, 2);
});

test('A changed alias is rejected before inference', { timeout: 10_000 }, async t => {
  const { origin, calls } = await fixture(t, ({ route }) => route === '/api/show' ? { ...alias, parameters: 'num_ctx 16384' } : undefined);
  const request = await mcp(t, origin.href);
  const result = await request('tools/call', { name: 'classify_document', arguments: { text: 'City Council agenda' } });
  assert.equal(result.isError, true);
  assert.match(result.content[0].text, /unexpected/);
  assert.deepEqual(calls.map(call => call.route), ['/api/show']);
});

test('Setup derives the verified 4K alias without a pull or inference when the source is present', { timeout: 10_000 }, async t => {
  const { origin, calls } = await fixture(t, ({ route }) => {
    if (route === '/api/ps') return { models: [] };
    if (route === '/api/tags') return { models: [{ name: SOURCE, digest: pinnedSource }] };
    if (route === '/api/create') return { status: 'success' };
    if (route === '/api/show') return alias;
  });
  const outcome = await prepareModel(origin);
  assert.equal(outcome.model, MODEL);
  assert.equal(outcome.context, 4096);
  assert.deepEqual(calls.map(call => call.route), ['/api/ps', '/api/tags', '/api/create', '/api/show', '/api/ps']);
  assert.deepEqual(calls[2].body, { from: SOURCE, model: MODEL, parameters: { num_ctx: 4096 }, stream: false });
});

test('Setup refuses unexpected catalog digests and non-loopback settings', { timeout: 10_000 }, async t => {
  const badSettings = await settings(t, 'https://api.cloudflare.com:443');
  await assert.rejects(readOrigin(badSettings), /127\.0\.0\.1/);
  const { origin, calls } = await fixture(t, ({ route }) => {
    if (route === '/api/ps') return { models: [] };
    if (route === '/api/tags') return { models: [{ name: SOURCE, digest: 'unknown' }] };
  });
  await assert.rejects(prepareModel(origin), /different digest/);
  assert.deepEqual(calls.map(call => call.route), ['/api/ps', '/api/tags']);
});
