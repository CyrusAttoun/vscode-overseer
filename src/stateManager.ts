import * as vscode from 'vscode';
import { STATE_KEY_LAST_SELECTIONS } from './types.js';

export class StateManager {
    constructor(private globalState: vscode.Memento) {}

    getLastSelections(): string[] {
        return this.globalState.get<string[]>(STATE_KEY_LAST_SELECTIONS, []);
    }

    async saveSelections(folderUris: vscode.Uri[]): Promise<void> {
        const uriStrings = folderUris.map(uri => uri.toString());
        await this.globalState.update(STATE_KEY_LAST_SELECTIONS, uriStrings);
    }

    async clearSelections(): Promise<void> {
        await this.globalState.update(STATE_KEY_LAST_SELECTIONS, undefined);
    }
}
