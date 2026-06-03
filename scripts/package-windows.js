const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

const project = path.resolve(__dirname, '..');
const out = path.join(project, 'release');
const appName = 'JarvisAscend';

console.log('Running electron-packager...');
const args = ['electron-packager', '.', appName, '--platform=win32', '--arch=x64', `--out=${out}`, '--overwrite'];
const res = spawnSync('npx', args, { stdio: 'inherit', shell: true });
if (res.error) {
  console.error('Packaging failed:', res.error);
  process.exit(1);
}

// find produced folder
const folder = path.join(out, `${appName}-win32-x64`);
if (!fs.existsSync(folder)) {
  console.error('Packager did not create expected output at', folder);
  process.exit(1);
}

const zipPath = path.join(project, `${appName}-windows.zip`);
console.log('Zipping packaged app to', zipPath);
const zip = new AdmZip();
zip.addLocalFolder(folder);
zip.writeZip(zipPath);
console.log('Windows package ready:', zipPath);
