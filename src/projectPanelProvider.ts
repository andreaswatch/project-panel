import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export type ProjectNode = {
  label: string;
  type: 'root' | 'folder' | 'script' | 'launch';
  folderUri?: vscode.Uri;
  script?: { name: string; command: string };
  launch?: { name: string; config: any };
};

export class ProjectPanelProvider implements vscode.TreeDataProvider<ProjectNode> {
  private _onDidChangeTreeData: vscode.EventEmitter<ProjectNode | undefined | null> = new vscode.EventEmitter();
  readonly onDidChangeTreeData: vscode.Event<ProjectNode | undefined | null> = this._onDidChangeTreeData.event;
  private context: vscode.ExtensionContext;
  constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  private makeNodeId(node: ProjectNode) {
    // unique id for a script or folder: use folder fsPath + type + name(if script)
    if (node.type === 'folder' && node.folderUri) {
      return `folder:${node.folderUri.fsPath}`;
    }
    if (node.type === 'script' && node.folderUri && node.script) {
      return `script:${node.folderUri.fsPath}:${node.script.name}`;
    }
    return `${node.type}:${node.label}`;
  }

  

  toggleFavorite(node: ProjectNode) {
    // favorites feature removed
  }
  

  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: ProjectNode): vscode.TreeItem {
  const item = new vscode.TreeItem(element.label, element.type === 'folder' ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None);
    if (element.type === 'script') {
      item.contextValue = 'script';
      item.command = {
        command: 'projectPanel.runScript',
        title: 'Run Script',
        arguments: [element]
      };
      item.tooltip = element.script?.command;
  item.iconPath = new (vscode as any).ThemeIcon('play');
    } else if (element.type === 'launch') {
      item.contextValue = 'launch';
      item.command = {
        command: 'projectPanel.startDebugConfig',
        title: 'Start Debug',
        arguments: [element]
      };
  item.iconPath = new (vscode as any).ThemeIcon('debug-start');
    } else if (element.type === 'folder') {
      item.contextValue = 'folder';
      item.iconPath = new (vscode as any).ThemeIcon('folder');
    }
    return item;
  }

  async getChildren(element?: ProjectNode): Promise<ProjectNode[]> {
    if (!element) {
      // root: return workspace folders
      const wfs = vscode.workspace.workspaceFolders;
      if (!wfs) { return []; }
      return wfs.map(f => ({ label: f.name, type: 'folder', folderUri: f.uri } as ProjectNode));
    }

    if (element.type === 'folder' && element.folderUri) {
      const nodes: ProjectNode[] = [];
      try {
        // read package.json
        const pkgPath = path.join(element.folderUri.fsPath, 'package.json');
        if (fs.existsSync(pkgPath)) {
          try {
            const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
            if (pkg.scripts && typeof pkg.scripts === 'object') {
              for (const [name, cmd] of Object.entries(pkg.scripts)) {
                nodes.push({ label: `npm: ${name}`, type: 'script', folderUri: element.folderUri, script: { name: String(name), command: String(cmd) } });
              }
            }
          } catch (e) {
            // ignore JSON parse errors
          }
        }

        // read .vscode/launch.json
        const launchPath = path.join(element.folderUri.fsPath, '.vscode', 'launch.json');
        if (fs.existsSync(launchPath)) {
          try {
            const launch = JSON.parse(fs.readFileSync(launchPath, 'utf8'));
            const configs = launch.configurations || [];
            for (const cfg of configs) {
              nodes.push({ label: `debug: ${cfg.name}`, type: 'launch', folderUri: element.folderUri, launch: { name: cfg.name, config: cfg } });
            }
          } catch (e) {
            // ignore parse
          }
        }
      } catch (e) {
        // swallow
      }
      return nodes;
    }

    return [];
  }
}
