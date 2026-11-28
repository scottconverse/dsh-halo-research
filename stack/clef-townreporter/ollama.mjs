import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

export const SOURCE = 'clef-flash:9b-q8_0';
export const MODEL = 'clef-flash:pilot-4k';
export const CONTEXT = 4096;
const MANIFEST = '73e026ff389b28464bb26f8978f3164851a76832f0d339032747e2c56f98ea29';
const WEIGHTS = 'd7c352faf1bdd9ea24d0b9347e8eb1eb4bbadeff6c02383bf750215a74f2f1f1';
const PROJECTOR = 'a98ed89767816b8505e126904c4f9102976d35c88321d9deb97ac67d1626d143';
const REGISTRY_URL = 'https://registry.ollama.ai/v2/library/clef-flash/manifests/9b-q8_0';

export async function readJson(path) {
  return JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
}

export async function readOrigin(settingsFile = new URL('./settings.json', import.meta.url)) {
  const { origin } = await readJson(settingsFile);
  // Require the literal address. Do not let aliases, credentials, or URL paths affect the target.
  if (typeof origin !== 'string' || !/^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}\/?$/.test(origin)) {
    throw new Error('Clef settings require an explicit HTTP origin on 127.0.0.1.');
  }
  return new URL(origin);
}

export async function ollama(origin, path, body, timeoutMs = 10_000) {
  const reply = await fetch(new URL(path, origin), {
    method: body === undefined ? 'GET' : 'POST',
    ...(body === undefined ? {} : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (reply.status === 404 && path === '/api/show' && body?.model === MODEL) {
    throw new Error(`Local ${MODEL} is missing. Run the optional prepare-model.mjs command first.`);
  }
  if (!reply.ok) throw new Error(`Local Ollama ${path} returned HTTP ${reply.status}.`);
  return reply.json();
}

export async function verifyAlias(origin) {
  const alias = await ollama(origin, '/api/show', { model: MODEL });
  // Ollama 0.40.13 renders the projector as the second FROM line. Also accept
  // an explicit PROJECTOR line if a later compatible server renders it that way.
  const files = typeof alias.modelfile === 'string' ? [...alias.modelfile.matchAll(
    /^(?:FROM|PROJECTOR)\s+[^\r\n]*?sha256[-:]([a-f0-9]{64})"?\s*$/gm,
  )].map(([, sha256]) => sha256) : [];
  if (alias.remote_host || alias.remote_model || files.length !== 2 || files[0] !== WEIGHTS || files[1] !== PROJECTOR ||
      !Array.isArray(alias.capabilities) || !alias.capabilities.includes('decision') || !alias.capabilities.includes('vision') ||
      typeof alias.parameters !== 'string' || !new RegExp(`^num_ctx[ \t]+${CONTEXT}$`).test(alias.parameters.trim()) ||
      alias.details?.family !== 'clef' || alias.details?.format !== 'gguf' || alias.details?.quantization_level !== 'Q8_0') {
    throw new Error(`Local ${MODEL} has unexpected weights, projector, context, or capabilities.`);
  }
  return { model: MODEL, context: CONTEXT, sourceManifestSha256: MANIFEST, weightsSha256: WEIGHTS, projectorSha256: PROJECTOR };
}

export async function prepareModel(origin) {
  const running = await ollama(origin, '/api/ps');
  if (!Array.isArray(running.models) || running.models.length !== 0) {
    throw new Error('Ollama is serving a loaded model. Wait for it to become idle before preparing Clef.');
  }
  const { models } = await ollama(origin, '/api/tags');
  if (!Array.isArray(models)) throw new Error('Ollama returned an invalid model catalog.');
  const source = models.find(entry => entry.name === SOURCE);
  if (source && source.digest !== MANIFEST) {
    throw new Error(`The existing ${SOURCE} tag has a different digest. It was left in place.`);
  }
  if (models.some(entry => entry.name === MODEL)) return verifyAlias(origin);

  if (!source) {
    const remote = await fetch(REGISTRY_URL, { redirect: 'error', signal: AbortSignal.timeout(15_000) });
    if (!remote.ok) throw new Error(`The Ollama registry returned HTTP ${remote.status}.`);
    const bytes = Buffer.from(await remote.arrayBuffer());
    if (createHash('sha256').update(bytes).digest('hex') !== MANIFEST) {
      throw new Error(`The public registry manifest for ${SOURCE} changed. No model was pulled.`);
    }
    console.log(`Downloading the verified ${SOURCE} package (about 11 GB) into the selected Ollama store.`);
    const result = await ollama(origin, '/api/pull', { model: SOURCE, stream: false }, 1_800_000);
    if (result.status !== 'success') throw new Error('Ollama did not complete the Clef Flash pull.');
    const installed = await ollama(origin, '/api/tags');
    if (installed.models?.find(entry => entry.name === SOURCE)?.digest !== MANIFEST) {
      throw new Error('The installed Clef Flash source digest does not match the release pin.');
    }
    if (installed.models?.some(entry => entry.name === MODEL)) return verifyAlias(origin);
  }

  const result = await ollama(origin, '/api/create', {
    model: MODEL, from: SOURCE, parameters: { num_ctx: CONTEXT }, stream: false,
  }, 120_000);
  if (result.status !== 'success') throw new Error('Ollama did not complete the 4K Clef Flash alias.');
  const verified = await verifyAlias(origin);
  const after = await ollama(origin, '/api/ps');
  if (!Array.isArray(after.models) || after.models.length !== 0) {
    throw new Error('Ollama does not report an empty loaded-model list after preparation.');
  }
  return verified;
}
