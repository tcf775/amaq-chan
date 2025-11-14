#!/bin/bash

# AMAQ-chan プロジェクト作成スクリプト

if [ $# -eq 0 ]; then
    echo "使用方法: $0 <プロジェクト名>"
    exit 1
fi

PROJECT_NAME="$1"
PROJECT_DIR="projects/${PROJECT_NAME}"

# プロジェクトディレクトリの作成
mkdir -p "${PROJECT_DIR}"/{01_planning,02_research,03_analysis,04_reporting,05_assets,06_archive}

# README.mdの作成
cat > "${PROJECT_DIR}/README.md" << EOF
# ${PROJECT_NAME}

## 調査概要
[調査内容の概要を記載]

## 調査目的
[調査の目的・背景を記載]

## ディレクトリ構造
- \`01_planning/\` - 調査計画・企画資料
- \`02_research/\` - 調査・収集資料
- \`03_analysis/\` - 分析・整理資料
- \`04_reporting/\` - レポート・成果物
- \`05_assets/\` - 画像・図表・資料
- \`06_archive/\` - アーカイブ・バックアップ

## 作成日
$(date '+%Y-%m-%d')
EOF

echo "プロジェクト '${PROJECT_NAME}' を作成しました: ${PROJECT_DIR}"