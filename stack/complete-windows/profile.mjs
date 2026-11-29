import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { profile as cloudProfile, MODEL } from '../portable-cloud/profile.mjs';
import { addHaloPresets } from './halo-presets.mjs';
export function profile(root, components, host = 'web', { desktopRenamePlugins = false } = {}) {
  if (!['web', 'desktop'].includes(host)) throw Error('Unknown DSH host');
  const rows = cloudProfile(root, components.ports.web);
  const ollama = rows.find(row => row.id === 'llm-pi-ai').config.providers.ollama;
  ollama.displayName = 'Ollama local + DeepSeek cloud';
  ollama.baseURL = `http://127.0.0.1:${components.ports.ollama}/v1`;
  // Only the exact existing DeepSeek model inherits Low and its cloud context.
  ollama.models.push(...components.models.map(({ id, name, contextWindow, maxTokens, input }) => ({ id, name, contextWindow, maxTokens, input })));
  delete ollama.reasoning;
  const inserted = rows.find(row => row.insert).insert;
  const preset = inserted.find(row => row.id === 'portable-cloud-preset');
  preset.config.description = 'DeepSeek cloud coding through the private Ollama gateway. Local Qwen presets are separate. No automatic delegation.';
  const file = relative => pathToFileURL(join(root, relative)).href;
  inserted.push(
    { id: 'complete-research', name: file('stack/desktop-tuning/research-tool-hook.mjs') },
    { id: 'complete-codex', name: '@deepseek-ai/dsh-subagent-codex', config: { env: { CODEX_HOME: join(root, 'data/codex') } } },
    { id: 'complete-claude-code', name: '@deepseek-ai/dsh-subagent-claude-code', config: { env: { CLAUDE_CONFIG_DIR: join(root, 'data/claude') } } },
    { id: 'complete-xerj', name: '@deepseek-ai/dsh-mcp-client', config: { serverName: 'xerj', transport: 'stdio', command: join(root, 'tools/node/node.exe'), args: [join(root, 'xerj-mcp.mjs')], toolCallTimeoutMs: 60000, failOnStartupError: false } },
    { id: 'complete-wigolo', name: '@deepseek-ai/dsh-mcp-client', config: { serverName: 'wigolo', transport: 'stdio', command: join(root, 'tools/node/node.exe'), args: [join(root, 'node_modules/wigolo/dist/index.js')], toolCallTimeoutMs: 60000, failOnStartupError: false } },
  );
  const claudeEfforts = ['low', 'medium', 'high', 'xhigh', 'max'].map(effort => ({ effort }));
  const claudeMetadata = [
    { slug: 'claude-opus-5-5', display_name: 'Claude Opus 5.5', default_reasoning_level: 'medium', supported_reasoning_levels: claudeEfforts },
    { slug: 'claude-sonnet-5-5', display_name: 'Claude Sonnet 5.5', default_reasoning_level: 'high', supported_reasoning_levels: claudeEfforts },
    { slug: 'claude-haiku-4-5-20251001', display_name: 'Claude Haiku 4.5 - no effort control' },
    { slug: 'claude-haiku-5-5', display_name: 'Claude Haiku 5.5' },
  ];
  inserted.push({ id: 'complete-native-claude', name: file('stack/provider-integration/cli-provider.mjs'), config: {
    dataRoot: join(root, 'data/claude-native'),
    claudeConfigDir: join(root, 'data/claude'),
    claudeExecutable: join(root, 'node_modules/@anthropic-ai/claude-code/bin/claude.exe'),
    claudeModels: claudeMetadata.map(model => model.slug),
    claudeMetadata,
  }});
  const tools = preset.config.plugins;
  inserted.push({ id: 'townreporter-clef', name: '@deepseek-ai/dsh-agent-preset', config: {
    id: 'townreporter-clef', name: 'TownReporter document triage',
    description: 'Adds the local document classification tool to this session. Requires a separately provisioned Clef model and private Ollama service.',
    plugins: [...structuredClone(tools), {
      id: 'mcp-clef-local', name: '@deepseek-ai/dsh-mcp-client', config: {
        serverName: 'clef_local', transport: 'stdio', command: join(root, 'tools/node/node.exe'),
        args: [join(root, 'stack/clef-townreporter/mcp.mjs'), join(root, 'stack/clef-townreporter/settings.json')],
        toolCallTimeoutMs: 200000, failOnStartupError: false,
      },
    }],
  }});
  for (const model of components.models) {
    const plugins = structuredClone(tools);
    const compaction = plugins.find(row => row.id === 'compaction').config.find(row => row.id === 'compaction-basic');
    // Bounded local context; do not copy the cloud's 1M-token allocation.
    compaction.config = { auto: true, thresholdRatio: 0.7, headroomTokens: 2048, retainRatio: 0.55, maxTokens: 2048 };
    inserted.push({ id: `local-${model.id}`, name: '@deepseek-ai/dsh-agent-preset', config: { id: model.id.replace(/[^a-z0-9]/gi, '-'), name: `${model.name} (local tools)`, description: `Select ${model.id} in the native model selector. Presets own tools, not the host model route.`, plugins } });
  }
  for (const [provider, label] of [['codex', 'Codex'], ['claude-code', 'Claude Code']]) {
    inserted.push({ id: `connected-${provider}`, name: '@deepseek-ai/dsh-agent-preset', config: { id: `connected-${provider}`, name: `DeepSeek + signed-in ${label}`, description: `Use the ${label} delegation tool only when requested. Sign in separately; no account credentials are bundled.`, plugins: [...structuredClone(tools), { id: `tool-${provider}`, name: '@deepseek-ai/dsh-tool-subagent', config: { provider, toolName: `subagent_${provider.replaceAll('-', '_')}`, backgroundMode: 'one-shot', maxDepth: 'provider-managed' } }] } });
  }
  addHaloPresets(rows, root, components, tools);
  if (host === 'web') {
    rows.push({id: 'ui-workspace', name: '@deepseek-ai/dsh-client-ui-workspace', disabled: true});
    inserted.push({id: 'ui-workspace-neutral-default', name: file('home/plugins/halo-neutral-workspace/lib/index.js')});
  }
  if (host === 'desktop') inserted.push({id: 'desktop-mission-control',
    name: file('stack/desktop-mission-control/index.mjs'), config: {
      port: components.ports.desktopMissionControl, deploymentRoot: root,
      repositoryProfile: join(root, 'desktop-profile/cordis.patch.yml'),
      ollamaOnly: true, ollamaOrigin: `http://127.0.0.1:${components.ports.ollama}`,
      version: components.dsh,
    }});
  if (host === 'desktop') inserted.push({
    id: 'desktop-goal-stop',
    name: file('stack/desktop-goal-stop/index.mjs'),
  });
  if (host === 'desktop' && desktopRenamePlugins) {
    inserted.push({ id: 'ui-session-tabs', name: 'dsh-session-tabs' });
  }
  // Desktop's official host assigns an ephemeral authenticated listener.
  // A literal webserver port would override that and collide with Web.
  return host === 'desktop' ? rows.filter(row => !['webserver', 'web-runtime'].includes(row.id)) : rows;
}
export { MODEL };
