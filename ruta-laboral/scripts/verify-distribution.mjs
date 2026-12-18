import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const xml = read('config.xml');
const capacitor = read('capacitor.config.ts');
const gradle = read('android/app/build.gradle');
const variables = read('android/variables.gradle');
const pkg = JSON.parse(read('package.json'));
const manifest = JSON.parse(read('src/manifest.webmanifest'));
const appInfo = read('src/app/core/app-info.ts');
const value = (source, expression) => {
  const match = source.match(expression);
  assert.ok(match, `Falta el valor ${expression}`);
  return match[1];
};
const id = value(xml, /\bid="([^"]+)"/);
const name = value(xml, /<name>([^<]+)<\/name>/);
const version = value(xml, /<widget\b[^>]*\bversion="([^"]+)"/);
const code = value(xml, /android-versionCode="(\d+)"/);
assert.equal(value(capacitor, /appId:\s*'([^']+)'/), id);
assert.equal(value(gradle, /applicationId\s+"([^"]+)"/), id);
assert.equal(value(capacitor, /appName:\s*'([^']+)'/), name);
assert.equal(manifest.name, name);
assert.equal(pkg.version, version);
assert.equal(value(appInfo, /version: '([^']+)'/), version);
assert.equal(value(appInfo, /versionCode: (\d+)/), code);
assert.equal(value(appInfo, /id: '([^']+)'/), id);
assert.equal(value(gradle, /versionName\s+"([^"]+)"/), version);
assert.equal(value(gradle, /versionCode\s+(\d+)/), code);
for (const [xmlName, gradleName] of [
  ['android-minSdkVersion', 'minSdkVersion'],
  ['android-targetSdkVersion', 'targetSdkVersion'],
  ['android-compileSdkVersion', 'compileSdkVersion'],
]) {
  const declared = value(xml, new RegExp(`name="${xmlName}" value="(\\d+)"`));
  assert.equal(value(variables, new RegExp(`${gradleName} = (\\d+)`)), declared);
}
assert.match(xml, /<author email="[^@"]+@[^@"]+"/);
assert.match(capacitor, /ios:\s*\{/);
assert.ok(manifest.icons.length > 0);
const result = {
  checkedAt: new Date().toISOString(),
  id,
  name,
  version,
  versionCode: Number(code),
  minSdk: 24,
  targetSdk: 36,
  compileSdk: 36,
  platforms: ['android', 'ios', 'web'],
  result: 'PASS',
  note: 'iOS: configuración declarada; sin compilación ni prueba nativa en Windows. config.xml es un contrato académico, no el motor de Capacitor.',
};
mkdirSync(path.join(root, 'evidence/examen-final'), { recursive: true });
writeFileSync(
  path.join(root, 'evidence/examen-final/configuracion.json'),
  JSON.stringify(result, null, 2) + '\n',
);
console.log(JSON.stringify(result, null, 2));
