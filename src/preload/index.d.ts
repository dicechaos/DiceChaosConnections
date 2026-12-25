import type { UpdateStateSnapshot } from '../shared/updaterUtils'

declare global {
  interface Window {
    api: {
      saveCampaign: (
        data: string,
        suggestedTitle?: string,
        options?: { saveAs?: boolean }
      ) => Promise<{ success: boolean; filePath?: string; error?: string; canceled?: boolean }>
      loadCampaign: () => Promise<{
        success: boolean
        data?: string
        filePath?: string
        error?: string
        canceled?: boolean
      }>
      autoSaveCampaign: (
        data: string,
        campaignTitle?: string
      ) => Promise<{
        success: boolean
        filePath?: string
        noActiveFile?: boolean
        recoverySaved?: boolean
        error?: string
      }>
      clearActiveCampaign: (campaignTitle?: string) => Promise<{ success: boolean }>
      checkRecoveryDraft: () => Promise<{
        exists: boolean
        updatedAt?: string
        sizeBytes?: number
        campaignTitle?: string
      }>
      loadRecoveryDraft: () => Promise<{
        success: boolean
        data?: string
        campaignTitle?: string
        error?: string
      }>
      clearRecoveryDraft: () => Promise<{ success: boolean }>
      askSaveNewMap: () => Promise<number>
      setDirtyState: (dirty: boolean) => void

      savePlayerJson: (
        data: string,
        suggestedTitle?: string
      ) => Promise<{ success: boolean; filePath?: string; error?: string; canceled?: boolean }>
      importPartyNotesFile: () => Promise<{
        success: boolean
        data?: string
        filePath?: string
        error?: string
        canceled?: boolean
      }>
      consumePendingOpenFile: () => Promise<{
        success: boolean
        data?: string
        filePath?: string
        error?: string
      } | null>
      onExternalFileOpened: (
        callback: (payload: { data: string; filePath: string }) => void
      ) => () => void
      onSaveBeforeExternalOpen: (callback: () => void) => () => void
      confirmSaveBeforeExternalOpen: () => void
      importSubMapFile: () => Promise<{
        success: boolean
        data?: string
        filePath?: string
        error?: string
        canceled?: boolean
      }>
      exportSubMapFile: (
        data: string,
        suggestedTitle?: string
      ) => Promise<{ success: boolean; filePath?: string; error?: string; canceled?: boolean }>

      pickObsidianFolder: () => Promise<{
        success: boolean
        folderName?: string
        files?: Array<{ relativePath: string; content: string }>
        imageAssets?: Record<string, string>
        skippedCount?: number
        error?: string
        canceled?: boolean
      }>
      pickImportFile: (kind: 'canvas' | 'csv' | 'text') => Promise<{
        success: boolean
        data?: string
        filePath?: string
        fileName?: string
        siblingFiles?: Record<string, string>
        imageAssets?: Record<string, string>
        error?: string
        canceled?: boolean
      }>
      saveCsvTemplate: (
        csvContent: string,
        suggestedName: string
      ) => Promise<{ success: boolean; filePath?: string; error?: string; canceled?: boolean }>

      savePng: (
        dataUrl: string,
        suggestedName?: string
      ) => Promise<{ success: boolean; filePath?: string; error?: string; canceled?: boolean }>
      saveMarkdownDossier: (
        markdown: string,
        suggestedName?: string
      ) => Promise<{ success: boolean; filePath?: string; error?: string; canceled?: boolean }>
      exportObsidianVault: (
        vaultFolderName: string,
        entries: Array<{ relativePath: string; content: string; encoding?: 'utf8' | 'base64' }>
      ) => Promise<{
        success: boolean
        folderPath?: string
        fileCount?: number
        error?: string
        canceled?: boolean
      }>
      savePdfDossier: (
        htmlContent: string,
        suggestedName?: string
      ) => Promise<{ success: boolean; filePath?: string; error?: string; canceled?: boolean }>

      openPlayerWindow: () => Promise<{ isOpen: boolean; alreadyLoaded: boolean }>
      closePlayerWindow: () => Promise<{ isOpen: boolean }>
      isPlayerWindowOpen: () => Promise<boolean>
      notifyPlayerWindowMounted: () => void
      pushPlayerWindowState: (payload: unknown) => void
      pushPlayerWindowCommand: (command: unknown) => void
      toggleWindowFullscreen: () => Promise<{ isFullScreen: boolean }>

      onPlayerWindowReady: (callback: () => void) => () => void
      onPlayerWindowClosed: (callback: () => void) => () => void
      onPlayerWindowState: (callback: (payload: any) => void) => () => void
      onPlayerWindowCommand: (callback: (command: any) => void) => () => void

      getUpdateState: () => Promise<UpdateStateSnapshot>
      checkForUpdates: (options?: { manual?: boolean }) => Promise<UpdateStateSnapshot>
      downloadUpdate: () => Promise<{ started: boolean; error?: string }>
      installUpdate: () => Promise<{ launched: boolean; error?: string }>
      openUpdateReleasePage: (version?: string) => Promise<{ opened: boolean; url?: string }>
      onUpdateState: (callback: (state: UpdateStateSnapshot) => void) => () => void

      onSaveAndQuit: (callback: () => void) => () => void
      confirmQuit: () => void
    }
  }
}
