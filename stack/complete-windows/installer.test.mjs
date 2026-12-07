import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { build } from './build.mjs';
import { inside, verifyBundle, download, digest } from './files.mjs';
import { profile, MODEL } from './profile.mjs';
const source = path.dirname(fileURLToPath(import.meta.url));
const components = JSON.parse(fs.readFileSync(path.join(source, 'components.json')));

test('both installer profiles activate the bundled native Claude picker independently of delegation', async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-claude-bundle-'));
  try {
    const output = path.join(parent, 'bundle');
    build(output);
    const manifest = verifyBundle(output);
    for (const name of ['cli-provider.mjs', 'cli-runtime.mjs', 'cli-metrics.mjs', 'native-continuity.mjs']) {
      const relative = `stack/provider-integration/${name}`;
      assert.equal(manifest.files.find(row => row.path === relative)?.sha256, digest(path.join(source, '../provider-integration', name)));
    }
    const expected = ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-4-5-20251001', 'claude-haiku-5-5'];
    for (const surface of ['web', 'desktop']) {
      const rows = profile(output, components, surface);
      assert.equal(rows.find(row => row.id === 'agent-default-model').config.model, MODEL);
      const plugins = rows.find(row => row.insert).insert;
      const native = plugins.find(row => row.id === 'complete-native-claude');
      assert.equal(native.config.claudeConfigDir, plugins.find(row => row.id === 'complete-claude-code').config.env.CLAUDE_CONFIG_DIR);
      assert.equal(native.config.claudeExecutable, path.join(output, 'node_modules/@anthropic-ai/claude-code/bin/claude.exe'));
      assert.equal(native.config.dataRoot, path.join(output, 'data/claude-native'));
      const plugin = await import(native.name);
      let models;
      await plugin.apply({llm: {registerAdapter: (providers, adapter) => {
        assert.deepEqual(providers, ['claude-cli']);
        models = adapter.listModels('claude-cli');
      }}}, native.config);
      const catalog = await models;
      assert.deepEqual(catalog.map(model => model.id), expected);
      assert.equal(catalog[0].reasoning.defaultEffort, 'medium');
      assert.equal(catalog[1].reasoning.defaultEffort, 'high');
      assert(catalog.slice(2).every(model => model.reasoning === undefined));
    }
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('new profiles isolate paths, preserve exact cloud Low and bound local contexts', () => {
  const root = path.resolve('C:/DSH installation with spaces');
  const rows = profile(root, components);
  const config = rows.find(row => row.id === 'llm-pi-ai').config.providers.ollama;
  assert.equal(config.baseURL, 'http://127.0.0.1:11435/v1');
  const cloud = config.models.find(model => model.id === MODEL);
  assert.equal(cloud.contextWindow, 1048576); assert.deepEqual(cloud.reasoningEfforts, { low: 'low' });
  assert.equal(rows.find(row => row.id === 'agent-default-model').config.reasoningEffort, 'low');
  for (const model of config.models.filter(model => model.id !== MODEL)) {
    assert.equal(model.contextWindow, 16384); assert.equal(model.maxTokens, 4096);
    assert.equal(model.reasoningEfforts, undefined);
  }
  const inserted = rows.find(row => row.insert).insert;
  assert.equal(inserted.find(row => row.id === 'portable-three-role').config.stateFile, path.join(root, 'home/storages/three-role/projects.json'));
  assert.equal(inserted.find(row => row.id === 'complete-xerj').config.command, path.join(root, 'tools/node/node.exe'));
  assert(!JSON.stringify(rows).includes('C:/Users/scott'));
  // Local route uses the supported native model selector, not an illegal
  // host service declaration inside an agent-plane preset.
  assert(!inserted.filter(row => row.name === '@deepseek-ai/dsh-agent-preset').some(row => row.config.plugins.some(plugin => plugin.name === '@deepseek-ai/dsh-agent-default-model')));
  assert.deepEqual(rows.find(row => row.id === 'ui-workspace'), {
    id: 'ui-workspace', name: '@deepseek-ai/dsh-client-ui-workspace', disabled: true,
  });
  assert.equal(inserted.find(row => row.id === 'ui-workspace-neutral-default').name,
    pathToFileURL(path.join(root, 'home/plugins/halo-neutral-workspace/lib/index.js')).href);
  const desktop = profile(root, components, 'desktop');
  assert(!desktop.some(row => ['webserver', 'web-runtime', 'ui-workspace'].includes(row.id)));
  assert(!JSON.stringify(desktop).includes('ui-workspace-neutral-default'));
  assert(!JSON.stringify(desktop).includes('scott-verdict-goal-limit-command'));
});
test('bundle contains public implementations and detects tampering; existing outputs survive', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-bundle-'));
  try {
    const output = path.join(parent, 'bundle'); build(output);
    const manifest = verifyBundle(output);
    assert(manifest.files.some(row => row.path === 'stack/three-role/no-progress-guard.mjs'));
    assert(manifest.files.some(row => row.path.endsWith('mission-control.mjs')));
    assert(manifest.files.some(row => row.path === 'stack/neutral-workspace/prepare-overlay.mjs'));
    assert(!manifest.files.some(row => /node_modules|settings.yaml|storages|sessions|credentials/.test(row.path)));
    assert.throws(() => build(output), /already exists/);
    const file = path.join(output, 'components.json'); fs.appendFileSync(file, ' ');
    assert.throws(() => verifyBundle(output), /Integrity mismatch/);
  } finally { fs.rmSync(parent, { recursive: true, force: true }); }
});
test('path traversal and cached artifact corruption fail closed', async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-download-'));
  try {
    for (const value of ['../escape', '..\\escape', path.resolve(parent, 'absolute')]) assert.throws(() => inside(parent, value), /Unsafe|escapes/);
    const file = path.join(parent, 'archive.zip'); fs.writeFileSync(file, 'original');
    const sha256 = digest(file);
    await download(file, { sha256, url: 'https://invalid.example/no-network-required' });
    fs.appendFileSync(file, 'corruption');
    await assert.rejects(download(file, { sha256, url: 'https://invalid.example' }), /Integrity mismatch/);
    assert.equal(fs.readFileSync(file, 'utf8'), 'originalcorruption');
  } finally { fs.rmSync(parent, { recursive: true, force: true }); }
});

test('archive hashing handles multiple chunks and a partial final chunk', () => {
  const parent=fs.mkdtempSync(path.join(os.tmpdir(),'dsh-hash-'));
  try {
    const bytes=crypto.randomBytes(2*1024*1024+17),file=path.join(parent,'archive');fs.writeFileSync(file,bytes);
    for(const [algorithm,encoding] of [['sha256','hex'],['sha512','base64']])
      assert.equal(digest(file,algorithm,encoding),crypto.createHash(algorithm).update(bytes).digest(encoding));
  } finally {fs.rmSync(parent,{recursive:true,force:true});}
});


test('current hosts and embedded Desktop dashboard are pinned and bundled with private ownership', () => {
  const runtime=JSON.parse(fs.readFileSync(path.join(source,'runtime-package.json')));
  assert.equal(components.version,'0.1.8');
  assert.equal(components.dsh,'0.2.2-rc.5');
  assert.ok(components.desktop.url.endsWith('/stable/deepseek-harness-0.2.2-rc.5-win-x64.exe'));
  for(const [name,pin] of Object.entries(runtime.dependencies)) if(name.startsWith('@deepseek-ai/')) assert.equal(pin,components.dsh,name);
  const root=path.resolve('C:/DSH Complete new root');
  const desktop=profile(root,components,'desktop').find(row=>row.insert).insert;
  const panel=desktop.find(row=>row.id==='desktop-mission-control');
  assert.equal(panel.config.port,3191);
  assert.equal(panel.config.deploymentRoot,root);
  assert.equal(panel.config.repositoryProfile,path.join(root,'desktop-profile/cordis.patch.yml'));
  assert.equal(panel.config.ollamaOnly,true);
  assert.equal(panel.config.ollamaOrigin,'http://127.0.0.1:11435');
  assert(!profile(root,components,'web').find(row=>row.insert).insert.some(row=>row.id==='desktop-mission-control'));
  const goalStop = desktop.filter(row => row.id === 'desktop-goal-stop');
  assert.deepEqual(goalStop, [{id: 'desktop-goal-stop',
    name: pathToFileURL(path.join(root, 'stack/desktop-goal-stop/index.mjs')).href}]);
  assert(!profile(root,components,'web').find(row=>row.insert).insert.some(row=>row.id==='desktop-goal-stop'));
  assert.equal(new Set(Object.values(components.ports)).size,Object.values(components.ports).length);
  for(const port of [3080,3090,3091,9200,18080])assert(!Object.values(components.ports).includes(port));
  const parent=fs.mkdtempSync(path.join(os.tmpdir(),'dsh-embedded-'));
  try{
    const output=path.join(parent,'bundle');build(output);const manifest=verifyBundle(output);
    for(const name of ['index.mjs','client.js','dashboard.mjs','package.json','cordis.patch.yml'])assert(manifest.files.some(row=>row.path==='stack/desktop-mission-control/'+name));
    const goalModule = manifest.files.find(row => row.path === 'stack/desktop-goal-stop/index.mjs');
    assert.ok(goalModule);
    assert.equal(goalModule.sha256, digest(path.resolve(source, '../desktop-goal-stop/index.mjs')));
    assert(manifest.files.some(row=>row.path==='stack/complete-windows/web-runtime.mjs'));
    for (const name of ['preset-sync.mjs', 'web-connection-guard.mjs', 'output-budget-patch.mjs', 'adapter-integrity-patch.mjs', 'ollama-timeout-fetch.mjs', 'web-fetch-evidence-patch.mjs', 'interrupted-command-recovery-patch.mjs']) {
      const row = manifest.files.find(file => file.path === 'stack/stock-dsh/' + name);
      assert.ok(row, name);
      assert.equal(row.sha256, digest(path.resolve(source, '../stock-dsh', name)));
    }
    assert(fs.readFileSync(path.join(output,'stack/desktop-mission-control/client.js'),'utf8').includes("const ORIGIN = 'http://127.0.0.1:3191'"));
  }finally{fs.rmSync(parent,{recursive:true,force:true});}
});

test('installer bundles the pinned Desktop rename opt-in and leaves both stock profiles unchanged by default', () => {
  const root = path.resolve('C:/DSH optional rename');
  const entries = (host, desktopRenamePlugins) => profile(root, components, host, { desktopRenamePlugins })
    .find(row => row.insert).insert;
  const tabs = rows => rows.filter(row => row.id === 'ui-session-tabs');
  assert.deepEqual(tabs(entries('desktop', true)), [{ id: 'ui-session-tabs', name: 'dsh-session-tabs' }]);
  assert.deepEqual(tabs(entries('desktop', false)), []);
  assert.deepEqual(tabs(entries('web', true)), []);

  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-desktop-rename-'));
  try {
    const output = path.join(parent, 'bundle');
    build(output);
    const expected = ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml',
      'patches/dsh-activity-view@0.1.0.patch', 'patches/dsh-session-tabs@0.1.0.patch'];
    const prefix = 'stack/complete-windows/desktop-ui/';
    const files = verifyBundle(output).files.filter(row => row.path.startsWith(prefix));
    assert.deepEqual(files.map(row => row.path.slice(prefix.length)).sort(), expected.sort());
    for (const row of files.filter(row => row.path.includes('/patches/'))) {
      assert.equal(row.sha256, digest(path.resolve(source, '../desktop-tuning/ui-plugins-profile/patches', path.basename(row.path))));
    }
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('Clef is scoped to the opt-in preset and bundled for the private Ollama service', () => {
  const root = path.resolve('C:/DSH Complete verified');
  const toolsWithClef = plugins => plugins.some(plugin => plugin.config?.serverName === 'clef_local');
  for (const host of ['web', 'desktop']) {
    const rows = profile(root, components, host);
    assert.equal(rows.find(row => row.id === 'agent-preset-registry').config.default, 'cloud-coding');
    const entries = rows.find(row => row.insert).insert;
    assert(!toolsWithClef(entries));
    const presets = entries.filter(row => row.name === '@deepseek-ai/dsh-agent-preset').map(row => row.config);
    assert.deepEqual(presets.filter(row => toolsWithClef(row.plugins)).map(row => row.id), ['townreporter-clef']);
    const clef = presets.find(row => row.id === 'townreporter-clef').plugins.find(row => row.id === 'mcp-clef-local');
    assert.equal(clef.config.command, path.join(root, 'tools/node/node.exe'));
    assert.deepEqual(clef.config.args, ['mcp.mjs', 'settings.json'].map(name => path.join(root, 'stack/clef-townreporter', name)));
    assert(!rows.find(row => row.id === 'llm-pi-ai').config.providers.ollama.models.some(model => model.id.includes('clef')));
  }
  assert(!components.models.some(model => model.id.includes('clef')));
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-clef-bundle-'));
  try {
    const output = path.join(parent, 'bundle'); build(output);
    const manifest = verifyBundle(output);
    for (const name of ['mcp.mjs', 'questions.json', 'settings.json', 'ollama.mjs', 'prepare-model.mjs', 'README.md']) {
      assert(manifest.files.some(row => row.path === `stack/clef-townreporter/${name}`));
    }
    const settings = JSON.parse(fs.readFileSync(path.join(output, 'stack/clef-townreporter/settings.json'), 'utf8'));
    assert.equal(settings.origin, `http://127.0.0.1:${components.ports.ollama}`);
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('both hosts keep Browse in the paired lead variants and isolate all companion ports', () => {
  const root = path.resolve('C:/DSH Complete verified');
  for (const host of ['web', 'desktop']) {
    const rows = profile(root, components, host);
    assert.equal(rows.find(row => row.id === 'agent-preset-registry').config.default, 'cloud-coding');
    const providers = rows.find(row => row.id === 'llm-pi-ai').config.providers;
    for (const [id, port, context] of [
      ['strata-halo-auto', 8181, 131072], ['strata-5070ti', 8182, 32768], ['strata-halo-capped', 8183, 32768],
    ]) {
      assert.equal(providers[id].baseURL, 'http://127.0.0.1:' + port + '/v1');
      assert.equal(providers[id].models[0].contextWindow, context);
    }
    const entries = rows.find(row => row.insert).insert;
    const presets = entries.filter(row => row.name === '@deepseek-ai/dsh-agent-preset').map(row => row.config);
    assert(!entries.some(row => row.id === 'mcp-halo-browse'));
    assert.deepEqual(presets.filter(row => row.plugins.some(plugin => plugin.id === 'mcp-halo-browse')).map(row => row.id),
      ['local-5070-browse', 'local-5070-capped-browse']);
    const worker = presets.find(row => row.id === 'local-lean');
    assert(!worker.plugins.some(row => ['mcp-halo-browse', 'tool-subagent'].includes(row.id)));
    for (const lead of presets.filter(row => row.id.startsWith('local-5070'))) {
      const delegations = lead.plugins.filter(row => row.name === '@deepseek-ai/dsh-tool-subagent');
      assert.equal(delegations.length, 1);
      assert.equal(delegations[0].config.provider, 'spawn');
      assert.equal(delegations[0].config.agentPreset, 'local-lean');
      assert.equal(delegations[0].config.agentOptions.provider, 'strata-5070ti');
      assert.equal(delegations[0].config.maxDepth, 1);
    }
  }
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-paired-bundle-'));
  try {
    const output = path.join(parent, 'bundle');
    build(output);
    const manifest = verifyBundle(output);
    for (const relative of ['stack/strata-paired/prefetch_halo_experts.py','stack/strata-paired/remote.py',
      'stack/strata-paired/settings.example.json','stack/halo-browse/browser.mjs','stack/halo-browse/package-lock.json']) {
      assert(manifest.files.some(row => row.path === relative), relative);
    }
    const read = file => fs.readFileSync(path.join(output, 'stack', file), 'utf8');
    assert.match(read('strata-paired/worker.py'), /127\.0\.0\.1:8182:127\.0\.0\.1:18181/);
    assert.match(read('strata-paired/halo.py'), /CAPPED_PORT = 8183/);
    assert.match(read('strata-paired/halo.py'), /else 8181/);
    assert.doesNotMatch(read('strata-paired/settings.py'), /DSH_STRATA_CONFIG/);
    assert.match(read('halo-browse/config.mjs'), /data\/halo-browse/);
    assert.match(read('halo-browse/config.mjs'), /port = 19972/);
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});
