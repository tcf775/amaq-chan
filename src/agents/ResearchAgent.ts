import * as vscode from 'vscode';
import { ProjectManager, ResearchProject } from '../services/ProjectManager';
import { ReportGenerator } from '../services/ReportGenerator';
import { WebSearchService } from '../services/WebSearchService';

export interface ResearchRequest {
    title: string;
    description: string;
    objectives: string[];
    deadline?: Date;
    priority: 'low' | 'medium' | 'high';
}

export class ResearchAgent {
    private webSearchService: WebSearchService;

    constructor(
        private context: vscode.ExtensionContext,
        private projectManager: ProjectManager,
        private reportGenerator: ReportGenerator
    ) {
        this.webSearchService = new WebSearchService();
    }

    async startNewResearch(): Promise<void> {
        try {
            // 調査要件のヒアリング
            const request = await this.conductInterview();
            if (!request) {
                return;
            }

            // プロジェクトの作成
            const project = await this.projectManager.createProject(request);
            
            // 調査の実行
            await this.executeResearch(project);

            vscode.window.showInformationMessage(
                `調査「${request.title}」を開始しました。進捗はダッシュボードで確認できます。`
            );

        } catch (error) {
            vscode.window.showErrorMessage(`調査の開始に失敗しました: ${error}`);
        }
    }

    private async conductInterview(): Promise<ResearchRequest | undefined> {
        // 調査タイトルの入力
        const title = await vscode.window.showInputBox({
            prompt: '調査のタイトルを入力してください',
            placeHolder: '例: 競合他社の価格戦略調査'
        });

        if (!title) {
            return undefined;
        }

        // 調査内容の詳細入力
        const description = await vscode.window.showInputBox({
            prompt: '調査内容の詳細を入力してください',
            placeHolder: '調査したい内容や背景を詳しく説明してください'
        });

        if (!description) {
            return undefined;
        }

        // 調査目的の入力
        const objectivesInput = await vscode.window.showInputBox({
            prompt: '調査目的を入力してください（複数の場合はカンマ区切り）',
            placeHolder: '例: 価格比較, 機能比較, 市場シェア分析'
        });

        const objectives = objectivesInput ? objectivesInput.split(',').map(obj => obj.trim()) : [];

        // 優先度の選択
        const priorityOptions = [
            { label: '高', description: '緊急度が高い調査', value: 'high' as const },
            { label: '中', description: '通常の調査', value: 'medium' as const },
            { label: '低', description: '時間に余裕がある調査', value: 'low' as const }
        ];

        const prioritySelection = await vscode.window.showQuickPick(priorityOptions, {
            placeHolder: '調査の優先度を選択してください'
        });

        const priority = prioritySelection?.value || 'medium';

        return {
            title,
            description: description || '',
            objectives,
            priority
        };
    }

    private async executeResearch(project: ResearchProject): Promise<void> {
        // 進捗表示
        await vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: `調査実行中: ${project.title}`,
            cancellable: true
        }, async (progress, token) => {
            
            progress.report({ increment: 0, message: '調査計画を立案中...' });
            
            // 調査計画の立案
            const searchQueries = this.generateSearchQueries(project);
            
            progress.report({ increment: 20, message: 'WEB検索を実行中...' });
            
            // WEB検索の実行
            const searchResults = [];
            for (let i = 0; i < searchQueries.length; i++) {
                if (token.isCancellationRequested) {
                    return;
                }
                
                const query = searchQueries[i];
                const results = await this.webSearchService.search(query);
                searchResults.push(...results);
                
                progress.report({ 
                    increment: 60 / searchQueries.length, 
                    message: `検索中: ${query}` 
                });
            }
            
            progress.report({ increment: 80, message: '情報を分析中...' });
            
            // 結果の分析と整理
            const analyzedData = await this.analyzeSearchResults(searchResults, project);
            
            // プロジェクトデータの更新
            await this.projectManager.updateProjectData(project.id, analyzedData);
            
            progress.report({ increment: 100, message: '調査完了' });
        });
    }

    private generateSearchQueries(project: ResearchProject): string[] {
        const queries: string[] = [];
        
        // 基本的な検索クエリ
        queries.push(project.title);
        
        // 目的別の検索クエリ
        project.objectives.forEach(objective => {
            queries.push(`${project.title} ${objective}`);
        });
        
        // 関連キーワードの検索クエリ
        const keywords = this.extractKeywords(project.description);
        keywords.forEach(keyword => {
            queries.push(keyword);
        });
        
        return queries.slice(0, 10); // 最大10個のクエリに制限
    }

    private extractKeywords(text: string): string[] {
        // 簡単なキーワード抽出（実際にはより高度な自然言語処理を使用）
        const words = text.split(/\s+/);
        return words.filter(word => word.length > 3);
    }

    private async analyzeSearchResults(results: any[], project: ResearchProject): Promise<any> {
        // 検索結果の分析と構造化
        return {
            searchResults: results,
            summary: this.generateSummary(results),
            keyFindings: this.extractKeyFindings(results, project.objectives),
            sources: this.extractSources(results),
            analyzedAt: new Date()
        };
    }

    private generateSummary(results: any[]): string {
        // 検索結果のサマリー生成
        return `${results.length}件の情報を収集しました。`;
    }

    private extractKeyFindings(results: any[], objectives: string[]): string[] {
        // 主要な発見事項の抽出
        return objectives.map(obj => `${obj}に関する情報を発見`);
    }

    private extractSources(results: any[]): string[] {
        // 情報源の抽出
        return results.map(result => result.url || result.source).filter(Boolean);
    }
}