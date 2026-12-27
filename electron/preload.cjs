const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('theravadaAPI', {
  platform: process.platform,
  fetchSuttaCentral: (mnNum) => ipcRenderer.invoke('theravada:fetchSuttaCentral', mnNum),
  fetchDhammatalks: (mnNum) => ipcRenderer.invoke('theravada:fetchDhammatalks', mnNum),
  searchOnline: (query) => ipcRenderer.invoke('theravada:searchOnline', query),
  lookupPaliWord: (word) => ipcRenderer.invoke('theravada:lookupPaliWord', word),
  fetchTranslationsIndex: (mnNum) => ipcRenderer.invoke('theravada:fetchTranslationsIndex', mnNum),
  fetchSuttaCentralLang: (payload) => ipcRenderer.invoke('theravada:fetchSuttaCentralLang', payload),
  fetchSuttaCentralText: (payload) => ipcRenderer.invoke('theravada:fetchSuttaCentralText', payload),
  runAITranslation: (payload) => ipcRenderer.invoke('translate:runAI', payload),
  listGeminiModels: (apiKey) => ipcRenderer.invoke('translate:listGeminiModels', apiKey),
  runGenericBaseline: (payload) => ipcRenderer.invoke('translate:runGenericBaseline', payload),
  loadLocalCorpus: (langCode) => ipcRenderer.invoke('corpus:loadLocal', langCode),
  saveLocalCorpus: (payload) => ipcRenderer.invoke('corpus:saveLocal', payload),
  exportCorpusJson: (payload) => ipcRenderer.invoke('corpus:exportJson', payload),
  vaultStatus: () => ipcRenderer.invoke('vault:status'),
  vaultAuthorize: (payload) => ipcRenderer.invoke('vault:authorize', payload),
  vaultRevoke: () => ipcRenderer.invoke('vault:revoke'),
  vaultReadJson: (filename) => ipcRenderer.invoke('vault:readJson', filename),
  fetchVideoSubtitles: (videoId) => ipcRenderer.invoke('subtitles:fetch', videoId),
  synthesizeSpeech: (payload) => ipcRenderer.invoke('tts:synthesize', payload),
  getElevenInfo: (key) => ipcRenderer.invoke('tts:getElevenInfo', key),
  openExternal: (url) => ipcRenderer.invoke('app:openExternal', url),
  getUpdaterInfo: () => ipcRenderer.invoke('updater:getInfo'),
  getCachedContent: () => ipcRenderer.invoke('updater:getCachedContent'),
  checkUpdates: () => ipcRenderer.invoke('updater:checkAll'),
  applyContentUpdate: (payload) => ipcRenderer.invoke('updater:applyContentUpdate', payload),
  setManifestUrl: (url) => ipcRenderer.invoke('updater:setManifestUrl', url),
  clearContentCache: () => ipcRenderer.invoke('updater:clearContentCache'),
  downloadAndInstallApp: (payload) => ipcRenderer.invoke('updater:downloadAndInstallApp', payload),
  quitAndInstall: () => ipcRenderer.invoke('updater:quitAndInstall'),
  onUpdateProgress: (cb) => {
    const handler = (_, data) => cb(data);
    ipcRenderer.on('updater:progress', handler);
    return () => ipcRenderer.removeListener('updater:progress', handler);
  }
});
