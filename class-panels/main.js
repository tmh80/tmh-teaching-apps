const { app, BrowserWindow, shell, ipcMain, nativeImage } = require('electron');
const path = require('path');

let mainWindow;

/* Panel width targets — 0/1 panel never force-widens so teachers can keep a narrow Timer strip next to OneNote */
const PANEL_WIDTHS = { 0: 0, 1: 0, 2: 960, 3: 1280, 4: 1460, manage: 1120 };

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1080,
    height: 760,
    minWidth: 230,
    minHeight: 360,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 12, y: 12 },
    backgroundColor: '#f3ede2',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    resizable: true,
    title: 'ClassPanels',
  });

  mainWindow.loadFile('index.html');

  // Open external links in the system browser, not in the app
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // `npm start` runs inside the stock Electron shell, so give its Dock icon the
  // app icon. A packaged build already has it from the bundle.
  if (process.platform === 'darwin' && !app.isPackaged) {
    try {
      const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'icon.png'));
      if (!icon.isEmpty()) app.dock.setIcon(icon);
    } catch (e) { /* a missing icon must never stop the window opening */ }
  }
  createWindow();
});

/* Resize window when panel count changes — only grow for multi-panel/Studio views, never widen a narrow single-panel strip */
ipcMain.on('resize-for-panels', (event, count) => {
  if (!mainWindow) return;
  const targetW = PANEL_WIDTHS[count] ?? 0;
  if (!targetW) return;
  const [currentW, h] = mainWindow.getSize();
  const newW = Math.max(currentW, targetW);
  if (newW !== currentW) mainWindow.setSize(newW, h, true);
});

app.on('window-all-closed', () => {
  // On macOS, keep app running even with no windows (standard behaviour)
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  // Re-create window when dock icon is clicked and no windows are open
  if (mainWindow === null) createWindow();
});
