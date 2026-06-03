const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

const projectRoot = path.resolve(__dirname, '..');
const webSrc = path.join(projectRoot, 'renderer');
const outDir = path.join(projectRoot, 'release');
const zipPath = path.join(projectRoot, 'JarvisAscend-web.zip');

if(!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const zip = new AdmZip();
zip.addLocalFolder(webSrc, 'renderer');
zip.writeZip(zipPath);
console.log('Web package created:', zipPath);
