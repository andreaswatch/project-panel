# Project Panel — Local dev & install

Quick steps to build, test and install this VS Code extension locally.

Prerequisites
- Node.js & npm
- VS Code

From the extension folder:

```powershell
cd C:\dev\GitHub\NcStudio\src\ncstudio-frontend\project-panel\project-panel-vscode-extension
```

Build
```powershell
npm run compile
# or watch
npm run watch
```

Test (Dev Host)
- Open folder in VS Code and press F5 to start the Extension Development Host.

Package
```powershell
npx vsce package
```
(Ensure `out/extension.js` exists and `package.json` has name/publisher/version.)

Install
- Extensions → ⋯ → "Install from VSIX..." (choose the generated .vsix)
- Or: `code --install-extension <file>.vsix`

Useful commands
```powershell
npm run compile
npx vsce package
code --install-extension .\\project-panel-vscode-extension-0.0.1.vsix
```
