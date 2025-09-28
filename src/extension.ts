import * as vscode from 'vscode';
import * as path from 'path';
import { ProjectPanelProvider, ProjectNode } from './projectPanelProvider';

export function activate(context: vscode.ExtensionContext) {
  const provider = new ProjectPanelProvider(context);

  

  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('projectPanelView', provider)
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('projectPanel.refresh', () => provider.refresh())
  );

  

  context.subscriptions.push(
    vscode.commands.registerCommand('projectPanel.runScript', async (node: ProjectNode) => {
      if (!node) { return; }
      if (node.type === 'script' && node.script) {
        const folder = node.folderUri;
        const scriptName = node.script.name;
        const terminal = vscode.window.createTerminal({ cwd: folder?.fsPath, name: `npm: ${scriptName}` });
        terminal.show();
        // Run 'npm run <scriptName>' to allow npm to run the script (and show lifecycle output)
        terminal.sendText(`npm run ${scriptName}`);
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('projectPanel.startDebugConfig', async (node: ProjectNode) => {
      if (!node) { return; }
      if (node.type === 'launch' && node.launch) {
        try {
          await vscode.debug.startDebugging(node.folderUri ? { uri: node.folderUri } as any : undefined, node.launch.name);
        } catch (e) {
          vscode.window.showErrorMessage('Failed to start debug: ' + String(e));
        }
      }
    })
  );
}

export function deactivate() {}
