import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { ResearchRequest } from '../agents/ResearchAgent';

export interface ResearchProject {
    id: string;
    title: string;
    description: string;
    objectives: string[];
    priority: 'low' | 'medium' | 'high';
    status: 'planning' | 'researching' | 'analyzing' | 'reporting' | 'completed';
    createdAt: Date;
    updatedAt: Date;
    deadline?: Date;
    projectPath: string;
    data?: any;
}

export class ProjectManager {
    private projects: Map<string, ResearchProject> = new Map();
    private activeProjectId?: string;

    constructor(private context: vscode.ExtensionContext) {
        this.loadProjects();
    }

    async createProject(request: ResearchRequest): Promise<ResearchProject> {
        const id = this.generateProjectId();
        const projectPath = await this.createProjectDirectory(id, request.title);

        const project: ResearchProject = {
            id,
            title: request.title,
            description: request.description,
            objectives: request.objectives,
            priority: request.priority,
            status: 'planning',
            createdAt: new Date(),
            updatedAt: new Date(),
            deadline: request.deadline,
            projectPath
        };

        this.projects.set(id, project);
        this.activeProjectId = id;
        await this.saveProjects();
        await this.createProjectStructure(project);

        return project;
    }

    private generateProjectId(): string {
        return `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    private async createProjectDirectory(id: string, title: string): Promise<string> {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('ワークスペースが開かれていません');
        }

        const sanitizedTitle = title.replace(/[^a-zA-Z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, '_');
        const projectDir = path.join(workspaceFolder.uri.fsPath, 'reports', `${sanitizedTitle}_${id}`);

        if (!fs.existsSync(projectDir)) {
            fs.mkdirSync(projectDir, { recursive: true });
        }

        return projectDir;
    }

    private async createProjectStructure(project: ResearchProject): Promise<void> {
        const directories = [
            'data',
            'sources',
            'analysis',
            'reports',
            'assets'
        ];

        for (const dir of directories) {
            const dirPath = path.join(project.projectPath, dir);
            if (!fs.existsSync(dirPath)) {
                fs.mkdirSync(dirPath, { recursive: true });
            }
        }

        // プロジェクト設定ファイルの作成
        const configPath = path.join(project.projectPath, 'project.json');
        const config = {
            id: project.id,
            title: project.title,
            description: project.description,
            objectives: project.objectives,
            createdAt: project.createdAt,
            structure: {
                data: 'Raw data and search results',
                sources: 'Source materials and references',
                analysis: 'Analysis results and intermediate files',
                reports: 'Generated reports and documents',
                assets: 'Images, charts, and other assets'
            }
        };

        fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

        // README.mdの作成
        const readmePath = path.join(project.projectPath, 'README.md');
        const readmeContent = this.generateProjectReadme(project);
        fs.writeFileSync(readmePath, readmeContent);
    }

    private generateProjectReadme(project: ResearchProject): string {
        return `# ${project.title}

## 調査概要
${project.description}

## 調査目的
${project.objectives.map(obj => `- ${obj}`).join('\n')}

## プロジェクト情報
- **プロジェクトID**: ${project.id}
- **作成日**: ${project.createdAt.toLocaleDateString('ja-JP')}
- **優先度**: ${project.priority}
- **ステータス**: ${project.status}

## ディレクトリ構造
- \`data/\` - 収集した生データと検索結果
- \`sources/\` - 参考資料とソース情報
- \`analysis/\` - 分析結果と中間ファイル
- \`reports/\` - 生成されたレポートと文書
- \`assets/\` - 画像、グラフ、その他のアセット

## 生成されたファイル
<!-- このセクションは自動的に更新されます -->
`;
    }

    async updateProjectData(projectId: string, data: any): Promise<void> {
        const project = this.projects.get(projectId);
        if (!project) {
            throw new Error(`プロジェクト ${projectId} が見つかりません`);
        }

        project.data = data;
        project.updatedAt = new Date();
        project.status = 'analyzing';

        // データファイルの保存
        const dataPath = path.join(project.projectPath, 'data', 'research_data.json');
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

        await this.saveProjects();
    }

    getActiveProject(): ResearchProject | undefined {
        return this.activeProjectId ? this.projects.get(this.activeProjectId) : undefined;
    }

    getAllProjects(): ResearchProject[] {
        return Array.from(this.projects.values());
    }

    async showProjectManager(): Promise<void> {
        const projects = this.getAllProjects();
        const items = projects.map(project => ({
            label: project.title,
            description: `${project.status} - ${project.createdAt.toLocaleDateString('ja-JP')}`,
            detail: project.description,
            project
        }));

        const selection = await vscode.window.showQuickPick(items, {
            placeHolder: 'プロジェクトを選択してください'
        });

        if (selection) {
            this.activeProjectId = selection.project.id;
            await this.openProjectInExplorer(selection.project);
        }
    }

    private async openProjectInExplorer(project: ResearchProject): Promise<void> {
        const uri = vscode.Uri.file(project.projectPath);
        await vscode.commands.executeCommand('revealFileInOS', uri);
    }

    private loadProjects(): void {
        const projectsData = this.context.globalState.get<any[]>('amaq.projects', []);
        this.projects.clear();
        
        projectsData.forEach(data => {
            const project: ResearchProject = {
                ...data,
                createdAt: new Date(data.createdAt),
                updatedAt: new Date(data.updatedAt),
                deadline: data.deadline ? new Date(data.deadline) : undefined
            };
            this.projects.set(project.id, project);
        });
    }

    private async saveProjects(): Promise<void> {
        const projectsData = Array.from(this.projects.values());
        await this.context.globalState.update('amaq.projects', projectsData);
    }
}