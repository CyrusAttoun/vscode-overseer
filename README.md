# Overseer

Multi-project launcher for VS Code that opens multiple project folders in separate windows from startup.

## Features

- Quick access to recent projects via multi-select picker
- Remembers your last selections for quick re-launch
- Configurable auto-launch on VS Code startup
- Staggered window opening to prevent resource contention
- Cross-platform support (Windows, macOS, Linux)

## Installation

### From VSIX (Local Install)

1. Package the extension:
   ```bash
   npm install
   npm run compile
   npx vsce package
   ```

2. Install the generated `.vsix` file:
   ```bash
   code --install-extension vscode-overseer-0.0.1.vsix
   ```

### From Marketplace

*(Not yet published)*

### Development

1. Clone the repository
2. Run `npm install`
3. Open in VS Code and press F5 to launch the Extension Development Host

### One-Line Install from GitHub

**Bash (macOS/Linux):**
```bash
npx degit CyrusAttoun/vscode-overseer /tmp/vscode-overseer && cd /tmp/vscode-overseer && npm install && npx @vscode/vsce package && code --install-extension *.vsix
```

**PowerShell (Windows):**
```powershell
npx degit CyrusAttoun/vscode-overseer $env:TEMP\vscode-overseer; cd $env:TEMP\vscode-overseer; npm install; npx @vscode/vsce package; code --install-extension (Get-Item *.vsix).Name
```

### From GitHub Releases

1. Go to the [Releases](https://github.com/CyrusAttoun/vscode-overseer/releases) page
2. Download the `.vsix` file from the latest release
3. Install: `code --install-extension vscode-overseer-x.x.x.vsix`

## Uninstallation

```bash
code --uninstall-extension CyrusAttoun.vscode-overseer
```

## Usage

### Commands

Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and run:

- **Overseer: Launch Projects** - Opens the project picker to select and launch folders
- **Overseer: Clear Saved Selections** - Clears your saved project selections

### Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `overseer.showOnStartup` | `true` | Automatically show project picker when VS Code starts |
| `overseer.maxRecentFolders` | `20` | Maximum number of recent folders to display (5-50) |
| `overseer.openDelay` | `500` | Delay in milliseconds between opening each window (0-2000) |
| `overseer.skipCurrentFolder` | `true` | Exclude the current workspace folder from the picker |

## How It Works

Overseer reads your recent folders from VS Code's internal storage and presents them in a searchable, multi-select picker. Selected folders are saved for quick re-selection next time. Each folder opens in a new VS Code window with a configurable delay between launches.

## License

MIT
