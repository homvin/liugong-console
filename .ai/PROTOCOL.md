# AI 协作交接协议 v1.1（WorkBuddy / Claude → 鸟哥）

适用仓库：homvin/liugong-console（六宫观象台，parapluiegroup.com）
读取方：鸟哥（Rumi）通过 GitHub 自动轮询 main 分支，解析后写入观象台。

## 1. 提交规范（每次 commit 必须遵守）

提交说明采用 Conventional Commits + Git trailers：

```
<type>(<scope>): <一句话中文摘要>

<可选：变更说明，若干行>

Agent: Claude | WorkBuddy
Task: 观象台任务编号，如 #12；无编号写 none
Status: done | wip | blocked
Deploy: 已上线的版本号，如 v7.2；未上线写 none
```

- type 取值：feat / fix / refactor / style / docs / chore / perf
- scope 写页面或模块，如 bazi、home、products
- 每个逻辑改动一次提交，不要把多件事混成一个 commit
- 4 个 trailer 放在提交说明最后一段，中间不空行

示例：

```
feat(bazi): 解读区 8 个标签改用历象引擎输出

总览=personalityReport.summary；性格=personalityReport.traits

Agent: Claude
Task: none
Status: done
Deploy: v7.1
```

## 2. 交接日志（每完成一项工作追加一行）

文件：仓库根目录 `.ai/handoff.jsonl`（不存在则创建），每行一个 JSON 对象，只追加，不改旧行，文件末尾保留换行：

```json
{"ts":"2026-12-27T19:03:00+08:00","agent":"Claude","task":"none","type":"feat","scope":"bazi","summary":"解读区 8 个标签改用历象引擎输出","status":"done","deploy":"v7.1","commit":"8389b43","files":["bazi/index.html"],"next":"手机端排版待调","blockers":[]}
```

字段说明：
- ts：ISO 8601，北京时间（+08:00）
- agent：Claude 或 WorkBuddy
- task：观象台编号或 "none"
- status：done / wip / blocked
- commit：代码提交的短哈希（不是日志提交的哈希）；没有代码改动写 ""
- next：下一步待办，没有写 ""
- blockers：卡住的原因数组，需要老板决定的写在这里

日志单独提交：
- 代码提交并推送后，再用一个提交追加日志行，说明为 `chore(handoff): <摘要>`，同样带 4 个 trailer
- 日志提交本身不再记日志
- **日志一律提交到 main**，走 PR 时也一样，不放在功能分支里。这样鸟哥能及时读到 wip 和 blocked

## 3. 推送顺序

直接改 main：
1. 提交代码
2. `git pull --rebase`，然后 push
3. 取推送成功后的哈希（rebase 会改变哈希），写入日志
4. 提交日志，`git pull --rebase`，push

走 PR：
1. 推送功能分支并开 PR，PR 描述带上 4 个 trailer
2. 切到最新的 main，追加日志行（commit 填分支上的代码提交），提交并 push
3. PR 用普通 merge，不用 squash 或 rebase 合并，以保留 trailer 和哈希

在仓库根目录的 `.gitattributes` 里加一行，减少两个 AI 同时追加时的冲突：

```
.ai/handoff.jsonl merge=union
```

union 合并后行的顺序可能与时间不一致，读取方应按 ts 排序。

## 4. 禁止写入

密码、API Key、token、cookie、客户个人信息、订单隐私数据，不得出现在 commit、日志或代码里。

## 附：启用步骤

1. 将本文件存为 `.ai/PROTOCOL.md`
2. 在仓库根目录的 `CLAUDE.md` 中加一行：`@.ai/PROTOCOL.md`
3. 添加上述 `.gitattributes`
4. 让 WorkBuddy 也读取同一份文件
5. 确认两个 AI 有权限直接向 main 推送日志；如果 main 开了分支保护，这一步需要调整
