import { contextBridge, ipcRenderer } from 'electron';

const api = {
  selectInputFile: () => ipcRenderer.invoke('select-input-file'),
  selectOutputFile: () => ipcRenderer.invoke('select-output-file'),
  convertFile: (inputPath: string, outputPath: string) => ipcRenderer.invoke('convert-file', inputPath, outputPath),
  openFile: (filePath: string) => ipcRenderer.invoke('open-file', filePath),
};

contextBridge.exposeInMainWorld('electronAPI', api);

window.addEventListener('DOMContentLoaded', () => {
  Object.defineProperty(window, 'electronAPI', {
    value: api,
    configurable: false,
    writable: false,
  });
});
