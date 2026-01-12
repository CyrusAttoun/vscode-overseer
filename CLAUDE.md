# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands

```bash
npm run compile      # One-time TypeScript compilation
npm run watch        # Watch mode for development (auto-recompile)
npm run lint         # Run ESLint on src/**/*.ts
```

## Debugging

Press F5 in VSCode to launch the Extension Development Host. The default build task (`npm run watch`) runs automatically before launch.

## Architecture

VSCode extension that reads recent folders from VSCode's native `storage.json` and lets users open multiple projects in separate windows.

**Modules:**
- `extension.ts` - Entry point, registers commands, handles activation
- `stateManager.ts` - Wraps VSCode's Memento API for persisting selected folders
- `recentFolders.ts` - Reads VSCode's storage.json to extract recent folder URIs (platform-aware paths)
- `projectPicker.ts` - Multi-select QuickPick UI with pre-selection of previous choices
- `windowManager.ts` - Opens folders in new windows with configurable delays and progress UI
- `types.ts` - Interfaces for config, storage.json structure, and QuickPickItem extension

**Data Flow:**
1. Activation → StateManager created
2. Command triggered → Read recent folders from storage.json
3. Get previous selections from globalState
4. Show QuickPick → User selects folders
5. Save selections → Open windows sequentially

**Configuration keys:** `overseer.showOnStartup`, `overseer.maxRecentFolders`, `overseer.openDelay`, `overseer.skipCurrentFolder`

## Notes

- No test framework configured
- Uses VSCode's globalState for persistence (survives restarts)
- Only accepts `file://` URIs (excludes remote/vscode-vfs)
