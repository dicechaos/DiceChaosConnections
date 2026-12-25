import { app, shell, BrowserWindow, ipcMain, dialog, nativeImage, session } from 'electron'
import { join, basename, resolve, sep, relative, dirname, extname } from 'path'
import { pathToFileURL } from 'url'
import * as fs from 'fs'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import iconPng from '../../resources/icon.png?asset'
import iconIco from '../../resources/icon.ico?asset'
import { registerUpdaterIpc } from './updater'
import {
  AUTOSAVE_RECOVERY_FILENAME,
  buildCampaignFileName,
  buildSaveAsDefaultPath,
  CAMPAIGN_OPEN_FILTERS,
  CAMPAIGN_SAVE_FILTERS,
  extractCampaignFileFromArgv,
  isSupportedCampaignFilePath,
  looksLikeCampaignPayload,
  PLAYER_HANDOUT_SAVE_FILTERS,
  sanitizeFileStem
} from '../shared/campaignFileUtils'

if (process.platform === 'win32') {
  app.setAppUserModelId('com.dicechaos.connections')
}

function getWindowIcon(): Electron.NativeImage | undefined {
  if (process.platform === 'darwin') return undefined
  const rawPath = process.platform === 'win32' ? iconIco : iconPng
  const unpackedPath = rawPath.replace('app.asar', 'app.asar.unpacked')
  const resolvedPath = fs.existsSync(unpackedPath) ? unpackedPath : rawPath
  const img = nativeImage.createFromPath(resolvedPath)
  return img.isEmpty() ? undefined : img
}

let isQuitting = false
let hasUnsavedChanges = false
let activeCampaignPath: string | null = null
let mainWindow: BrowserWindow | null = null
let playerWindow: BrowserWindow | null = null
let pendingExternalFilePath: string | null = extractCampaignFileFromArgv(
  process.argv,
  Boolean(process.defaultApp)
)
let pendingExternalAfterSavePath: string | null = null

const gotSingleInstanceLock = app.requestSingleInstanceLock()
if (!gotSingleInstanceLock) {
  app.quit()
}

function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function isAllowedRendererUrl(rawUrl: string): boolean {
  try {
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
      const devOrigin = new URL(process.env['ELECTRON_RENDERER_URL']).origin
      return new URL(rawUrl).origin === devOrigin
    }
    const allowedHtmlUrl = pathToFileURL(resolve(__dirname, '../renderer/index.html')).href
    return rawUrl === allowedHtmlUrl || rawUrl.startsWith(`${allowedHtmlUrl}?`) || rawUrl.startsWith(`${allowedHtmlUrl}#`)
  } catch {
    return false
  }
}

function getRecoveryDraftPath(): string {
  return join(app.getPath('userData'), AUTOSAVE_RECOVERY_FILENAME)
}

function clearRecoveryDraftFile(): void {
  try {
    const recoveryPath = getRecoveryDraftPath()
    if (fs.existsSync(recoveryPath)) {
      fs.unlinkSync(recoveryPath)
    }
  } catch {
    // Ignore cleanup errors
  }
}

function writeFileAtomicSync(filePath: string, content: string): void {
  const tmpPath = `${filePath}.tmp-${process.pid}-${Date.now()}`
  try {
    fs.writeFileSync(tmpPath, content, 'utf-8')
    fs.renameSync(tmpPath, filePath)
  } catch {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath)
    } catch {
      // Ignore temporary cleanup failure
    }
    fs.writeFileSync(filePath, content, 'utf-8')
  }
}

function readValidatedCampaignFile(filePath: string): {
  success: boolean
  data?: string
  filePath?: string
  campaignTitle?: string
  error?: string
} {
  try {
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      return { success: false, error: 'Campaign file was not found.' }
    }
    const data = fs.readFileSync(filePath, 'utf-8')
    const parsed = JSON.parse(data)
    if (!looksLikeCampaignPayload(parsed)) {
      return { success: false, error: 'Selected file is not a valid Dice Chaos mind map.' }
    }
    const title =
      typeof parsed?.campaignTitle === 'string' && parsed.campaignTitle.trim()
        ? parsed.campaignTitle.trim()
        : undefined
    return { success: true, data, filePath, campaignTitle: title }
  } catch (e: any) {
    return { success: false, error: e?.message || 'Failed to read campaign file.' }
  }
}

async function dispatchExternalFileToWindow(filePath: string): Promise<void> {
  if (!isSupportedCampaignFilePath(filePath)) return
  if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isLoading()) {
    pendingExternalFilePath = filePath
    return
  }

  if (mainWindow.isMinimized()) mainWindow.restore()
  mainWindow.focus()

  if (hasUnsavedChanges) {
    const { response } = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      buttons: ['Save and Open', 'Open Without Saving', 'Cancel'],
      defaultId: 0,
      cancelId: 2,
      title: 'Unsaved Campaign Changes',
      message: `You have unsaved changes. Save before opening "${basename(filePath)}"?`
    })
    if (response === 2) return
    if (response === 0) {
      pendingExternalAfterSavePath = filePath
      mainWindow.webContents.send('trigger-save-before-external-open')
      return
    }
  }

  const readRes = readValidatedCampaignFile(filePath)
  if (!readRes.success || !readRes.data) {
    await dialog.showMessageBox(mainWindow, {
      type: 'error',
      title: 'Could Not Open Mind Map',
      message: readRes.error || `Failed to open "${basename(filePath)}".`
    })
    return
  }

  activeCampaignPath = filePath
  hasUnsavedChanges = false
  updateWindowTitle(mainWindow, readRes.campaignTitle)
  mainWindow.webContents.send('campaign:externalFileOpened', {
    data: readRes.data,
    filePath
  })
}

if (gotSingleInstanceLock) {
  app.on('open-file', (event, filePath) => {
    event.preventDefault()
    if (!isSupportedCampaignFilePath(filePath)) return
    void dispatchExternalFileToWindow(filePath)
  })

  app.on('second-instance', (_event, argv) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
    const launchedPath = extractCampaignFileFromArgv(argv, Boolean(process.defaultApp))
    if (launchedPath) {
      void dispatchExternalFileToWindow(launchedPath)
    }
  })
}

function updateWindowTitle(win: BrowserWindow | null, campaignTitle?: string): void {
  if (!win || win.isDestroyed()) return
  const fileLabel = activeCampaignPath ? basename(activeCampaignPath) : 'Untitled Map'
  const prefix = campaignTitle?.trim() ? `${campaignTitle.trim()} (${fileLabel})` : fileLabel
  win.setTitle(`Dice Chaos Connections — ${prefix}`)
}

function closePlayerWindow(): void {
  if (playerWindow && !playerWindow.isDestroyed()) {
    playerWindow.destroy()
  }
  playerWindow = null
}

ipcMain.on('confirm-quit', () => {
  isQuitting = true
  hasUnsavedChanges = false
  closePlayerWindow()
  app.quit()
})

ipcMain.on('campaign:confirmSaveBeforeExternalOpen', (event) => {
  const nextPath = pendingExternalAfterSavePath
  pendingExternalAfterSavePath = null
  if (!nextPath) return
  const window = BrowserWindow.fromWebContents(event.sender) || mainWindow
  const readRes = readValidatedCampaignFile(nextPath)
  if (!readRes.success || !readRes.data) {
    if (window && !window.isDestroyed()) {
      void dialog.showMessageBox(window, {
        type: 'error',
        title: 'Could Not Open Mind Map',
        message: readRes.error || `Failed to open "${basename(nextPath)}".`
      })
    }
    return
  }
  activeCampaignPath = nextPath
  hasUnsavedChanges = false
  updateWindowTitle(window, readRes.campaignTitle)
  window?.webContents.send('campaign:externalFileOpened', {
    data: readRes.data,
    filePath: nextPath
  })
})

ipcMain.on('campaign:setDirtyState', (_event, dirty: boolean) => {
  hasUnsavedChanges = Boolean(dirty)
})

function createPlayerWindow(): { alreadyLoaded: boolean } {
  if (playerWindow && !playerWindow.isDestroyed()) {
    if (playerWindow.isMinimized()) playerWindow.restore()
    playerWindow.focus()
    return { alreadyLoaded: !playerWindow.webContents.isLoading() }
  }

  const windowIcon = getWindowIcon()
  playerWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 520,
    show: false,
    autoHideMenuBar: true,
    title: 'Dice Chaos Connections — Player Screen',
    ...(windowIcon ? { icon: windowIcon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  if (windowIcon && process.platform !== 'darwin') {
    playerWindow.setIcon(windowIcon)
  }

  playerWindow.on('ready-to-show', () => {
    playerWindow?.show()
  })

  // Note: PlayerScreenApp explicitly signals `playerWindow:mounted` after registering its IPC
  // listeners, avoiding a cold-open race where `did-finish-load` fires before React mounts.

  playerWindow.on('closed', () => {
    playerWindow = null
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('playerWindow:closed')
    }
  })

  playerWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isAllowedRendererUrl(targetUrl)) {
      event.preventDefault()
    }
  })

  playerWindow.webContents.setWindowOpenHandler((details) => {
    if (isSafeExternalUrl(details.url)) {
      void shell.openExternal(details.url)
    }
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    const sepChar = process.env['ELECTRON_RENDERER_URL'].includes('?') ? '&' : '?'
    playerWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}${sepChar}windowMode=playerScreen`)
  } else {
    playerWindow.loadFile(join(__dirname, '../renderer/index.html'), {
      query: { windowMode: 'playerScreen' }
    })
  }

  return { alreadyLoaded: false }
}

function createWindow(): void {
  isQuitting = false
  const windowIcon = getWindowIcon()
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    title: 'Dice Chaos Connections — The Hobbit: Eve of Five Armies',
    ...(windowIcon ? { icon: windowIcon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  if (windowIcon && process.platform !== 'darwin') {
    mainWindow.setIcon(windowIcon)
  }

  mainWindow.on('close', async (e) => {
    if (isQuitting || !hasUnsavedChanges) {
      if (process.platform !== 'darwin') {
        isQuitting = true
      }
      closePlayerWindow()
      return
    }
    e.preventDefault()

    const { response } = await dialog.showMessageBox(mainWindow!, {
      type: 'question',
      buttons: ['Save and Quit', 'Quit Without Saving', 'Cancel'],
      defaultId: 0,
      cancelId: 2,
      title: 'Unsaved Campaign Changes',
      message: 'You have unsaved changes. Do you want to save your campaign before quitting?'
    })

    if (response === 1) {
      isQuitting = true
      hasUnsavedChanges = false
      closePlayerWindow()
      app.quit()
    } else if (response === 0) {
      mainWindow?.webContents.send('trigger-save-and-quit')
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
    closePlayerWindow()
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isAllowedRendererUrl(targetUrl)) {
      event.preventDefault()
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    if (isSafeExternalUrl(details.url)) {
      void shell.openExternal(details.url)
    }
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  if (!gotSingleInstanceLock) return
  electronApp.setAppUserModelId('com.dicechaos.connections')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // ==================== CAMPAIGN FILE LIFECYCLE ====================
  ipcMain.handle('campaign:consumePendingOpenFile', async (event) => {
    const filePath = pendingExternalFilePath
    pendingExternalFilePath = null
    if (!filePath) return null
    const readRes = readValidatedCampaignFile(filePath)
    if (!readRes.success || !readRes.data) {
      return { success: false, error: readRes.error, filePath }
    }
    const window = BrowserWindow.fromWebContents(event.sender) || mainWindow
    activeCampaignPath = filePath
    hasUnsavedChanges = false
    updateWindowTitle(window, readRes.campaignTitle)
    return { success: true, data: readRes.data, filePath }
  })

  ipcMain.handle(
    'dialog:saveCampaign',
    async (
      event,
      data: string,
      suggestedTitle?: string,
      options?: { saveAs?: boolean }
    ) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      if (activeCampaignPath && !options?.saveAs) {
        try {
          writeFileAtomicSync(activeCampaignPath, data)
          hasUnsavedChanges = false
          clearRecoveryDraftFile()
          updateWindowTitle(window, suggestedTitle)
          return { success: true, filePath: activeCampaignPath }
        } catch (e: any) {
          return { success: false, error: e.message }
        }
      }

      const defaultPath = options?.saveAs
        ? buildSaveAsDefaultPath(activeCampaignPath, suggestedTitle)
        : activeCampaignPath || buildCampaignFileName(suggestedTitle, 'campaign')
      const result = await dialog.showSaveDialog(window!, {
        title: options?.saveAs ? 'Save Campaign Map As' : 'Save Campaign Map',
        defaultPath,
        filters: CAMPAIGN_SAVE_FILTERS
      })

      if (!result.canceled && result.filePath) {
        try {
          activeCampaignPath = result.filePath
          writeFileAtomicSync(result.filePath, data)
          hasUnsavedChanges = false
          clearRecoveryDraftFile()
          updateWindowTitle(window, suggestedTitle)
          return { success: true, filePath: result.filePath }
        } catch (e: any) {
          return { success: false, error: e.message }
        }
      }
      pendingExternalAfterSavePath = null
      return { success: false, canceled: true }
    }
  )

  ipcMain.handle('dialog:loadCampaign', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(window!, {
      title: 'Load Campaign Mind Map',
      filters: CAMPAIGN_OPEN_FILTERS,
      properties: ['openFile']
    })

    if (!result.canceled && result.filePaths.length > 0) {
      const filePath = result.filePaths[0]
      const readRes = readValidatedCampaignFile(filePath)
      if (!readRes.success || !readRes.data) {
        return { success: false, error: readRes.error || 'Failed to read campaign file.' }
      }
      activeCampaignPath = filePath
      hasUnsavedChanges = false
      updateWindowTitle(window, readRes.campaignTitle)
      return { success: true, data: readRes.data, filePath }
    }
    return { success: false, canceled: true }
  })

  ipcMain.handle('dialog:autoSaveCampaign', async (event, data: string, campaignTitle?: string) => {
    if (activeCampaignPath) {
      try {
        writeFileAtomicSync(activeCampaignPath, data)
        hasUnsavedChanges = false
        const window = BrowserWindow.fromWebContents(event.sender)
        updateWindowTitle(window, campaignTitle)
        return { success: true, filePath: activeCampaignPath }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    }
    try {
      const recoveryPath = getRecoveryDraftPath()
      writeFileAtomicSync(recoveryPath, data)
      return { success: false, noActiveFile: true, recoverySaved: true }
    } catch (e: any) {
      return { success: false, noActiveFile: true, recoverySaved: false, error: e.message }
    }
  })

  ipcMain.handle('dialog:checkRecoveryDraft', async () => {
    try {
      const recoveryPath = getRecoveryDraftPath()
      if (!fs.existsSync(recoveryPath)) return { exists: false }
      const stat = fs.statSync(recoveryPath)
      if (!stat.isFile() || stat.size === 0) return { exists: false }
      const validated = readValidatedCampaignFile(recoveryPath)
      if (!validated.success) return { exists: false }
      return {
        exists: true,
        updatedAt: stat.mtime.toISOString(),
        sizeBytes: stat.size,
        campaignTitle: validated.campaignTitle
      }
    } catch {
      return { exists: false }
    }
  })

  ipcMain.handle('dialog:loadRecoveryDraft', async (event) => {
    const recoveryPath = getRecoveryDraftPath()
    const readRes = readValidatedCampaignFile(recoveryPath)
    if (!readRes.success || !readRes.data) {
      return { success: false, error: readRes.error || 'Recovery draft is unavailable.' }
    }
    const window = BrowserWindow.fromWebContents(event.sender)
    activeCampaignPath = null
    hasUnsavedChanges = true
    updateWindowTitle(window, readRes.campaignTitle)
    return { success: true, data: readRes.data, campaignTitle: readRes.campaignTitle }
  })

  ipcMain.handle('dialog:clearRecoveryDraft', async () => {
    clearRecoveryDraftFile()
    return { success: true }
  })

  ipcMain.handle('dialog:clearActiveCampaign', async (event, campaignTitle?: string) => {
    activeCampaignPath = null
    hasUnsavedChanges = false
    const window = BrowserWindow.fromWebContents(event.sender)
    updateWindowTitle(window, campaignTitle)
    return { success: true }
  })

  ipcMain.handle('dialog:askSaveNewMap', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showMessageBox(window!, {
      type: 'question',
      buttons: ['Save', "Don't Save", 'Cancel'],
      defaultId: 0,
      cancelId: 2,
      title: 'New Map',
      message: 'Do you want to save your current map before creating a new one?'
    })
    return result.response
  })

  // ==================== PLAYER HANDOUT .DCMIND & PARTY NOTES MERGE ====================
  // Note: Neither handler mutates `activeCampaignPath`, keeping the DM's master file safe!
  ipcMain.handle('dialog:savePlayerJson', async (event, data: string, suggestedTitle?: string) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const defaultFile = buildCampaignFileName(suggestedTitle, 'campaign', ' - Player Handout')
    const result = await dialog.showSaveDialog(window!, {
      title: 'Export Spoiler-Free Player Mind Map (.dcmind)',
      defaultPath: defaultFile,
      filters: PLAYER_HANDOUT_SAVE_FILTERS
    })

    if (!result.canceled && result.filePath) {
      try {
        fs.writeFileSync(result.filePath, data, 'utf-8')
        return { success: true, filePath: result.filePath }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    }
    return { success: false, canceled: true }
  })

  ipcMain.handle('dialog:importPartyNotesFile', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(window!, {
      title: 'Select Player Mind Map (.dcmind / .json) to Merge Party Notes & Theories',
      filters: CAMPAIGN_OPEN_FILTERS,
      properties: ['openFile']
    })

    if (!result.canceled && result.filePaths.length > 0) {
      try {
        const filePath = result.filePaths[0]
        const data = fs.readFileSync(filePath, 'utf-8')
        return { success: true, data, filePath }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    }
    return { success: false, canceled: true }
  })

  // ==================== STACKED SUB-MAP IMPORT & EXPORT ====================
  // Note: Neither handler mutates `activeCampaignPath`, keeping the master campaign file safe!
  ipcMain.handle('dialog:importSubMapFile', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(window!, {
      title: 'Import Campaign / POV Mind Map (.dcmind / .json) as Nested Sub-Map',
      filters: CAMPAIGN_OPEN_FILTERS,
      properties: ['openFile']
    })

    if (!result.canceled && result.filePaths.length > 0) {
      try {
        const filePath = result.filePaths[0]
        const data = fs.readFileSync(filePath, 'utf-8')
        return { success: true, data, filePath }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    }
    return { success: false, canceled: true }
  })

  ipcMain.handle('dialog:exportSubMapFile', async (event, data: string, suggestedTitle?: string) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const defaultFile = buildCampaignFileName(suggestedTitle, 'sub-map')
    const result = await dialog.showSaveDialog(window!, {
      title: 'Export Nested Sub-Map as Standalone Mind Map (.dcmind)',
      defaultPath: defaultFile,
      filters: CAMPAIGN_SAVE_FILTERS
    })

    if (!result.canceled && result.filePath) {
      try {
        writeFileAtomicSync(result.filePath, data)
        return { success: true, filePath: result.filePath }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    }
    return { success: false, canceled: true }
  })

  // ==================== PNG, MARKDOWN, OBSIDIAN VAULT & PDF EXPORTS ====================
  ipcMain.handle('dialog:savePng', async (event, dataUrl: string, suggestedName?: string) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const cleanBase = sanitizeFileStem(suggestedName, 'campaign-map')
    const result = await dialog.showSaveDialog(window!, {
      title: 'Export Map as PNG',
      defaultPath: `${cleanBase}.png`,
      filters: [{ name: 'PNG Image', extensions: ['png'] }]
    })

    if (!result.canceled && result.filePath) {
      try {
        const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '')
        fs.writeFileSync(result.filePath, Buffer.from(base64Data, 'base64'))
        return { success: true, filePath: result.filePath }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    }
    return { success: false, canceled: true }
  })

  ipcMain.handle(
    'dialog:saveMarkdownDossier',
    async (event, markdown: string, suggestedName?: string) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      const cleanBase = sanitizeFileStem(suggestedName, 'campaign-dossier')
      const result = await dialog.showSaveDialog(window!, {
        title: 'Export Campaign Dossier (.md)',
        defaultPath: `${cleanBase}.md`,
        filters: [{ name: 'Markdown Document', extensions: ['md'] }]
      })

      if (!result.canceled && result.filePath) {
        try {
          fs.writeFileSync(result.filePath, markdown, 'utf-8')
          return { success: true, filePath: result.filePath }
        } catch (e: any) {
          return { success: false, error: e.message }
        }
      }
      return { success: false, canceled: true }
    }
  )

  ipcMain.handle(
    'dialog:exportObsidianVault',
    async (
      event,
      vaultFolderName: string,
      entries: Array<{ relativePath: string; content: string; encoding?: 'utf8' | 'base64' }>
    ) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      const result = await dialog.showOpenDialog(window!, {
        title: 'Choose Folder to Export Obsidian Vault Into',
        buttonLabel: 'Export Here',
        properties: ['openDirectory', 'createDirectory']
      })

      if (!result.canceled && result.filePaths.length > 0) {
        try {
          const parentDir = result.filePaths[0]
          const safeVaultName = sanitizeFileStem(vaultFolderName, 'Campaign Vault')
          const vaultRoot = resolve(parentDir, safeVaultName)
          fs.mkdirSync(vaultRoot, { recursive: true })

          let written = 0
          for (const entry of entries) {
            const targetPath = resolve(vaultRoot, entry.relativePath)
            // Guard against path traversal outside vaultRoot
            if (targetPath !== vaultRoot && !targetPath.startsWith(vaultRoot + sep)) {
              continue
            }
            fs.mkdirSync(resolve(targetPath, '..'), { recursive: true })
            if (entry.encoding === 'base64') {
              fs.writeFileSync(targetPath, Buffer.from(entry.content, 'base64'))
            } else {
              fs.writeFileSync(targetPath, entry.content, 'utf-8')
            }
            written++
          }

          return { success: true, folderPath: vaultRoot, fileCount: written }
        } catch (e: any) {
          return { success: false, error: e.message }
        }
      }
      return { success: false, canceled: true }
    }
  )

  // ==================== DATA IMPORT STUDIO PICKERS ====================
  ipcMain.handle('dialog:pickObsidianFolder', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(window!, {
      title: 'Select Obsidian Vault or Markdown Notes Folder',
      buttonLabel: 'Scan Folder',
      properties: ['openDirectory']
    })

    if (result.canceled || result.filePaths.length === 0) {
      return { success: false, canceled: true }
    }

    try {
      const rootDir = result.filePaths[0]
      const files: Array<{ relativePath: string; content: string }> = []
      const imageAssets: Record<string, string> = {}
      const MAX_MD_FILES = 500
      const MAX_TOTAL_BYTES = 50 * 1024 * 1024
      const MAX_IMAGE_BYTES = 4 * 1024 * 1024
      let totalBytes = 0
      let skippedCount = 0

      const walkDir = (dir: string) => {
        const entries = fs.readdirSync(dir, { withFileTypes: true })
        for (const entry of entries) {
          if (entry.name.startsWith('.')) {
            if (entry.name === '.obsidian' || entry.name === '.trash' || entry.name === '.git') {
              continue
            }
          }
          if (entry.isDirectory() && entry.name === 'node_modules') continue

          const fullPath = join(dir, entry.name)
          if (entry.isDirectory()) {
            walkDir(fullPath)
            continue
          }
          if (!entry.isFile()) continue

          const relPath = relative(rootDir, fullPath).replace(/\\/g, '/')
          const ext = extname(entry.name).toLowerCase()

          if (ext === '.md') {
            if (files.length >= MAX_MD_FILES) {
              skippedCount++
              continue
            }
            const stat = fs.statSync(fullPath)
            if (totalBytes + stat.size > MAX_TOTAL_BYTES) {
              skippedCount++
              continue
            }
            totalBytes += stat.size
            files.push({
              relativePath: relPath,
              content: fs.readFileSync(fullPath, 'utf-8')
            })
          } else if (['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) {
            const stat = fs.statSync(fullPath)
            if (stat.size > MAX_IMAGE_BYTES) continue
            const mime =
              ext === '.jpg' || ext === '.jpeg'
                ? 'image/jpeg'
                : ext === '.webp'
                  ? 'image/webp'
                  : ext === '.gif'
                    ? 'image/gif'
                    : 'image/png'
            imageAssets[relPath] = `data:${mime};base64,${fs.readFileSync(fullPath).toString('base64')}`
          }
        }
      }

      walkDir(rootDir)
      return {
        success: true,
        folderName: basename(rootDir),
        files,
        imageAssets,
        skippedCount
      }
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to scan folder.' }
    }
  })

  ipcMain.handle('dialog:pickImportFile', async (event, kind: 'canvas' | 'csv' | 'text') => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const filters =
      kind === 'canvas'
        ? [{ name: 'Obsidian JSON Canvas', extensions: ['canvas'] }]
        : kind === 'csv'
          ? [
              { name: 'CSV / TSV Spreadsheets', extensions: ['csv', 'tsv', 'txt'] },
              { name: 'All Files', extensions: ['*'] }
            ]
          : [
              { name: 'Outline / Mermaid / Markdown', extensions: ['txt', 'md', 'mmd'] },
              { name: 'All Files', extensions: ['*'] }
            ]

    const result = await dialog.showOpenDialog(window!, {
      title:
        kind === 'canvas'
          ? 'Select Obsidian JSON Canvas (.canvas)'
          : kind === 'csv'
            ? 'Select CSV / TSV Spreadsheet'
            : 'Select Outline or Mermaid Text File',
      filters,
      properties: ['openFile']
    })

    if (result.canceled || result.filePaths.length === 0) {
      return { success: false, canceled: true }
    }

    try {
      const filePath = result.filePaths[0]
      const data = fs.readFileSync(filePath, 'utf-8')
      const siblingFiles: Record<string, string> = {}
      const imageAssets: Record<string, string> = {}

      if (kind === 'canvas') {
        try {
          const parsed = JSON.parse(data)
          const canvasDir = resolve(dirname(filePath))
          const rawNodes = Array.isArray(parsed?.nodes) ? parsed.nodes : []
          for (const n of rawNodes) {
            if (n?.type !== 'file' || typeof n.file !== 'string') continue
            const candidate = resolve(canvasDir, n.file)
            if (candidate !== canvasDir && !candidate.startsWith(canvasDir + sep)) continue
            if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) continue
            const ext = extname(candidate).toLowerCase()
            if (ext === '.md') {
              siblingFiles[n.file] = fs.readFileSync(candidate, 'utf-8')
            } else if (['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) {
              const stat = fs.statSync(candidate)
              if (stat.size <= 4 * 1024 * 1024) {
                const mime =
                  ext === '.jpg' || ext === '.jpeg'
                    ? 'image/jpeg'
                    : ext === '.webp'
                      ? 'image/webp'
                      : ext === '.gif'
                        ? 'image/gif'
                        : 'image/png'
                imageAssets[n.file] = `data:${mime};base64,${fs.readFileSync(candidate).toString('base64')}`
              }
            }
          }
        } catch {
          // Ignore malformed canvas sibling scan; renderer will report parse diagnostics
        }
      }

      return {
        success: true,
        data,
        filePath,
        fileName: basename(filePath),
        siblingFiles,
        imageAssets
      }
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to read import file.' }
    }
  })

  ipcMain.handle(
    'dialog:saveCsvTemplate',
    async (event, csvContent: string, suggestedName: string) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      const cleanBase = sanitizeFileStem(suggestedName, 'template')
      const result = await dialog.showSaveDialog(window!, {
        title: 'Save Starter CSV Template',
        defaultPath: `${cleanBase}.csv`,
        filters: [{ name: 'CSV Spreadsheet', extensions: ['csv'] }]
      })
      if (!result.canceled && result.filePath) {
        try {
          fs.writeFileSync(result.filePath, csvContent, 'utf-8')
          return { success: true, filePath: result.filePath }
        } catch (e: any) {
          return { success: false, error: e?.message }
        }
      }
      return { success: false, canceled: true }
    }
  )

  ipcMain.handle(
    'dialog:savePdfDossier',
    async (event, htmlContent: string, suggestedName?: string) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      const cleanBase = sanitizeFileStem(suggestedName, 'campaign-dossier')
      const result = await dialog.showSaveDialog(window!, {
        title: 'Export Formatted Campaign Handout (.pdf)',
        defaultPath: `${cleanBase}.pdf`,
        filters: [{ name: 'PDF Document', extensions: ['pdf'] }]
      })

      if (result.canceled || !result.filePath) {
        return { success: false, canceled: true }
      }

      const tempHtmlPath = join(
        app.getPath('temp'),
        `dcc-dossier-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.html`
      )
      let pdfWin: BrowserWindow | null = null

      const pdfPartition = `dcc-pdf-export-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const pdfSession = session.fromPartition(pdfPartition, { cache: false })
      const allowedTempFileUrl = pathToFileURL(resolve(tempHtmlPath)).href

      try {
        pdfSession.webRequest.onBeforeRequest((details, callback) => {
          const url = details.url || ''
          const allowed = url === allowedTempFileUrl || url.startsWith('data:image/')
          callback({ cancel: !allowed })
        })

        fs.writeFileSync(tempHtmlPath, htmlContent, 'utf-8')
        pdfWin = new BrowserWindow({
          width: 960,
          height: 1240,
          show: false,
          webPreferences: {
            sandbox: true,
            javascript: false,
            session: pdfSession
          }
        })

        pdfWin.webContents.on('will-navigate', (navEvent, targetUrl) => {
          if (targetUrl !== allowedTempFileUrl) {
            navEvent.preventDefault()
          }
        })
        pdfWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

        await pdfWin.loadFile(tempHtmlPath)
        await new Promise((r) => setTimeout(r, 180))

        const pdfBuffer = await pdfWin.webContents.printToPDF({
          printBackground: true,
          pageSize: 'Letter',
          margins: {
            top: 0.45,
            bottom: 0.45,
            left: 0.45,
            right: 0.45
          }
        })

        fs.writeFileSync(result.filePath, pdfBuffer)
        return { success: true, filePath: result.filePath }
      } catch (e: any) {
        return { success: false, error: e.message }
      } finally {
        try {
          if (pdfWin && !pdfWin.isDestroyed()) pdfWin.destroy()
        } catch {
          // ignore
        }
        try {
          if (fs.existsSync(tempHtmlPath)) fs.unlinkSync(tempHtmlPath)
        } catch {
          // ignore
        }
      }
    }
  )

  // ==================== 2ND-SCREEN PLAYER WINDOW IPC ====================
  ipcMain.handle('playerWindow:open', () => {
    const res = createPlayerWindow()
    return { isOpen: true, alreadyLoaded: res.alreadyLoaded }
  })

  ipcMain.handle('playerWindow:close', () => {
    closePlayerWindow()
    return { isOpen: false }
  })

  ipcMain.handle('playerWindow:isOpen', () => {
    return Boolean(playerWindow && !playerWindow.isDestroyed())
  })

  ipcMain.on('playerWindow:mounted', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('playerWindow:ready')
    }
  })

  ipcMain.on('playerWindow:pushState', (_, payload) => {
    if (playerWindow && !playerWindow.isDestroyed()) {
      const titleSuffix = payload?.campaignTitle?.trim()
        ? ` — ${payload.campaignTitle.trim()}`
        : ''
      playerWindow.setTitle(`Player Screen${titleSuffix}`)
      playerWindow.webContents.send('playerWindow:stateUpdate', payload)
    }
  })

  ipcMain.on('playerWindow:pushCommand', (_, command) => {
    if (playerWindow && !playerWindow.isDestroyed()) {
      playerWindow.webContents.send('playerWindow:command', command)
    }
  })

  ipcMain.handle('window:toggleFullscreen', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win || win.isDestroyed()) return { isFullScreen: false }
    const next = !win.isFullScreen()
    win.setFullScreen(next)
    return { isFullScreen: next }
  })

  // ==================== GITHUB AUTO-UPDATER IPC ====================
  registerUpdaterIpc({
    getMainWindow: () => mainWindow,
    prepareForQuitAndInstall: () => {
      isQuitting = true
      hasUnsavedChanges = false
      closePlayerWindow()
    }
  })

  app.on('before-quit', () => {
    isQuitting = true
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
