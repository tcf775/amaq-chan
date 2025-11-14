#!/bin/bash

# AMAQ-chan プロンプトセットアップスクリプト
# Amazon Q用プロンプトファイルを~/.aws/amazonq/prompts/にセットアップ

set -e

# 色付きメッセージ用の関数
print_info() {
    echo -e "\033[34m[INFO]\033[0m $1"
}

print_success() {
    echo -e "\033[32m[SUCCESS]\033[0m $1"
}

print_error() {
    echo -e "\033[31m[ERROR]\033[0m $1"
}

# スクリプトのディレクトリを取得
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROMPTS_SOURCE_DIR="$SCRIPT_DIR/prompts"
AMAZON_Q_PROMPTS_DIR="$HOME/.aws/amazonq/prompts"

print_info "AMAQ-chan プロンプトセットアップを開始します..."

# Amazon Q プロンプトディレクトリの作成
if [ ! -d "$AMAZON_Q_PROMPTS_DIR" ]; then
    print_info "Amazon Q プロンプトディレクトリを作成中: $AMAZON_Q_PROMPTS_DIR"
    mkdir -p "$AMAZON_Q_PROMPTS_DIR"
fi

# プロンプトファイルのコピー
print_info "プロンプトファイルをコピー中..."

# 各プロンプトファイルをコピー
cp "$PROMPTS_SOURCE_DIR/research/project-setup.md" "$AMAZON_Q_PROMPTS_DIR/"
cp "$PROMPTS_SOURCE_DIR/research/research-planning.md" "$AMAZON_Q_PROMPTS_DIR/"
cp "$PROMPTS_SOURCE_DIR/research/web-search-strategy.md" "$AMAZON_Q_PROMPTS_DIR/"
cp "$PROMPTS_SOURCE_DIR/analysis/information-analysis.md" "$AMAZON_Q_PROMPTS_DIR/"
cp "$PROMPTS_SOURCE_DIR/reporting/report-generation.md" "$AMAZON_Q_PROMPTS_DIR/"

print_success "プロンプトファイルのセットアップが完了しました！"

# セットアップされたファイルの一覧表示
print_info "セットアップされたプロンプト:"
echo "  @project-setup          - 新規調査プロジェクトの立ち上げ"
echo "  @research-planning      - 詳細な調査計画の立案"
echo "  @web-search-strategy    - 効果的なWEB検索の実行"
echo "  @information-analysis   - 収集情報の整理・分析"
echo "  @report-generation      - 最終レポートの作成"

print_info "Amazon Qチャットで上記のプロンプトが使用可能になりました。"
print_info "使用例: @project-setup 新潟駅周辺のコワーキングスペースについて調査したい"