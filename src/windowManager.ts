import * as vscode from 'vscode';

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export async function openProjectWindows(
    folders: vscode.Uri[],
    delayMs: number
): Promise<void> {
    if (folders.length === 0) {
        return;
    }

    const hasOpenWorkspace = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0;
    // Only reuse current window if no project is loaded (empty/welcome window)
    const canReuseCurrentWindow = !hasOpenWorkspace;

    // Single project: open in current window if empty, otherwise new window
    if (folders.length === 1) {
        try {
            await vscode.commands.executeCommand(
                'vscode.openFolder',
                folders[0],
                { forceNewWindow: hasOpenWorkspace }
            );
        } catch (error) {
            vscode.window.showErrorMessage(
                `Overseer: Failed to open project: ${error}`
            );
        }
        return;
    }

    // Multiple projects: We must open all but the last in new windows first.
    // Opening a folder with forceNewWindow: false terminates the extension host
    // (it replaces the current window), so we can only do that on the final iteration.
    // If current window is empty, the last project reuses it; otherwise all open in new windows.
    await vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: 'Overseer: Opening projects...',
            cancellable: true
        },
        async (progress, token) => {
            const increment = 100 / folders.length;

            for (let i = 0; i < folders.length; i++) {
                if (token.isCancellationRequested) {
                    vscode.window.showInformationMessage(
                        `Overseer: Cancelled. Opened ${i} of ${folders.length} projects.`
                    );
                    break;
                }

                const folder = folders[i];
                const folderName = folder.fsPath.split(/[\\/]/).pop() || folder.fsPath;

                progress.report({
                    increment,
                    message: `Opening ${folderName}...`
                });

                const isLast = i === folders.length - 1;
                const forceNewWindow = !(isLast && canReuseCurrentWindow);

                try {
                    await vscode.commands.executeCommand(
                        'vscode.openFolder',
                        folder,
                        { forceNewWindow }
                    );
                } catch (error) {
                    console.error(`Overseer: Failed to open ${folder.fsPath}:`, error);
                }

                if (!isLast && delayMs > 0) {
                    await sleep(delayMs);
                }
            }
        }
    );
}
