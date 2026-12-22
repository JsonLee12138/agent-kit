# Agent Kit

[English](./README.md)

[![npm version](https://img.shields.io/npm/v/@jsonlee_12138/agent-kit?style=flat&colorA=080f12&colorB=1fa669)](https://www.npmjs.com/package/@jsonlee_12138/agent-kit)
[![License: MIT](https://img.shields.io/github/license/JsonLee12138/agent-kit?style=flat&colorA=080f12&colorB=1fa669)](./LICENSE)
[![Agent Skills](https://img.shields.io/badge/standard-agentskills.io-1fa669?style=flat&colorA=080f12)](https://agentskills.io)

> 面向 **Antigravity (AGY)**、**Claude Code**、**OpenAI Codex** 与 **Cursor** 的一体化 AI 工程底座：防过度设计通用规则、**Vite+ (`vp`) / Oxlint** 质量门禁、本地消融精简与双轴评审工作流，以及按需披露的模块化 **Agent Skills**。

## 核心设计理念

- **渐进式披露，拒绝上下文膨胀**：遵循 `agentskills.io` 规范与 `writing-for-agents` 信息层级——`description` 作为精准触发指针，大块领域知识全部按分支放入 `references/` 按需读取。
- **确定性护栏优于长篇说教**：将极简工程纪律（[`rules/`](./rules/)）与工具链硬门禁（`vp check`、`@buildkitgg/oxlint-plugin-anti-slop`、`knip` 与写后消融实验）结合，真正按住 AI 过度设计。
- **单一真相源，多端开箱即用**：仓库根目录直接提供 `.antigravity-plugin/`、`.claude-plugin/`、`.codex-plugin/` 与 `.cursor-plugin/` 清单，共享同一套 `skills/` 与 `rules/`。

---

## 快速安装

### 方式一：项目级同步（`agent-kit sync`）

作为开发依赖安装，并通过 `prepare` 脚本自动向当前项目同步 **Antigravity (AGY)** 与 **Cursor** 的 **Skills + Rules**：

```bash
pnpm i -D @jsonlee_12138/agent-kit
```

```json
{
  "scripts": {
    "prepare": "agent-kit sync"
  }
}
```

手动执行项目级安装、同步与卸载：

```bash
# 自动探测本机 AGY (~/.gemini/config) / Cursor (~/.cursor)，或通过 --target agy|cursor|all 指定
pnpm exec agent-kit install
pnpm exec agent-kit sync --target all
pnpm exec agent-kit uninstall
```

- **Antigravity (AGY)**：完整同步为项目插件 `.agents/plugins/agent-kit/`。
- **Cursor**：规则同步至 `.cursor/rules/agent-kit/*.mdc`，技能同步至 `.cursor/skills/<skill>/`（通过 `.manifest.json` 追踪受管技能，升级删旧技能与卸载均不会误删用户自有文件）。

### 方式二：全局插件安装（`install -g`）

```bash
# 自动探测本机客户端，或通过 --target agy|cursor|all 指定
npx @jsonlee_12138/agent-kit install -g

# 卸载全局插件
npx @jsonlee_12138/agent-kit uninstall -g
```

- **Antigravity (AGY)**：安装至 `~/.gemini/config/plugins/agent-kit/`。
- **Cursor**：以真实文件拷贝方式安装至 `~/.cursor/plugins/local/agent-kit/`。

### 方式三：仅安装 Skills（`npx skills`）

如果只需要同步 `skills/`（例如用于 Claude Code、Codex 或仅使用部分 Skill）：

```bash
# 交互式安装
npx skills add JsonLee12138/agent-kit

# 查看可用 Skills
npx skills add JsonLee12138/agent-kit --list

# 安装全部正式 Skills
npx skills add JsonLee12138/agent-kit --all

# 全局安装指定 Skills
npx skills add JsonLee12138/agent-kit --skill vite-plus vp-lint simplify-diff review-diff -g
```

### 多端插件根目录清单支持

| 工具 | 根目录清单 | 支持能力 |
| :--- | :--- | :--- |
| **Antigravity (AGY)** | [`.antigravity-plugin/plugin.json`](./.antigravity-plugin/plugin.json) | 自动加载 `skills/` + `rules/*.md` |
| **Cursor** | [`.cursor-plugin/plugin.json`](./.cursor-plugin/plugin.json) | 自动加载 `skills/` + `.cursor/rules/*.mdc` |
| **OpenAI Codex** | [`.codex-plugin/plugin.json`](./.codex-plugin/plugin.json) | 自动加载 `skills/`（规则通过项目 `AGENTS.md` 引入 `rules/*.md`） |
| **Claude Code** | [`.claude-plugin/plugin.json`](./.claude-plugin/plugin.json) | 自动加载 `skills/`（规则通过项目 `CLAUDE.md` `@import` 或 `.claude/rules/` 引入 `rules/*.md`） |

---

## 正式 Skills 目录（`skills/`）

| Skill | 核心能力 | 文档 |
| :--- | :--- | :--- |
| **skill-creator** | 融合 `writing-for-agents` 规范与自动化膨胀/断链校验的元技能 | [`skills/skill-creator`](./skills/skill-creator/SKILL.md) |
| **vite-plus** | Vite+ (`vp`) 新建、迁移与升级工作流（动态读取官方 `llms-full.txt`） | [`skills/vite-plus`](./skills/vite-plus/SKILL.md) |
| **vp-lint** | 统一 `vite.config.ts` 规范（`typeAware` + `typeCheck`）、`@buildkitgg/oxlint-plugin-anti-slop`、`knip` 与 `vp hooks` | [`skills/vp-lint`](./skills/vp-lint/SKILL.md) |
| **go-lint** | 统一 `.golangci.yml` v2（`gofumpt` + `goimports` + anti-slop + `nolintlint`）、`deadcode`、`go mod tidy -diff` 与 `lefthook` | [`skills/go-lint`](./skills/go-lint/SKILL.md) |
| **rust-best-practices** | Rust 全链路最佳实践：Workspace `Cargo.toml` 规范与 `#[expect]` 门禁、编码/API/`unsafe` 边界、构建 Profile、`target/` 与 Docker/CI 缓存、交叉编译 | [`skills/rust-best-practices`](./skills/rust-best-practices/SKILL.md) |
| **simplify-diff** | 写后消融实验（Ablation Study）：试删多余封装/单次 helper 并用测试验证 | [`skills/simplify-diff`](./skills/simplify-diff/SKILL.md) |
| **simplify-tests** | 测试集消融与反注水清理：剔除过度 mock/冗余单测，先将唯一守卫升维到边界测试再删除旧单测 | [`skills/simplify-tests`](./skills/simplify-tests/SKILL.md) |
| **review-diff** | 本地双轴隔离评审：代码规范与维护面（含 Fowler 坏味道）vs 需求与 Scope Creep | [`skills/review-diff`](./skills/review-diff/SKILL.md) |
| **write-tests** | QA 业务测试用例规范（`.test-cases/`）与边界集成测试编写/质量审计 | [`skills/write-tests`](./skills/write-tests/SKILL.md) |
| **qa-case-tdd** | 用例驱动 ATDD：已确认 `.test-cases/` 用例 → 锁红与 Holdout → 最小实现 → 独立 Mutation 核验 | [`skills/qa-case-tdd`](./skills/qa-case-tdd/SKILL.md) |
| **design-patterns** | 防过度设计门控 + 8 大领域按需参考（GoF 现代替代 / 并发 / 云原生分布式 / DDD / 前端 / AI Agent） | [`skills/design-patterns`](./skills/design-patterns/SKILL.md) |
| **unocss-shadcn** | 必配双预设 + 主题收敛至 `uno.config` + 空 Tailwind 配置锚点兼容 `shadcn` CLI | [`skills/unocss-shadcn`](./skills/unocss-shadcn/SKILL.md) |
| **actions-npm** | GitHub Actions npm Trusted Publishing（OIDC 无密钥发布） | [`skills/actions-npm`](./skills/actions-npm/SKILL.md) |

---

## 模块化规则（`rules/`）

三套高内聚规则源（`rules/*.md` 面向 AGY，通过 `pnpm run sync:rules` 自动同步生成 Cursor 所需的 `.cursor/rules/*.mdc`）：

| 规则 | 触发模式 | 约束重点 | 源文件 |
| :--- | :--- | :--- | :--- |
| **karpathy-guidelines** | `always_on` | 写前思考暴露假设、简洁优先、外科手术式改动与目标驱动验证 | [`rules/karpathy-guidelines.md`](./rules/karpathy-guidelines.md) |
| **antfu-conventions** | `always_on` | 单一职责与类型拆分、显式导入/返回值、只写 Why 注释及零容忍 CI 门禁 | [`rules/antfu-conventions.md`](./rules/antfu-conventions.md) |
| **skill-os** | `model_decision` | 基于上游文档生成 Agent Skills 与 SHA 增量同步规范（改编自 `antfu/skills/AGENTS.md`） | [`rules/skill-os.md`](./rules/skill-os.md) |

---

## 外部精选推荐清单（手动按需安装）

参见 [`recommended/README.md`](./recommended/README.md)，收录但不自动同步 `mattpocock/skills`、`antfu/skills`、`cursor/plugins` 等高口碑外部技能，避免与内置能力重复或膨胀上下文。

---

## 已废弃清单（`deprecated/`）

以下旧版 Skill 已移出 `skills/`，且不会进入 npm 发包及 `skills` CLI 扫描列表：

| 已废弃 Skill | 迁移 / 替代说明 | 归档位置 |
| :--- | :--- | :--- |
| `eslint-config` | 由 [`vp-lint`](./skills/vp-lint/SKILL.md) 接替 | [`deprecated/eslint-config`](./deprecated/eslint-config) |
| `rust-lint` | 已整合至 [`rust-best-practices`](./skills/rust-best-practices/SKILL.md) | [`deprecated/rust-lint`](./deprecated/rust-lint) |
| `vite-tanstack` | 已转向 TanStack Start 与 [`vite-plus`](./skills/vite-plus/SKILL.md) | [`deprecated/vite-tanstack`](./deprecated/vite-tanstack) |
| `components` | 已归档（避免过早分层抽象） | [`deprecated/components`](./deprecated/components) |
| `makefile` | 已归档 | [`deprecated/makefile`](./deprecated/makefile) |
| `solo-ops` | 已归档（由原生 worktree / `orca` 替代） | [`deprecated/solo-ops`](./deprecated/solo-ops) |
| `brainstorming` | 已归档（建议使用内置 `/grill-me` 或 [`recommended/`](./recommended/README.md)） | [`deprecated/brainstorming`](./deprecated/brainstorming) |
| `claude-design` | 已归档 | [`deprecated/claude-design`](./deprecated/claude-design) |

---

## 仓库维护校验

修改本仓库任意 Skill 需遵循根目录 [`AGENTS.md`](./AGENTS.md) 规范，并运行本地校验：

```bash
pnpm run validate
# 或：python3 skills/skill-creator/scripts/quick_validate.py --all skills
```

## License

[MIT](./LICENSE) © JsonLee12138
