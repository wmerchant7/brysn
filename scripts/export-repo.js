const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const root = path.resolve(__dirname, '..');
const zip = new AdmZip();
const exclude = new Set([
  'node_modules',
  'release',
  'JarvisAscend-web.zip',
  'JarvisAscend-windows.zip',
  'JarvisAscend-repo.zip',
  'install-output.txt',
  'pack2.txt',
  'pack3.txt',
  'package-log.txt',
  'package-verbose.txt',
  'package-windows-log.txt',
  'test-file.txt',
  'build-ios-status.txt',
  'export-status.txt',
]);
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (exclude.has(name)) continue;
    const full = path.join(dir, name);
    const rel = path.relative(root, full).replace(/\\/g, '/');
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (name === 'node_modules' || name === 'release') continue;
      walk(full);
    } else {
      zip.addLocalFile(full, path.dirname(rel));
    }
  }
}
try {
  walk(root);
  const out = path.join(root, 'JarvisAscend-repo.zip');
  zip.writeZip(out);
  fs.writeFileSync(path.join(root, 'export-status.txt'), 'OK');
} catch (err) {
  fs.writeFileSync(path.join(root, 'export-status.txt'), 'ERROR: ' + err.message);
}
