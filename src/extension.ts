import * as vscode from 'vscode';
import { readRecentFolders } from './recentFolders.js';
import { showProjectPicker } from './projectPicker.js';
import { openProjectWindows } from './windowManager.js';
import { StateManager } from './stateManager.js';
import { OverseerConfig } from './types.js';

let stateManager: StateManager;

export async function activate(context: vscode.ExtensionContext) {
    console.log('Overseer extension is now active');

    stateManager = new StateManager(context.globalState);

    const launchCommand = vscode.commands.registerCommand(
        'overseer.launchProjects',
        () => launchProjects()
    );

    const clearCommand = vscode.commands.registerCommand(
        'overseer.clearSelections',
        async () => {
            await stateManager.clearSelections();
            vscode.window.showInformationMessage(
                'Overseer: Saved selections have been cleared.'
            );
        }
    );

    context.subscriptions.push(launchCommand, clearCommand);

    const config = getConfig();
    const hasWorkspaceFolder = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0;

    if (config.showOnStartup && !hasWorkspaceFolder) {
        setTimeout(() => launchProjects(), 1000);
    }
}

function getConfig(): OverseerConfig {
    const config = vscode.workspace.getConfiguration('overseer');
    return {
        showOnStartup: config.get<boolean>('showOnStartup', true),
        maxRecentFolders: config.get<number>('maxRecentFolders', 20),
        openDelay: config.get<number>('openDelay', 500),
        skipCurrentFolder: config.get<boolean>('skipCurrentFolder', true)
    };
}

async function launchProjects(): Promise<void> {
    const config = getConfig();

    const folders = await readRecentFolders(config.maxRecentFolders);

    if (folders.length === 0) {
        vscode.window.showInformationMessage(
            'Overseer: No recent folders found.'
        );
        return;
    }

    const previousSelections = stateManager.getLastSelections();
    const currentFolderUri = vscode.workspace.workspaceFolders?.[0]?.uri;

    const selected = await showProjectPicker(
        folders,
        previousSelections,
        currentFolderUri,
        config
    );

    if (!selected) {
        return;
    }

    await stateManager.saveSelections(selected);
    await openProjectWindows(selected, config.openDelay);
}

export function deactivate() {
    console.log('Overseer extension is now deactivated');
}
