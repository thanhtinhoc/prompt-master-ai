const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pmDesktop', {
  isDesktop: true,
  openExternal: (url) => ipcRenderer.send('pm-open-external', String(url)),
});
