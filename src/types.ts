import * as vscode from 'vscode';

export interface FolderQuickPickItem extends vscode.QuickPickItem {
    folderPath: string;
    folderUri: vscode.Uri;
}

export interface StorageJson {
    backupWorkspaces?: {
        folders?: Array<{ folderUri: string }>;
        workspaces?: Array<{ configPath: string }>;
    };
    profileAssociations?: {
        workspaces?: Record<string, string>;
    };
    windowsState?: {
        lastActiveWindow?: {
            folder?: string;
        };
        openedWindows?: Array<{
            folder?: string;
        }>;
    };
}

export interface OverseerConfig {
    showOnStartup: boolean;
    maxRecentFolders: number;
    openDelay: number;
    skipCurrentFolder: boolean;
}

export const STATE_KEY_LAST_SELECTIONS = 'overseer.lastSelectedFolders';
