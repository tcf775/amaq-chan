import * as vscode from 'vscode';
import { ResearchAgent } from './agents/ResearchAgent';
import { ProjectManager } from './services/ProjectManager';
import { ReportGenerator } from './services/ReportGenerator';
import { DashboardProvider } from './webview/DashboardProvider';

export function activate(context: vscode.ExtensionContext) {
    console.log('AMAQ-chan 調査エージェントが起動しました');

    // サービスの初期化
    const projectManager = new ProjectManager(context);
    const reportGenerator = new ReportGenerator(context);
    const researchAgent = new ResearchAgent(context, projectManager, reportGenerator);
    const dashboardProvider = new DashboardProvider(context, projectManager);

    // コマンドの登録
    const startResearchCommand = vscode.commands.registerCommand('amaq.startResearch', async () => {
        await researchAgent.startNewResearch();
    });

    const showDashboardCommand = vscode.commands.registerCommand('amaq.showDashboard', () => {
        dashboardProvider.show();
    });

    const generateReportCommand = vscode.commands.registerCommand('amaq.generateReport', async () => {
        const activeProject = projectManager.getActiveProject();
        if (activeProject) {
            await reportGenerator.generateReport(activeProject);
        } else {
            vscode.window.showWarningMessage('アクティブな調査プロジェクトがありません');
        }
    });

    const manageProjectsCommand = vscode.commands.registerCommand('amaq.manageProjects', () => {
        projectManager.showProjectManager();
    });

    // コンテキストに登録
    context.subscriptions.push(
        startResearchCommand,
        showDashboardCommand,
        generateReportCommand,
        manageProjectsCommand
    );

    // ステータスバーアイテムの追加
    const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.text = "$(search) AMAQ";
    statusBarItem.tooltip = "AMAQ 調査エージェント";
    statusBarItem.command = 'amaq.showDashboard';
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);

    // ウェルカムメッセージ
    vscode.window.showInformationMessage(
        'AMAQ-chan が準備完了しました！調査を開始するには「AMAQ: 新規調査開始」を実行してください。',
        '調査開始'
    ).then(selection => {
        if (selection === '調査開始') {
            vscode.commands.executeCommand('amaq.startResearch');
        }
    });
}

export function deactivate() {
    console.log('AMAQ-chan 調査エージェントが終了しました');
}