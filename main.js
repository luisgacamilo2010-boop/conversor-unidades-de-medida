/**
 * @file main.js
 * @description Processo principal do MedidaMestre Desktop (Electron) — Modo Blindado.
 * Desenvolvido por: Luis Guilherme Alexandre Camilo
 *  - Proteção anti-adulteração SHA-256 via `integrity.json`;
 *  - Bloqueio de DevTools, inspeção de código e salvamento de página em produção;
 *  - Janela nativa frameless com `titleBarOverlay` sincronizado aos temas Obsidian / Café / Claro.
 */

const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawn } = require('child_process');

const IS_DEV_MODE = process.argv.includes('--dev');
let mainWindow = null;

function verifyAppFilesIntegrity() {
  if (IS_DEV_MODE) return { ok: true };
  const manifestPath = path.join(__dirname, 'integrity.json');
  if (!fs.existsSync(manifestPath)) return { ok: true };
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const files = manifest && manifest.files && typeof manifest.files === 'object' ? manifest.files : {};
    const tampered = [];
    for (const [rel, expectedHash] of Object.entries(files)) {
      const abs = path.join(__dirname, rel);
      if (!fs.existsSync(abs)) {
        tampered.push(`${rel} (ausente)`);
        continue;
      }
      const raw = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
      const actualHash = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
      if (actualHash !== expectedHash) {
        tampered.push(`${rel} (modificado)`);
      }
    }
    if (tampered.length) {
      return { ok: false, tampered };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, tampered: [`integrity.json (${err.message})`] };
  }
}

function readPackageMeta() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  } catch {
    return { version: '2.2.0', medidaUpdate: { githubRepo: 'luisgacamilo2010-boop/conversor-unidades-de-medida' } };
  }
}

function createWindow() {
  const integrity = verifyAppFilesIntegrity();
  if (!integrity.ok) {
    dialog.showErrorBox(
      'Proteção Anti-Adulteração — MedidaMestre',
      `Alteração externa não autorizada detectada nos arquivos do MedidaMestre.\n\nArquivos afetados:\n• ${(integrity.tampered || []).join('\n• ')}\n\nReinstale a versão oficial de Luis Guilherme Alexandre Camilo.`
    );
    app.quit();
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 580,
    title: 'MedidaMestre — Conversor & Tutor de Medidas',
    icon: path.join(__dirname, 'icons', 'icon-192.png'),
    backgroundColor: '#0b0c10',
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#12141a',
      symbolColor: '#e4be93',
      height: 36
    },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      devTools: IS_DEV_MODE
    }
  });

  if (!IS_DEV_MODE) {
    mainWindow.webContents.on('before-input-event', (event, input) => {
      const key = String(input.key || '').toUpperCase();
      const ctrl = Boolean(input.control || input.meta);
      const blocked =
        key === 'F12' ||
        (ctrl && input.shift && ['I', 'J', 'C'].includes(key)) ||
        (ctrl && ['U', 'S'].includes(key));
      if (blocked) event.preventDefault();
    });
    mainWindow.webContents.on('devtools-opened', () => {
      mainWindow.webContents.closeDevTools();
    });
  }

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
    version: pkg.version || '2.2.0',
    author: 'Luis Guilherme Alexandre Camilo',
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
    const targetPath = app.isPackaged ? process.execPath : path.join(__dirname, 'Abrir MedidaMestre.vbs');
    const workDir = path.dirname(targetPath);

    const psScript = [
      '$ws = New-Object -ComObject WScript.Shell',
      `$sc = $ws.CreateShortcut('${shortcutPath.replace(/'/g, "''")}')`,
      `$sc.TargetPath = '${targetPath.replace(/'/g, "''")}'`,
      `$sc.WorkingDirectory = '${workDir.replace(/'/g, "''")}'`,
      `$sc.IconLocation = '${iconPath.replace(/'/g, "''")},0'`,
      `$sc.Description = 'MedidaMestre — Desenvolvido por Luis Guilherme Alexandre Camilo'`,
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
