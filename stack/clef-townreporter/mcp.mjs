import { createInterface } from 'node:readline';
import { MODEL, ollama, readJson, readOrigin, verifyAlias } from './ollama.mjs';

const MAX_TEXT = 12_000;
const MAX_IMAGE = 2 * 1024 * 1024;
const MAX_BASE64 = 4 * Math.ceil(MAX_IMAGE / 3);
const tool = {
  name: 'classify_document',
  description: 'Score one civic document excerpt or image for document type and whether the subject meeting date is explicit. Return a decision suggestion for review.',
  inputSchema: {
    type: 'object',
    properties: {
      text: { type: 'string', minLength: 1, maxLength: MAX_TEXT },
      image_base64: { type: 'string', maxLength: MAX_BASE64, description: 'Optional raw base64 PNG, JPEG, or WebP under 2 MiB.' },
    },
    required: ['text'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

const origin = await readOrigin(process.argv[2]);
const questions = await readJson(new URL('./questions.json', import.meta.url));

function imageBytes(data) {
  if (typeof data !== 'string' || data.length > MAX_BASE64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
    throw new Error('Provide a raw base64 PNG, JPEG, or WebP under 2 MiB.');
  }
  const bytes = Buffer.from(data, 'base64');
  const signature = bytes.toString('hex', 0, 12);
  const png = signature.startsWith('89504e470d0a1a0a');
  const jpeg = signature.startsWith('ffd8ff');
  const webp = signature.startsWith('52494646') && signature.endsWith('57454250');
  if (bytes.length > MAX_IMAGE || bytes.toString('base64') !== data || !(png || jpeg || webp)) {
    throw new Error('Provide a raw base64 PNG, JPEG, or WebP under 2 MiB.');
  }
  return [data];
}

function validProbability(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;
}

async function classify(args) {
  if (!args || typeof args !== 'object' || Array.isArray(args) || Object.keys(args).some(key => !['text', 'image_base64'].includes(key))) {
    throw new Error('Provide document text and optionally an image.');
  }
  if (typeof args.text !== 'string' || !args.text.trim() || args.text.length > MAX_TEXT) {
    throw new Error('Provide a short evidentiary excerpt up to 12,000 characters.');
  }
  const images = args.image_base64 === undefined ? [] : imageBytes(args.image_base64);
  const started = performance.now();
  await verifyAlias(origin);
  const result = await ollama(origin, '/v1/systemone', {
    model: MODEL, state: args.text, questions, keep_alive: 0,
    ...(images.length ? { images } : {}),
  }, 180_000);
  const acceptedNames = [MODEL, 'registry.ollama.ai/library/' + MODEL, 'ollama.com/library/' + MODEL];
  const answers = result?.answers;
  if (!acceptedNames.includes(result?.model) || !answers || typeof answers !== 'object' ||
      Array.isArray(answers) || Object.keys(answers).length !== Object.keys(questions).length) {
    throw new Error('Local Ollama returned an invalid triage response.');
  }
  for (const [key, question] of Object.entries(questions)) {
    const answer = answers[key];
    const probabilities = answer?.probabilities;
    if (answer?.type !== question.type || !Object.hasOwn(question.criteria, answer.choice) ||
        !probabilities || typeof probabilities !== 'object' ||
        Object.keys(probabilities).length !== Object.keys(question.criteria).length ||
        Object.keys(question.criteria).some(option => !validProbability(probabilities[option]))) {
      throw new Error(`Local Ollama returned an invalid answer for ${key}.`);
    }
  }
  return { model: result.model, answers, usage: result.usage, elapsedMs: Math.round(performance.now() - started) };
}

const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
const supported = ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'];
const send = response => process.stdout.write(JSON.stringify(response) + '\n');
const toolError = message => ({ isError: true, content: [{ type: 'text', text: message }] });
let running = false;

lines.on('line', async line => {
  let request;
  try { request = JSON.parse(line); } catch {
    return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON' } });
  }
  if (!request || request.id == null) return;
  const reply = { jsonrpc: '2.0', id: request.id };
  switch (request.method) {
    case 'initialize': {
      const requested = request.params?.protocolVersion;
      reply.result = {
        protocolVersion: supported.includes(requested) ? requested : '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'townreporter-clef', version: '0.1.0' },
      };
      break;
    }
    case 'ping': reply.result = {}; break;
    case 'tools/list': reply.result = { tools: [tool] }; break;
    case 'tools/call': {
      if (request.params?.name !== tool.name) { reply.result = toolError('Unknown tool.'); break; }
      if (running) { reply.result = toolError('A decision call is already running.'); break; }
      running = true;
      try {
        const value = await classify(request.params.arguments);
        reply.result = { content: [{ type: 'text', text: JSON.stringify(value) }] };
      } catch (error) {
        reply.result = toolError(error instanceof Error ? error.message : String(error));
      } finally {
        running = false;
      }
      break;
    }
    default: reply.error = { code: -32601, message: 'Unknown method' };
  }
  send(reply);
});
