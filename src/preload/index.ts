import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Campaign File Lifecycle
  saveCampaign: (data: string, suggestedTitle?: string, options?: { saveAs?: boolean }) =>
    ipcRenderer.invoke('dialog:saveCampaign', data, suggestedTitle, options),
  loadCampaign: () => ipcRenderer.invoke('dialog:loadCampaign'),
  autoSaveCampaign: (data: string, campaignTitle?: string) =>
    ipcRenderer.invoke('dialog:autoSaveCampaign', data, campaignTitle),
  clearActiveCampaign: (campaignTitle?: string) =>
    ipcRenderer.invoke('dialog:clearActiveCampaign', campaignTitle),
  checkRecoveryDraft: () => ipcRenderer.invoke('dialog:checkRecoveryDraft'),
  loadRecoveryDraft: () => ipcRenderer.invoke('dialog:loadRecoveryDraft'),
  clearRecoveryDraft: () => ipcRenderer.invoke('dialog:clearRecoveryDraft'),
  askSaveNewMap: () => ipcRenderer.invoke('dialog:askSaveNewMap'),
  setDirtyState: (dirty: boolean) => ipcRenderer.send('campaign:setDirtyState', dirty),

  // Player Handout .dcmind & Party Notes Merge
  savePlayerJson: (data: string, suggestedTitle?: string) =>
    ipcRenderer.invoke('dialog:savePlayerJson', data, suggestedTitle),
  importPartyNotesFile: () => ipcRenderer.invoke('dialog:importPartyNotesFile'),
  consumePendingOpenFile: () => ipcRenderer.invoke('campaign:consumePendingOpenFile'),
  onExternalFileOpened: (callback: (payload: { data: string; filePath: string }) => void) => {
    const handler = (_: unknown, payload: { data: string; filePath: string }) => callback(payload)
    ipcRenderer.on('campaign:externalFileOpened', handler)
    return () => ipcRenderer.removeListener('campaign:externalFileOpened', handler)
  },
  onSaveBeforeExternalOpen: (callback: () => void) => {
    const handler = () => callback()
    ipcRenderer.on('trigger-save-before-external-open', handler)
    return () => ipcRenderer.removeListener('trigger-save-before-external-open', handler)
  },
  confirmSaveBeforeExternalOpen: () => ipcRenderer.send('campaign:confirmSaveBeforeExternalOpen'),

  // Stacked Sub-Map Import / Export (never modifies active master campaign path)
  importSubMapFile: () => ipcRenderer.invoke('dialog:importSubMapFile'),
  exportSubMapFile: (data: string, suggestedTitle?: string) =>
    ipcRenderer.invoke('dialog:exportSubMapFile', data, suggestedTitle),

  // Data Import Studio Pickers
  pickObsidianFolder: () => ipcRenderer.invoke('dialog:pickObsidianFolder'),
  pickImportFile: (kind: 'canvas' | 'csv' | 'text') =>
    ipcRenderer.invoke('dialog:pickImportFile', kind),
  saveCsvTemplate: (csvContent: string, suggestedName: string) =>
    ipcRenderer.invoke('dialog:saveCsvTemplate', csvContent, suggestedName),

  // PNG & Campaign Dossiers (.md, Obsidian Vault, .pdf)
  savePng: (dataUrl: string, suggestedName?: string) =>
    ipcRenderer.invoke('dialog:savePng', dataUrl, suggestedName),
  saveMarkdownDossier: (markdown: string, suggestedName?: string) =>
    ipcRenderer.invoke('dialog:saveMarkdownDossier', markdown, suggestedName),
  exportObsidianVault: (
    vaultFolderName: string,
    entries: Array<{ relativePath: string; content: string; encoding?: 'utf8' | 'base64' }>
  ) => ipcRenderer.invoke('dialog:exportObsidianVault', vaultFolderName, entries),
  savePdfDossier: (htmlContent: string, suggestedName?: string) =>
    ipcRenderer.invoke('dialog:savePdfDossier', htmlContent, suggestedName),

  // 2nd-Screen Player Window
  openPlayerWindow: () => ipcRenderer.invoke('playerWindow:open'),
  closePlayerWindow: () => ipcRenderer.invoke('playerWindow:close'),
  isPlayerWindowOpen: () => ipcRenderer.invoke('playerWindow:isOpen'),
  notifyPlayerWindowMounted: () => ipcRenderer.send('playerWindow:mounted'),
  pushPlayerWindowState: (payload: unknown) =>
    ipcRenderer.send('playerWindow:pushState', payload),
  pushPlayerWindowCommand: (command: unknown) =>
    ipcRenderer.send('playerWindow:pushCommand', command),
  toggleWindowFullscreen: () => ipcRenderer.invoke('window:toggleFullscreen'),

  onPlayerWindowReady: (callback: () => void) => {
    const handler = () => callback()
    ipcRenderer.on('playerWindow:ready', handler)
    return () => ipcRenderer.removeListener('playerWindow:ready', handler)
  },
  onPlayerWindowClosed: (callback: () => void) => {
    const handler = () => callback()
    ipcRenderer.on('playerWindow:closed', handler)
    return () => ipcRenderer.removeListener('playerWindow:closed', handler)
  },
  onPlayerWindowState: (callback: (payload: any) => void) => {
    const handler = (_: unknown, payload: any) => callback(payload)
    ipcRenderer.on('playerWindow:stateUpdate', handler)
    return () => ipcRenderer.removeListener('playerWindow:stateUpdate', handler)
  },
  onPlayerWindowCommand: (callback: (command: any) => void) => {
    const handler = (_: unknown, command: any) => callback(command)
    ipcRenderer.on('playerWindow:command', handler)
    return () => ipcRenderer.removeListener('playerWindow:command', handler)
  },

  // GitHub Auto-Updater
  getUpdateState: () => ipcRenderer.invoke('updater:getState'),
  checkForUpdates: (options?: { manual?: boolean }) =>
    ipcRenderer.invoke('updater:check', options),
  downloadUpdate: () => ipcRenderer.invoke('updater:download'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  openUpdateReleasePage: (version?: string) =>
    ipcRenderer.invoke('updater:openReleasePage', version),
  onUpdateState: (callback: (state: any) => void) => {
    const handler = (_: unknown, payload: any) => callback(payload)
    ipcRenderer.on('updater:stateChange', handler)
    return () => ipcRenderer.removeListener('updater:stateChange', handler)
  },

  // Quit lifecycle
  onSaveAndQuit: (callback: () => void) => {
    const handler = () => callback()
    ipcRenderer.on('trigger-save-and-quit', handler)
    return () => {
      ipcRenderer.removeListener('trigger-save-and-quit', handler)
    }
  },
  confirmQuit: () => ipcRenderer.send('confirm-quit')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.api = api
}
