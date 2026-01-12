import * as vscode from 'vscode';
import * as path from 'path';
import { FolderQuickPickItem, OverseerConfig } from './types.js';

export async function showProjectPicker(
    folders: vscode.Uri[],
    previousSelections: string[],
    currentFolderUri: vscode.Uri | undefined,
    config: OverseerConfig
): Promise<vscode.Uri[] | undefined> {

    // Filter out current folder if configured
    let filteredFolders = folders;
    if (config.skipCurrentFolder && currentFolderUri) {
        filteredFolders = folders.filter(
            f => f.toString() !== currentFolderUri.toString()
        );
    }

    if (filteredFolders.length === 0) {
        vscode.window.showInformationMessage(
            'Overseer: No recent folders found to display.'
        );
        return undefined;
    }

    // Create QuickPickItems with pre-selection based on previous state
    const items: FolderQuickPickItem[] = filteredFolders.map(uri => {
        const folderPath = uri.fsPath;
        const folderName = path.basename(folderPath);
        const parentPath = path.dirname(folderPath);

        const isPicked = previousSelections.includes(uri.toString());

        return {
            label: folderName,
            description: parentPath,
            detail: uri.fsPath,
            picked: isPicked,
            folderPath: folderPath,
            folderUri: uri
        };
    });

    // Sort so picked items appear at the top
    items.sort((a, b) => {
        if (a.picked && !b.picked) return -1;
        if (!a.picked && b.picked) return 1;
        return a.label.localeCompare(b.label);
    });

    const selected = await vscode.window.showQuickPick(items, {
        canPickMany: true,
        placeHolder: 'Select projects to open (each in a new window)',
        title: 'Overseer - Project Launcher',
        ignoreFocusOut: true,
        matchOnDescription: true,
        matchOnDetail: true
    });

    if (!selected || selected.length === 0) {
        return undefined;
    }

    return selected.map(item => item.folderUri);
}
