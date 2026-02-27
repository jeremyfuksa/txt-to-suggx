import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'node:path';
import { spawn } from 'node:child_process';
let mainWindow = null;
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    if (process.env.NODE_ENV === 'development') {
        mainWindow.webContents.openDevTools();
    }
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(() => {
    createWindow();
    ipcMain.handle('select-input-file', async () => {
        const result = await dialog.showOpenDialog({
            title: 'Select Markdown File',
            filters: [{ name: 'Markdown Files', extensions: ['md'] }],
            properties: ['openFile'],
        });
        if (!result.canceled && result.filePaths.length > 0) {
            return result.filePaths[0];
        }
        return null;
    });
    ipcMain.handle('select-output-file', async () => {
        const result = await dialog.showSaveDialog({
            title: 'Save Suggester File',
            filters: [{ name: 'Suggester Files', extensions: ['suggx'] }],
            defaultPath: 'output.suggx',
        });
        if (!result.canceled && result.filePath) {
            return result.filePath;
        }
        return null;
    });
    ipcMain.handle('convert-file', async (event, inputPath, outputPath) => {
        try {
            const cliPath = path.join(__dirname, '..', 'dist', 'index.js');
            const nodePath = process.execPath;
            const child = spawn(nodePath, [cliPath, inputPath, '-o', outputPath], {
                stdio: ['pipe', 'pipe', 'pipe'],
            });
            let stdout = '';
            let stderr = '';
            child.stdout.on('data', (data) => {
                stdout += data.toString();
            });
            child.stderr.on('data', (data) => {
                stderr += data.toString();
            });
            const exitCode = await new Promise((resolve) => {
                child.on('close', (code) => {
                    resolve(code || 0);
                });
            });
            if (exitCode === 0) {
                return { success: true, message: 'Conversion successful!' };
            }
            else {
                return { success: false, message: stderr || 'Conversion failed' };
            }
        }
        catch (error) {
            return { success: false, message: error instanceof Error ? error.message : 'Unknown error' };
        }
    });
    ipcMain.handle('open-file', async (event, filePath) => {
        const { shell } = await import('electron');
        await shell.openPath(filePath);
    });
});
app.on('window-all-closed', () => {
    mainWindow = null;
});
