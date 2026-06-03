const { app, BrowserWindow } = require('electron');
const path = require('path');
const { fork } = require('child_process');

let serverProcess = null;

function startServer() {
  try {
    const serverPath = path.join(__dirname, 'server.js');
    serverProcess = fork(serverPath, { cwd: __dirname, stdio: 'inherit' });
  } catch (err) {
    console.error('Failed to start server:', err);
  }
}

function stopServer() {
  try {
    if (serverProcess) {
      serverProcess.kill();
      serverProcess = null;
    }
  } catch (err) { /* ignore */ }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  startServer();
  createWindow();
});

app.on('window-all-closed', () => {
  stopServer();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
