/**
 * @file preload.js
 * @description Ponte segura (IPC) entre o processo principal do Electron e a interface.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('medidaDesktop', {
  isElectron: true,
  setTitleBarTheme: (theme) => ipcRenderer.invoke('medida:set-titlebar-theme', theme),
  getAppVersion: () => ipcRenderer.invoke('medida:get-app-version'),
  openInBrowser: () => ipcRenderer.invoke('medida:open-in-browser'),
  createDesktopShortcut: () => ipcRenderer.invoke('medida:create-desktop-shortcut')
});
