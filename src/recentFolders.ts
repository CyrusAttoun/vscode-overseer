import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { StorageJson } from './types.js';

export function getStorageJsonPath(): string {
    const platform = os.platform();

    switch (platform) {
        case 'win32':
            return path.join(
                process.env.APPDATA || '',
                'Code',
                'User',
                'globalStorage',
                'storage.json'
            );
        case 'darwin':
            return path.join(
                os.homedir(),
                'Library',
                'Application Support',
                'Code',
                'User',
                'globalStorage',
                'storage.json'
            );
        case 'linux':
            return path.join(
                os.homedir(),
                '.config',
                'Code',
                'User',
                'globalStorage',
                'storage.json'
            );
        default:
            throw new Error(`Unsupported platform: ${platform}`);
    }
}

export async function readRecentFolders(maxFolders: number): Promise<vscode.Uri[]> {
    const storagePath = getStorageJsonPath();

    try {
        const fileContent = await fs.promises.readFile(storagePath, 'utf8');
        const storage: StorageJson = JSON.parse(fileContent);

        const folderUris = new Set<string>();

        // Source 1: backupWorkspaces.folders
        if (storage.backupWorkspaces?.folders) {
            for (const folder of storage.backupWorkspaces.folders) {
                if (folder.folderUri) {
                    folderUris.add(folder.folderUri);
                }
            }
        }

        // Source 2: profileAssociations.workspaces (keys are URIs)
        if (storage.profileAssociations?.workspaces) {
            for (const uri of Object.keys(storage.profileAssociations.workspaces)) {
                folderUris.add(uri);
            }
        }

        // Source 3: windowsState
        if (storage.windowsState?.lastActiveWindow?.folder) {
            folderUris.add(storage.windowsState.lastActiveWindow.folder);
        }
        if (storage.windowsState?.openedWindows) {
            for (const window of storage.windowsState.openedWindows) {
                if (window.folder) {
                    folderUris.add(window.folder);
                }
            }
        }

        // Convert to VS Code URIs and validate
        const validFolders: vscode.Uri[] = [];

        for (const uriString of folderUris) {
            try {
                const uri = vscode.Uri.parse(uriString);

                // Only process file:// URIs (skip remote, vscode-vfs, etc.)
                if (uri.scheme !== 'file') {
                    continue;
                }

                const folderPath = uri.fsPath;
                if (fs.existsSync(folderPath)) {
                    validFolders.push(uri);
                }
            } catch {
                // Skip invalid URIs
                console.warn(`Overseer: Skipping invalid URI: ${uriString}`);
            }
        }

        // Sort alphabetically by folder name
        validFolders.sort((a, b) =>
            path.basename(a.fsPath).toLowerCase()
                .localeCompare(path.basename(b.fsPath).toLowerCase())
        );

        return validFolders.slice(0, maxFolders);

    } catch (error) {
        if (error instanceof Error) {
            const nodeError = error as NodeJS.ErrnoException;
            if (nodeError.code === 'ENOENT') {
                vscode.window.showWarningMessage(
                    'Overseer: VS Code storage.json not found. No recent folders available.'
                );
            } else if (error instanceof SyntaxError) {
                vscode.window.showErrorMessage(
                    'Overseer: VS Code storage.json is malformed. Cannot read recent folders.'
                );
            } else {
                vscode.window.showErrorMessage(
                    `Overseer: Error reading recent folders: ${error.message}`
                );
            }
        }
        return [];
    }
}
