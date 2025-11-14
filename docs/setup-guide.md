# AMAQ-chan セットアップガイド

## 前提条件

1. **VSCode** がインストールされていること
2. **Amazon Q拡張機能** がインストール・設定済みであること
3. **MCP (Model Context Protocol)** でWEB検索とシーケンシャルシンキングが利用可能であること

## セットアップ手順

### 1. リポジトリのクローン

```bash
git clone https://github.com/your-username/amaq-chan.git
cd amaq-chan
```

### 2. VSCodeでワークスペースを開く

```bash
code .
```

### 3. プロンプトの登録

Amazon Qの保存済みプロンプト機能を使用して、以下のプロンプトを登録してください：

#### 調査関連プロンプト
- `research-planning` - 調査計画立案プロンプト
- `web-search-strategy` - WEB検索戦略プロンプト
- `project-setup` - プロジェクト設定プロンプト

#### 分析関連プロンプト
- `information-analysis` - 情報分析・整理プロンプト

#### レポート関連プロンプト
- `report-generation` - レポート生成プロンプト

### 4. 基本的なワークフロー

1. **調査計画の立案**
   ```
   @research-planning
   ```

2. **プロジェクトのセットアップ**
   ```
   @project-setup
   ```

3. **WEB検索の実行**
   ```
   @web-search-strategy
   ```

4. **情報の分析・整理**
   ```
   @information-analysis
   ```

5. **レポートの生成**
   ```
   @report-generation
   ```