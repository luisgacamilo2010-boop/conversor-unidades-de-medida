/**
 * @file main.js
 * @description Processo principal do MedidaMestre Desktop (Electron),
 * construído sobre a mesma base do projeto Fluxa Systems:
 *  - Janela nativa frameless com titleBarOverlay sincronizado ao tema Obsidian Gold / Light;
 *  - Isolamento de contexto (contextIsolation: true, nodeIntegration: false);
 *  - Criação de atalho nativo na Área de Trabalho do Windows;
 *  - Verificação de novas versões no GitHub Releases.
 */

const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

let mainWindow = null;

function readPackageMeta() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  } catch {
    return { version: '2.0.0', medidaUpdate: { githubRepo: 'luisgacamilo2010-boop/conversor-unidades-de-medida' } };
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 580,
    title: 'MedidaMestre — Conversor & Tutor de Medidas',
    icon: path.join(__dirname, 'icons', 'icon-192.png'),
    backgroundColor: '#0f1116',
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#14171f',
      symbolColor: '#f0cba4',
      height: 40
    },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) {
      event.preventDefault();
    }
  });

  mainWindow.loadFile('index.html');
}

ipcMain.handle('medida:set-titlebar-theme', async (_event, theme) => {
  if (!mainWindow || typeof mainWindow.setTitleBarOverlay !== 'function') return { ok: false };
  try {
    const palettes = {
      dark: { color: '#12141a', symbolColor: '#e4be93' },
      beige: { color: '#221a15', symbolColor: '#e7ae7e' },
      light: { color: '#f7f8fa', symbolColor: '#181c24' }
    };
    const chosen = palettes[theme] || palettes.dark;
    mainWindow.setTitleBarOverlay({ ...chosen, height: 36 });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('medida:get-app-version', async () => {
  const pkg = readPackageMeta();
  return {
    version: pkg.version || '2.0.0',
    repo: (pkg.medidaUpdate && pkg.medidaUpdate.githubRepo) || ''
  };
});

ipcMain.handle('medida:open-in-browser', async () => {
  try {
    await shell.openPath(path.join(__dirname, 'index.html'));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('medida:create-desktop-shortcut', async () => {
  if (process.platform !== 'win32') {
    return { ok: false, error: 'Disponível apenas no Windows.' };
  }
  try {
    const desktopDir = app.getPath('desktop');
    const shortcutPath = path.join(desktopDir, 'MedidaMestre.lnk');
    const iconPath = path.join(__dirname, 'icons', 'icon.ico');
    const targetPath = app.isPackaged ? process.execPath : path.join(__dirname, 'iniciar-app.bat');
    const workDir = path.dirname(targetPath);

    const psScript = [
      '$ws = New-Object -ComObject WScript.Shell',
      `$sc = $ws.CreateShortcut('${shortcutPath.replace(/'/g, "''")}')`,
      `$sc.TargetPath = '${targetPath.replace(/'/g, "''")}'`,
      `$sc.WorkingDirectory = '${workDir.replace(/'/g, "''")}'`,
      `$sc.IconLocation = '${iconPath.replace(/'/g, "''")},0'`,
      `$sc.Description = 'MedidaMestre — Conversor Universal e Tutor de Medidas'`,
      '$sc.Save()'
    ].join('; ');

    await new Promise((resolve, reject) => {
      const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
        windowsHide: true
      });
      child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`PowerShell exit ${code}`))));
      child.on('error', reject);
    });

    return { ok: true, shortcutPath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
