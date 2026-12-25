const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('theravadaAPI', {
  platform: process.platform,
  fetchSuttaCentral: (mnNum) => ipcRenderer.invoke('theravada:fetchSuttaCentral', mnNum),
  fetchDhammatalks: (mnNum) => ipcRenderer.invoke('theravada:fetchDhammatalks', mnNum),
  searchOnline: (query) => ipcRenderer.invoke('theravada:searchOnline', query),
  synthesizeSpeech: (payload) => ipcRenderer.invoke('tts:synthesize', payload),
  getElevenInfo: (key) => ipcRenderer.invoke('tts:getElevenInfo', key),
  openExternal: (url) => ipcRenderer.invoke('app:openExternal', url)
});
