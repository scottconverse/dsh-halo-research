import assert from 'node:assert/strict';
import { closeSync, mkdtempSync, mkdirSync, openSync, readFileSync, readSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [directory, surface] = process.argv.slice(2);
assert(directory && ['web', 'desktop'].includes(surface), 'Usage: node claude-headless.mjs INSTALL_ROOT web|desktop');
const root = resolve(directory);
const require = createRequire(join(root, 'package.json'));
const { parse } = require('yaml');
const config = JSON.parse(readFileSync(join(root, 'components.json'), 'utf8'));
const installedProfile = join(root, 'home/profiles', surface);
const rows = parse(readFileSync(join(installedProfile, 'cordis.patch.yml'), 'utf8'));
const plugins = rows.find(row => row.insert);
const native = plugins.insert.find(row => row.id === 'complete-native-claude');
assert(native, 'Installed Claude provider is missing');
const defaultRoute = rows.find(row => row.id === 'agent-default-model').config;
assert.equal(defaultRoute.provider, 'ollama');
assert.equal(defaultRoute.model, 'deepseek-v4.1-flash:1017-cloud');
assert.equal(defaultRoute.reasoningEffort, 'low');
assert.equal(native.config.claudeConfigDir, join(root, 'data/claude'));
assert.equal(native.config.claudeExecutable, join(root, 'node_modules/@anthropic-ai/claude-code/bin/claude.exe'));
const executable = openSync(native.config.claudeExecutable, 'r');
try {
  const magic = Buffer.alloc(2);
  readSync(executable, magic, 0, magic.length, 0);
  assert.equal(magic.toString('ascii'), 'MZ');
} finally {
  closeSync(executable);
}
plugins.insert = plugins.insert.filter(row => ['portable-cloud-preset', 'complete-native-claude'].includes(row.id));
const webserver = rows.find(row => row.id === 'webserver');
if (webserver) webserver.config.port = 0;
const webRuntime = rows.find(row => row.id === 'web-runtime');
const quietRuntime = { openBrowser: false, printUrl: false };
if (webRuntime) Object.assign(webRuntime.config, quietRuntime);
else rows.push({ id: 'web-runtime', config: quietRuntime });

const home = mkdtempSync(join(tmpdir(), 'dsh-claude-headless-'));
let app;
try {
  native.config.dataRoot = join(home, 'receipts');
  const profileDirectory = join(home, 'profiles', surface);
  mkdirSync(profileDirectory, { recursive: true });
  const profilePackage = JSON.parse(readFileSync(join(installedProfile, 'package.json'), 'utf8'));
  profilePackage.dsh.profile.bundles = profilePackage.dsh.profile.bundles.filter(name => name !== 'dsh-activity-view');
  writeFileSync(join(profileDirectory, 'package.json'), JSON.stringify(profilePackage));
  writeFileSync(join(profileDirectory, 'cordis.patch.yml'), JSON.stringify(rows));
  Object.assign(process.env, {
    DSH_HOME: home, DSH_AGENTS_HOME: join(home, 'agents'), DSH_TELEMETRY_DISABLED: '1',
    DSH_OLLAMA_LOCAL_TOKEN: 'fixture-only', DSH_CLIENT_VERSION: config.dsh,
  });
  process.chdir(home);
  const [{ runProfile }, { loadLayeredEnv }] = await Promise.all([
    'dsh/lib/profile-boot.js', 'dsh-app-boot/lib/index.js',
  ].map(entry => import(pathToFileURL(join(root, 'node_modules/@deepseek-ai', entry)))));
  app = await runProfile({ profile: surface, patchFiles: [], args: ['--no-open', '--host', '127.0.0.1', '--port', '0'], environment: loadLayeredEnv('dsh', home) });
  const { llm } = app.ctx;
  assert.equal(llm.listProviders().filter(provider => provider.id === 'claude-cli').length, 1);
  assert(!llm.listProviders().some(provider => provider.id === 'codex-cli'));
  const models = await llm.listModels('claude-cli');
  assert.deepEqual(models.map(model => model.id), ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-4-5-20251001', 'claude-haiku-5-5']);
  const details = await Promise.all(models.map(model => llm.resolveModelInfo('claude-cli', model.id)));
  assert.equal(details[0].reasoning.defaultEffort, 'medium');
  assert.equal(details[1].reasoning.defaultEffort, 'high');
  assert(details.slice(2).every(model => model.reasoning === undefined));
  console.log('CLAUDE_VERIFICATION ' + JSON.stringify({surface, provider: 'claude-cli', models: models.map(model => model.id), defaultRoute, nativeExePresent: true, actualModelRequests: 0}));
} catch (error) {
  process.exitCode = 1;
  console.error(error);
} finally {
  process.chdir(root);
  const cleanup = () => rmSync(home, { recursive: true, force: true });
  process.once('exit', cleanup);
  await app?.shutdown.shutdown(process.exitCode ?? 0);
  process.removeListener('exit', cleanup);
  cleanup();
}
