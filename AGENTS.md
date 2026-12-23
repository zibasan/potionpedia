# Minecraft Potionpedia 開発指示

Minecraft Java Editionのポーション・醸造システムを調べられる、データベース型Webアプリを開発してください。

## 0. 全体の指示

- 回答は日本語かつタメ口で行ってください。
- この開発指示の下に、 Vite+ が生成した Vite+ についての指示書があります。必要ならばこれも読んでください。

## 1. アプリの概要

Minecraft Java Editionのポーションに関する情報を網羅的に掲載するWebアプリです。

参考イメージ：
https://sirokuru.net/enchant/

上記のサイトのように、データを一覧表示でき、個別の詳細ページで属性や関連情報を確認できる構成にしてください。
なお、デザインは [./DESIGN.md](./DESIGN.md) を参照してください。

単なるポーション計算機ではなく、Minecraftのポーションと醸造システムを体系的に調べられる辞典を目指してください。

## 2. 技術スタック

- React
- TypeScript
- Vite
- Tailwind CSS
- 必要に応じてReact Router
- アイコンにはLucideを使用

既存の環境やパッケージ構成がある場合は、まず確認してから適切に対応してください。

## 3. 対応範囲

- 初期対応：Minecraft Java Edition
- 対象バージョン：最新の正式リリース版
- 将来的にBedrock Editionにも対応できる設計にする

バージョンによって仕様が異なる場合に備え、ゲームデータとUIを分離してください。

## 4. 実装する機能

### A. ポーション一覧ページ

全ポーションを一覧表示してください。

各ポーションについて、以下の情報を表示します。

- 日本語名
- 英語名
- アイコン
- 効果の概要
- 基本持続時間
- 効果レベル

機能：

- 名前による検索
- 効果による検索
- カテゴリによる絞り込み
- 強化可能・延長可能による絞り込み
- 通常・スプラッシュ・残留の区別

### B. ポーション詳細ページ

ポーションを選択すると詳細ページを表示します。

掲載情報：

- 日本語名・英語名
- アイコン
- 効果の詳細
- 持続時間
- 効果レベル
- 強化の可否
- 延長の可否
- 醸造レシピ
- 派生ポーション

特に重要なのは、関連するポーションや材料へ移動できることです。

### C. 醸造レシピ

各ポーションの醸造方法を、視覚的に分かりやすく表示してください。

例：
水入り瓶 → ネザーウォート → 奇妙なポーション → 砂糖 → 俊敏のポーション

材料のアイコンと名称を表示し、投入順序が分かるようにしてください。

### D. ポーションの派生関係

各ポーションから、醸造によって作成できる別のポーションを表示してください。

対象：

- レッドストーンによる時間延長
- グロウストーンダストによる効果強化
- 発酵したクモの目による効果変化
- 火薬によるスプラッシュ化
- ドラゴンブレスによる残留化

また、逆方向にも検索できるようにしてください。

例：
発酵したクモの目を選択すると、その材料を使って作成できるポーションを一覧表示する。

### E. 醸造材料一覧

醸造に使用する材料を一覧表示してください。

各材料について：

- アイテム名
- アイコン
- 醸造における役割
- 使用先のポーション
- 材料投入による変化

## 5. データ設計

ゲームデータはTypeScriptまたはJSONで管理してください。

ポーション情報と醸造レシピは別々に管理し、IDによって関連付けてください。

醸造レシピから以下の情報を取得できるようにしてください。

- 入力となるポーション
- 投入する材料
- 出力されるポーション
- 醸造の種類

Java版とBedrock版の仕様差異に対応できるよう、エディション・バージョン情報を追加できる設計にしてください。

データの重複管理は避け、派生関係はレシピデータから取得できるようにしてください。

## 6. UI・デザイン

Minecraftらしさを残しながら、現代的で見やすいデザインにしてください。

希望：

- ダークモードを基本とする
- Minecraftのアイテムアイコンを活用する
- 情報をカードやテーブルで整理する
- 適切な余白を設ける
- スマートフォンにも対応するレスポンシブデザイン
- 詳細情報を見つけやすいレイアウト

装飾過多にはせず、データベースとしての使いやすさを優先してください。

## 7. データの正確性

非常に重要な要件です。

Minecraft Wikiなどの信頼できる資料を参照し、対象バージョンのJava Editionにおける正確な情報を収録してください。

- 存在しないポーションを作らない
- 醸造できない組み合わせをレシピとして登録しない
- 持続時間や効果レベルを推測で設定しない
- Java版とBedrock版の仕様を混同しない
- 通常・強化・延長・スプラッシュ・残留を正しく区別する

確認できない情報は推測で補完せず、未確認として扱ってください。

## 8. 開発の進め方

まずプロジェクト構成と実装方針を確認してください。

その後、以下の順番で実装してください。

1. データ構造の設計
2. ポーションデータの収録
3. 一覧ページ
4. 詳細ページ
5. 醸造レシピ表示
6. 派生関係・逆引き検索
7. 材料一覧
8. レスポンシブ対応と動作確認

機能ごとに動作確認を行い、TypeScriptの型エラーやビルドエラーがない状態にしてください。

最初から過剰な機能を追加せず、上記の要件を優先して完成させてください。

## 9. 確定した実装仕様

- **アイコン**: `public/images/` に Minecraft の画像アセットをユーザー側で配置する前提で `iconPath` を定義する。画像ファイルが未配置でもレイアウトが崩れないよう、共通のフォールバック表示を用意する。
- **ルーティング**: `react-router-dom` を導入し、`/potions`（一覧）、`/potions/:id`（詳細）、`/ingredients`（材料一覧）、`/ingredients/:id`（材料詳細・逆引き）の URL 構成にする（`/` は一覧を表示または `/potions` へリダイレクト）。
- **一覧ページの表示粒度**: 効果ベース（基本ポーション＋各効果）をカード/行で表示し、容器切替トグル（通常 / スプラッシュ / 残留）で持続時間などを切り替える。詳細ページでは通常・延長・強化・スプラッシュ・残留の全バリエーションを表示する。
- **醸造不可ポーション**: 「幸運のポーション」などサバイバルで醸造できないものは、「醸造不可」タグ付きで参考データとして別枠または一覧内で明確に区別して掲載する。

---

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
