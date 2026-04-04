# AMAQ-chan: Amazon Q 調査エージェントツール

VSCodeのAmazon Q拡張機能のチャット機能を活用した、調査業務を効率化するプロンプトライブラリです。

## 概要

AMAQ-chanは、Amazon Qチャットに調査業務の各工程（計画→情報収集→分析→レポート作成）を専用プロンプトで指示し、調査プロセスを自動化するツールです。

- プロンプトを呼び出すだけで調査の各工程を実行
- 調査案件ごとにフォルダ構造を自動生成
- WEB検索による情報収集→分析→レポート生成の一連の流れをサポート

## システム概要

```
VSCode + Amazon Q拡張機能
│
├── プロンプト呼び出し
│   ├── @project-setup        ── 調査開始（プロジェクト作成・要件定義）
│   ├── @research-planning    ── 調査計画立案
│   ├── @web-search-strategy  ── WEB検索による情報収集
│   ├── @information-analysis ── 収集情報の分析・整理
│   └── @report-generation    ── レポート生成
│
├── MCP（Model Context Protocol）
│   ├── WEB検索              ── 外部情報の取得
│   └── シーケンシャルシンキング ── 段階的な思考支援
│
└── プロジェクト出力
    └── projects/[調査テーマ]/
        ├── research_data/    ── 収集データ
        ├── analysis/         ── 分析結果
        └── reports/          ── 最終レポート
```

### 調査フロー

1. `@project-setup [調査テーマ]` で調査を開始
2. Amazon QがWEB検索を実行し、情報を自動収集
3. `@information-analysis` で収集情報を整理・分析
4. `@report-generation` で最終レポートを生成

## ファイル構成

```
amaq-chan/
├── prompts/                              # Amazon Q用プロンプト集
│   ├── research/
│   │   ├── project-setup.md              # 調査開始・プロジェクト作成
│   │   ├── research-planning.md          # 調査計画立案
│   │   └── web-search-strategy.md        # WEB検索戦略
│   ├── analysis/
│   │   └── information-analysis.md       # 情報分析・整理
│   └── reporting/
│       └── report-generation.md          # レポート生成
├── scripts/
│   └── create-project.sh                 # プロジェクトフォルダ作成スクリプト
├── docs/
│   └── setup-guide.md                    # セットアップガイド
├── setup.sh                              # プロンプト自動セットアップ
├── package.json
└── README.md
```

## 開発者ガイド

### 必要なもの

- VSCode
- Amazon Q拡張機能（VSCode Marketplace からインストール）

### セットアップ

```bash
git clone https://github.com/tcf775/amaq-chan.git
cd amaq-chan

# プロンプトファイルを ~/.aws/amazonq/prompts/ にセットアップ
./setup.sh

# VSCodeで開く
code .
```

詳細は [docs/setup-guide.md](docs/setup-guide.md) を参照してください。

### 使い方

Amazon Qチャットでプロンプトを呼び出します。

```
# 調査を開始する
@project-setup 新潟駅周辺のコワーキングスペースについて調べたい

# レポートを生成する
@report-generation
```

### プロンプトをカスタマイズする場合

`prompts/` ディレクトリ内のMarkdownファイルを編集し、`./setup.sh` を再実行してください。

## ライセンス

MIT License
