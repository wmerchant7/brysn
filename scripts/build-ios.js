const AdmZip = require('adm-zip');
const fs = require('fs');
const path = require('path');
const output = path.resolve(__dirname, '../JarvisAscend-ios.zip');
const rendererDir = path.resolve(__dirname, '../renderer');
const zip = new AdmZip();
function addDirectory(dir, base) {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const file of files) {
    const fullPath = path.join(dir, file.name);
    const relPath = path.relative(base, fullPath).replace(/\\/g, '/');
    if (file.isDirectory()) {
      addDirectory(fullPath, base);
    } else {
      zip.addLocalFile(fullPath, path.dirname(relPath));
    }
  }
}
addDirectory(rendererDir, rendererDir);
zip.writeZip(output);
console.log('Created', output);
