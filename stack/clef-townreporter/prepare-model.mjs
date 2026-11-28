import { prepareModel, readOrigin } from './ollama.mjs';

try {
  const origin = await readOrigin(process.argv[2]);
  const result = await prepareModel(origin);
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
