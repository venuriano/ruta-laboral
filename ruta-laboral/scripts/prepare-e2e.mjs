import { access, copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const test = path.join(root, 'e2e/src/app.e2e-spec.ts');
try {
  await access(test);
} catch {
  // El ZIP académico debe omitir e2e; conserva una copia de texto de sus specs.
  let reference = path.join(root, 'docs/PRUEBAS_E2E_S9.txt');
  try {
    await access(reference);
  } catch {
    reference = path.join(root, 'docs/PRUEBAS_E2E_S8.txt');
    await access(reference);
  }
  await mkdir(path.dirname(test), { recursive: true });
  await copyFile(reference, test);
  console.log('E2E restaurado desde la referencia incluida en el ZIP académico.');
}
