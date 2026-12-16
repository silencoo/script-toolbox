# Linux Server Toolkit

面向 Debian 10+ 与 Ubuntu 20.04+ 的 all-in-one 服务器初始化和运维工具。单一脚本提供交互式菜单、Profile 自动执行、执行计划、Dry Run、配置备份与有限回滚能力。

## 功能范围

- 基础初始化、APT 换源、常用工具，以及按需启用的 Swap/sysctl 优化
- 用户、SSH、UFW、Fail2ban、安全更新和安全审计
- Docker Engine、Compose、应用管理、反向代理和容器安全
- Node.js、Python、PHP、Java、Go 和 .NET 运行时
- 磁盘、云盘、备份恢复、监控、诊断和服务器测试
- `minimal`、`docker-host`、`dev-box`、`secure-server` 内置 Profile
- 仅位于“高级 / 高风险”菜单、且需要输入确认的 DD 重装和痕迹清理

## 运行时版本与升级

- Python 默认使用 pyenv 的 3.15 分支，Java 默认使用 Temurin 25 LTS。Node.js 保留 NVM 的 LTS 选择，新装 NVM 固定为 v0.42.0。
- Go 默认从官方元数据选择稳定版，也可选择 1.27、1.26 分支或指定补丁版本。下载校验失败时停止安装，保留原版本。
- .NET 默认选择 10.0 LTS，选择 `latest` 时使用 11.0 STS。Ubuntu 使用发行版软件源，Debian 使用 Microsoft 的软件源。PHP 默认使用已配置的 APT 源提供的系统版本。
- 运行时安装前保留原有版本。实际可用版本取决于系统架构、软件源和 pyenv 的版本定义。
- Neovim 固定为 v0.13.0，为 x86_64 和 ARM64 分别校验 SHA-256。

## 使用方法

脚本会修改系统配置，建议先在可恢复的测试服务器上验证，并备份重要数据。

```bash
chmod +x server-toolkit.sh
sudo ./server-toolkit.sh
```

### 菜单语言与终端编码

全脚本的交互菜单、提示、确认、状态消息、Profile 计划和只读报告默认使用纯 ASCII
英文，以兼容未配置 UTF-8 locale、串口控制台和部分精简 SSH 终端。无需安装额外
locale 或 `gettext`。

需要中文菜单时可显式指定：

```bash
sudo env TOOLKIT_LANG=zh ./server-toolkit.sh
```

也可以让脚本根据 `locale charmap` 选择语言；UTF-8 环境使用中文，其他环境回退英文：

```bash
sudo env TOOLKIT_LANG=auto ./server-toolkit.sh
```

`TOOLKIT_LANG=en` 可显式固定英文。支持值为 `en`、`zh` 和 `auto`，无效值会在执行
任何系统变更前被拒绝。

### 统一菜单导航

工具箱自有菜单（包括嵌套子菜单、批量选择和测评报告查看）统一使用：

- `b` / `B`：返回上一级菜单，不退出工具箱。
- `0`：退出整个工具箱；不再作为“返回”或“取消”的别名。

主菜单没有上一级，只提供 `0` 退出。Enter 仅用于确认/继续提示，测评结果提示中的
空 Enter 不会返回或清屏。外部测评程序自己的菜单及 `less` 等查看器仍使用其上游
定义的按键，不由工具箱改写。

### SSH 终端兼容

启动时保留系统能够识别的 `TERM`。若精简服务器缺少 `xterm-kitty` 等终端描述，
脚本会依次尝试已安装的 `xterm-256color`、`xterm`、`vt100`；均不可用时使用
`dumb` 纯文本模式。清屏命令缺失或失败不会再使菜单退出，重定向输出时不清屏
也不输出界面颜色；设置 `NO_COLOR=1` 可禁用颜色。

启动时的终端回退只影响工具箱及其子进程，不安装软件或修改用户的 Shell 配置。
执行基础工具安装（含标准初始化和四个内置 Profile）或单独的终端环境安装时，
会通过统一 APT 流程安装 `ncurses-base`、`ncurses-bin`、`ncurses-term` 和
`kitty-terminfo`，已安装的软件包自动跳过。这套系统级终端数据库覆盖 Kitty、
xterm、screen、tmux、rxvt，以及发行版提供的 Alacritty、foot、WezTerm、iTerm2
等终端类型；具体条目随发行版的 ncurses 版本而异，不需要安装图形终端程序。

Ghostty 的 `xterm-ghostty` 和 `ghostty` 会额外检查系统数据库。若发行版缺少任一
条目，脚本会用 `tic -x` 编译内置的 Ghostty 1.3.1 独立终端描述，并将缺失条目
写入 `/usr/share/terminfo`，供所有用户和 `sudo` 使用。已有系统条目保留；仅存在于
某个用户 `~/.terminfo` 的条目不会被误判为系统级支持。该回退不需要额外下载，
单文件脚本同样可用，写入沿用工具箱的原子安装、备份和动作回滚流程。
`DRY_RUN=1` 只显示计划，不编译或写入终端描述。

安装后重新连接 SSH，让 zsh 等程序重新加载终端能力；已有会话可能仍缓存缺失的
能力，表现为光标移动异常或文字重复。可以验证：

```bash
infocmp -x xterm-ghostty >/dev/null
infocmp -x xterm-kitty >/dev/null
infocmp -x tmux-256color >/dev/null
```

仅手动安装发行版的终端数据库时可运行（旧发行版还需要 Ghostty 的内置回退）：

```bash
sudo apt-get update
sudo apt-get install -y ncurses-base ncurses-bin ncurses-term kitty-terminfo
```

## 怎么选

| 你的用途 | 建议入口 | 说明 |
| --- | --- | --- |
| 第一次初始化普通 VPS | `minimal` | 基础工具、SSH、UFW、Fail2ban 和自动安全更新 |
| 部署 Docker 应用 | `docker-host` | 在服务器基线上增加 Docker、反向代理、备份、监控和容器安全 |
| 把 VPS 当远程开发机 | `dev-box` | 在服务器安全基线上增加语言运行时、终端和网络工具 |
| 强化公网服务器 | `secure-server` | 增加安全审计、SSH 审计、端口检查和维护窗口 |
| 还不确定需要什么 | 直接运行脚本 | 从“快速开始”查看计划，再按用途选择 |

四个内置 Profile 共用基础安全模块：基础工具、SSH、UFW、Fail2ban 和自动安全更新；各 Profile 只在这套基线上增加用途相关模块。

例如，先查看计划，再执行相同 Profile：

```bash
PLAN_ONLY=1 INIT_PROFILE=minimal ./server-toolkit.sh
sudo env INIT_PROFILE=minimal ./server-toolkit.sh
```

### Fail2ban 日志与配置保护

- journald 运行时，SSH jail 显式使用 `backend = systemd`，并安装/检查 `python3-systemd`；不要求存在 `/var/log/auth.log`。
- 否则仅在 `/var/log/auth.log` 或 `/var/log/secure` 可读取时使用文件后端；没有日志来源就报错退出。
- 保留现有 jail 端口、封禁策略和 action；没有自定义端口时从 `sshd -T` 获取全部端口，检测失败不回退到 22。新配置的封禁策略继承发行版/管理员配置，不再硬编码覆盖。
- 重写 `jail.d/sshd.local` 时保留配置值，但会规范化格式并移除该文件中的注释；原文件由现有备份机制保存。
- 在临时配置副本中执行 `fail2ban-client -t`，通过后才写入并重启 **Fail2ban**，不会重启 SSH。随后检查 `status sshd`；失败时输出诊断并回滚本次文件变更，原服务运行时尝试恢复。
- 这只验证配置与 jail 启动，不替代实际封禁测试。已有故障 VPS 需要在该 VPS 上运行更新后的 Fail2ban 模块才能修复。

## 安全预览

以 Dry Run 查看默认流程，不执行系统变更：

```bash
sudo env NON_INTERACTIVE=1 DRY_RUN=1 ./server-toolkit.sh
```

仅查看内置 Profile 的执行计划：

```bash
PLAN_ONLY=1 INIT_PROFILE=docker-host ./server-toolkit.sh
```

## 服务器测评

入口：主菜单 `7 诊断与测试` → `6 服务器测评脚本`。五种测评入口都会自动
记录 stdout/stderr：

- 运行前显示报告路径，输出实时写入独立的 `.log` 原始记录，不依赖上游脚本保存结果。
- 结束后生成去除 ANSI 颜色、清屏序列和回车控制符的 `.txt` 报告，并记录起止时间和退出码。
- 每次运行使用新的时间戳文件名，不覆盖历史报告。失败时也保留部分输出；中断时已写入的
  `.log` 不会被临时文件清理删除，仍可从历史报告入口查看。
- 结果停留在屏幕上：输入 `v` 查看报告（有 `less` 时可滚动，按 `q` 退出查看器），
  输入 `b` 才返回测评菜单；单独按 Enter 不会清屏。菜单 `6` 可重新打开历史报告。

默认目录为 `/var/log/linux-server-toolkit/benchmarks`，新目录权限为 `700`，报告文件
权限为 `600`。报告可能包含公网 IP 和机器信息，请在分享前检查内容；工具箱不会上传
这些本地记录。可指定其他私有目录（现有目录必须由执行用户拥有且不开放组/其他用户权限）：

```bash
sudo env BENCHMARK_REPORT_DIR=/root/benchmark-results ./server-toolkit.sh
```

无法准备可写的私有报告目录时，不会启动耗时测评。交互终端使用 util-linux
[`script`](https://man7.org/linux/man-pages/man1/script.1.html) 的输出记录模式，保留
TTY 交互并及时刷新日志；不启用输入记录。重定向输出或该工具不可用时回退到 `tee`，
后者保留 stdin，但 stdout 不再是 TTY（交互模式会提示该限制）。Dry Run 不创建报告。
本地记录不是断线续跑：长时间测评建议在 `tmux` / `screen` 会话中运行。

### Fusion Monster Go (goecs)

入口：主菜单 `7 诊断与测试` → `6 服务器测评脚本` → `5 Fusion Monster Go (goecs)`。

融合怪使用 Go 版，项目地址：

```text
https://github.com/oneclickvirt/ecs
```

已安装 `goecs` 时直接打开其菜单；否则通过现有远程脚本下载、SHA256 记录和
确认流程运行官方 `goecs.sh install`，检查命令可用后再启动。此入口只安装
二进制，不调用上游 `env` 环境安装步骤。Go 版界面语言跟随工具箱设置，
Dry Run 不下载、不安装，也不启动测试。

此入口固定传入 `-upload=false`，默认不上传融合怪报告。需要分享时可自行运行
`goecs -upload=true`。网络测速、IP 查询等项目仍会连接相应外部服务。

## APT 第三方源恢复

Debian/Ubuntu 的 `apt update` 会读取系统里所有已配置的 source；因此即使正在安装
Zsh，一个早先添加、现已失效的第三方仓库也会让终端模块失败。脚本会识别 Ookla
Packagecloud 独立 source 返回的 `402 Payment Required`、`no longer signed` 或缺少
Release 文件错误。在交互模式下，它会询问是否先备份并将该 source 重命名为
`.disabled-by-init-*.save`，确认后重试 `apt update`；不会卸载已经安装的
`speedtest`，后续 APT 命令也不会再为隔离文件输出无效后缀提示。

非交互模式默认不修改第三方 source。确认允许脚本仅隔离这一已知的独立 Ookla
source 时，可显式设置：

```bash
sudo env NON_INTERACTIVE=1 APT_SOURCE_RECOVERY=auto-known \
  INIT_PROFILE=dev-box ./server-toolkit.sh
```

设置 `APT_SOURCE_RECOVERY=never` 可完全关闭该恢复逻辑。混合了多个仓库的自定义
source 文件不会被自动隔离，脚本只报告人工检查命令。

终端模块会先安装 Git、Zsh、Tmux 等核心包，再按当前 APT 仓库的候选版本安装增强
工具。Bookworm 未提供 `git-delta`，或系统未启用 `non-free` 而无法提供 `unrar` /
`p7zip-rar` 时，脚本会跳过它们并尝试 `unrar-free`、`unar` 等可用替代，不会让一个
可选包取消整批核心安装。

用户级终端配置默认使用 `sudo` 的调用用户，并在结束前回读系统账户数据库，确认
登录 Shell 已切换到 `/etc/shells` 中登记的 Zsh。若直接以 root 运行但实际要配置
其他 SSH 用户，请明确传入目标账户：

```bash
sudo env TARGET_USER=alice ./server-toolkit.sh
```

重新 SSH 后可用 `getent passwd "$USER" | cut -d: -f7` 检查账户的默认登录 Shell；
已有的 tmux/screen 会话不会因账户设置变化而自动从 Bash 变成 Zsh，需要结束旧会话。
Oh My Zsh、Starship、Zoxide、uv、Eza、Bat、Neovim 和 Yazi 属于可选增强项；生成的
`.zshrc` 会先检测对应文件或命令，未安装的增强项不会在每次登录时产生报错。
检测到 Neovim 时，`vi` 和 `vim` 都会通过别名启动 `nvim`，避免 `vi` 仍落到
Debian 的 Vim Tiny 兼容模式。未安装 Neovim 时保留系统编辑器；直接使用
`/usr/bin/vi` 仍会调用系统版本。
安装过程也会分别验证 Oh My Zsh 的 `oh-my-zsh.sh` 以及 Starship/uv 的实际可执行
路径；仅有 `.oh-my-zsh` 目录不再被视为安装成功，避免插件目录造成假阳性。
Starship、uv、Zoxide 和 Oh My Zsh 的官方安装器按其要求使用 POSIX `sh` 执行；
其他明确需要 Bash 的远程脚本仍使用 Bash，避免解释器不匹配导致假安装。

“开发环境” → `2 Terminal environment` 会安装 Yazi 终端文件管理器及配套的 `ya`。
已有可运行且版本一致的 `yazi`/`ya` 会保留；否则从
[官方发布](https://github.com/sxyazi/yazi/releases/tag/v26.9.1) 下载固定版本 `26.9.1`
的 x86_64 或 ARM64 musl 二进制，校验固定 SHA256，并在暂存目录验证两者的版本后，
原子写入目标用户的 `~/.local/bin`。下载沿用工具箱的外部资源访问策略；不支持的
架构、拒绝下载或安装失败只会跳过 Yazi，不会中止其余终端配置。
预览增强包 `ffmpeg`、`poppler-utils`、`imagemagick`、`resvg` 和 `7zip` 按 APT
候选版本安装，已有的 `p7zip-full` 继续作为旧发行版的解压支持。
重新 SSH 后运行 `yazi` 启动文件管理器，或用 `y` 在退出时切换到所选目录。

终端模块还会配置持久化 Zsh 命令历史：内存保留最多 100,000 条，文件保留最多
50,000 条，并在 SSH 会话之间共享。按 `Ctrl-R` 搜索历史；有 `fzf` 时使用模糊
搜索，按 Enter 选中后填入命令行，再按 Enter 执行。旧版 Debian/Ubuntu 的独立
按键脚本也会自动检测，未安装 `fzf` 时使用 Zsh 原生搜索。已安装 Zsh autosuggestions 时，
输入 `claude` 等前缀也能显示历史建议，按右方向键接受。

首次设置会创建仅目标用户可读写的
`~/.config/linux-server-toolkit/command-history`，预置
`claude --dangerously-skip-permissions`、`claude --continue`、`claude --resume`
以及 Tmux、Docker 日志等常用命令。这个文件每行放一条命令，空行和 `#` 注释忽略；
可直接编辑以添加或删除预置项，再运行 `source ~/.zshrc` 导入。导入只添加历史
条目，不会执行命令；重复加载不会重复添加同一条目。重新运行终端安装会保留此
文件的自定义内容。已有历史文件和自定义 `HISTFILE` 路径也会保留；设置
`TOOLKIT_HISTORY_SEEDS` 可指定其他预置文件。

## Network acceleration: BBR, Skyline Speeder, and XanMod

Open **System and maintenance → 8 Network acceleration**, or
**System Toolbox → 6**. Skyline is optional and is never part of default
initialization. The toolkit now lives in `server-toolkit/`, not the old
`linux-server-toolkit/` directory.

- **BBR** enables the implementation provided by your running kernel; this does
  not install BBR3 or upgrade the kernel.
- **Skyline Speeder** is an alternative sender-side eBPF TCP congestion controller
  for non-congestive packet loss. It is not an additive BBR setting or a guaranteed
  speed improvement. It affects new TCP connections host-wide, and its default
  redundancy consumes additional bandwidth. It does not accelerate UDP/QUIC.
- Requires **Linux 6.12+**, readable `/sys/kernel/btf/vmlinux`, and the upstream
  platform/cgroup/verifier checks. This toolkit remains Debian/Ubuntu-focused.
  Unsupported kernels are rejected, not automatically replaced.

The menu provides upstream compatibility checking, install/upgrade + activation,
read-only status, removal restoring the previous CC/qdisc, and removal to BBR + fq.
The remote check can install missing download prerequisites; it is not a strictly
read-only local diagnostic. Installation uses the pinned x86_64/glibc release on
glibc 2.39+; other platforms build the pinned source and may add a build toolchain.
Keep out-of-band console access when changing networking.

### Trust and lifecycle

Integration reviewed against upstream commit
`1f2e700aaa8f6c4e00d27a5c708f4945c81db5e5`. Both the bootstrap SHA256 and its
source archive SHA256 are pinned in `skyline_bootstrap`. The binary path selects
**v0.5.2**, whose x86_64/glibc archive is also SHA256-pinned. The toolkit verifies
that archive before executing the bootstrap and passes it as a local artifact,
with its trusted checksum. Missing or mismatched downloads stop installation;
inherited `SKYLINE_ARTIFACT_URL` overrides are ignored. The release manifest names
build commit `f369b3cb82c55742c90ca561f731874cace08de0`.

Platforms that cannot run that binary use `--source` against the pinned source
archive. Neither path selects the latest release. Build tools, package-manager
dependencies, and source-build dependencies still follow upstream's verification
rules, outside the toolkit checksum policy. Review the source ref, bootstrap and
source hashes, release version, and artifact hash together when updating this
integration. Existing external-source and dangerous-action approvals
remain required; unattended execution is not implicitly permitted. `DRY_RUN=1`
does not download or execute the bootstrap.

Upstream keeps the installer in `/usr/local/src/skyline-speeder`, configuration in
`/etc/skyline-speeder/speeder.toml`, and logs in
`/var/log/skyline-speeder-install.log`. Use `ssctl status` to inspect operation.
The removal menu directly runs the retained local installer when available,
without downloading a bootstrap or requiring remote-execution approval. That
local tree must remain trusted. If it is absent, removal falls back to the pinned
bootstrap and requires network access and the usual remote approvals. A failing
local uninstall reports its error without switching to remote execution.
Uninstall drains flows, removes services and installer-added packages, and
retains configuration. Restoration of CC/qdisc is
**for the current boot**; existing sysctl files control subsequent boots.
For offline removal, run the retained installer directly:

```sh
sudo /usr/local/src/skyline-speeder/install.sh --uninstall --restore-pre-install
```

While Skyline is active or its service is installed, explicit BBR enabling is
blocked. System optimization and sysctl presets continue, omitting
`net.core.default_qdisc` and `net.ipv4.tcp_congestion_control` with a warning.
They load only their own configuration file, so old BBR settings in other files
are not reapplied. Custom initialization can therefore continue to later selected
modules. Existing sysctl files still determine boot-time settings before Skyline's
services start; remove Skyline through its menu before switching back to BBR.

上游项目与操作说明：[Skyline Speeder](https://github.com/CYBERVERSE-Research/skyline-speeder)、
[usage guide](https://github.com/CYBERVERSE-Research/skyline-speeder/blob/1f2e700aaa8f6c4e00d27a5c708f4945c81db5e5/docs/usage.md)。
菜单支持中英文；Skyline 是独立拥塞控制方案，不是 BBR3。XanMod 内核安装为单独的显式选项，不自动重启。

### Optional XanMod LTS kernel (BBRv3)

In **Network acceleration → 7**, explicitly install the official XanMod LTS
kernel. This is separate from Skyline and from enabling the current kernel's BBR.
Option **8** checks the running kernel and congestion control after reboot.

The integration deliberately selects `linux-xanmod-lts-x64v1`: **x64v1 describes
baseline amd64 CPU instructions, not BBRv1**. Current official XanMod builds include
BBRv3. See [XanMod's official features and APT instructions](https://xanmod.org/).

Safety boundaries:

- Only amd64 Debian/Ubuntu and explicitly recognized upstream suite names are
  accepted. No fallback to a different distribution's repository. Containers,
  chroots, and hosts without local GRUB plus the current kernel/initramfs are
  rejected. Provider-managed boot arrangements need manual installation.
- UEFI systems require `mokutil --sb-state` to report `SecureBoot disabled`.
  The toolkit does not disable Secure Boot, sign kernels, or enroll keys.
- The official ASCII-armored signing key is SHA256-pinned (reviewed 2026-10-16),
  scoped with APT `signed-by`, and downloaded over HTTPS. Key rotation requires
  review and updating the pin. Repository preferences disallow unrelated XanMod
  packages; unresolved dependencies fail instead of relaxing that restriction.
- Operator-managed or modified XanMod APT sources are not overwritten. An exact
  toolkit source for the current suite is recognized and permits retries. The
  toolkit installs its source, preferences and key as `toolkit-xanmod.list`, `toolkit-xanmod`, and
  `toolkit-xanmod.asc` under the corresponding `/etc/apt/` directories.
- The running kernel package is marked manually installed to protect it from
  autoremove. APT simulation and installation both forbid package removals.
  Before installing the kernel, the toolkit writes
  `/etc/default/grub.d/99-toolkit-xanmod.cfg`, regenerates GRUB, and verifies a
  stable entry for the running kernel as the persistent default. It verifies
  that default again after installation. Unknown GRUB layouts and pending
  one-time boot entries stop installation. This default guard remains even if
  installation fails: configuration rollback cannot remove it while leaving a
  partially installed kernel behind.
- **No automatic reboot, no automatic BBR switch, no Skyline configuration
  changes.** DKMS/storage/network drivers and available boot disk space still
  need operator review. Compatibility checks cannot guarantee a bootable server;
  retain provider console/rescue access before proceeding.

After installation, an ordinary reboot continues to use the retained kernel,
including a reboot initiated by unattended-upgrades. During a supervised
maintenance window, select XanMod from **GRUB → Advanced options**, then run
option 8. Selecting it manually does not replace the persistent default.
After testing, explicitly change `GRUB_DEFAULT` in
`/etc/default/grub.d/99-toolkit-xanmod.cfg` to the desired entry and run
`sudo update-grub`. Until then, later boots continue using the retained kernel,
even after further kernel updates. Use **Enable kernel BBR** to select BBR;
remove Skyline first if installed.
The status check reports whether a XanMod-named kernel is running and BBR is
selected; the `bbr` sysctl name alone cannot attest the algorithm version of a
custom or old kernel.

For recovery, choose the retained old kernel in **GRUB → Advanced options** via
the provider console. Kernel installation is not undone by configuration rollback.
Future XanMod upgrades use normal APT. A failed menu action offers file rollback
interactively and rolls back by default noninteractively. If repository files are
retained, an unchanged toolkit source can be reused on retry. Modified or broken
sources and partially configured packages may still need manual APT repair.
The persistent GRUB default guard is intentionally excluded from file rollback;
kernel packages are not automatically removed.

## 时区、Swap 与 sysctl

默认不会修改服务器现有时区。需要统一时区时，传入有效的 IANA 时区名：

```bash
sudo env SYSTEM_TIMEZONE=Etc/UTC INIT_PROFILE=minimal ./server-toolkit.sh
```

PHP 配置和新生成的 CloudDrive2 Compose 配置会使用同一个时区；未设置
`SYSTEM_TIMEZONE` 时使用服务器当前时区。

标准快速初始化和四个内置 Profile 都不会自动创建 Swap，也不会应用宽泛的
sysctl 调优。需要时，在“系统与维护”或“自定义初始化”中明确选择相应模块。
“系统与维护”中的保守、标准和激进三档 sysctl 性能预设通常配置 `fq + BBR`；
实际应用前会检查当前内核是否提供 BBR，应用后会验证两项配置均已生效。
已安装 Skyline 时，系统优化和性能预设会保留其拥塞控制/队列设置，仅应用其他参数；
只加载本次写入的配置文件，不重新加载其他文件里的旧 BBR 设置。
非交互执行显式选择的 Swap 模块时，可用 `SWAP_SIZE_MB=2048` 指定大小；未指定
则使用脚本根据内存计算的建议值。

## 出口 IP 与双栈诊断

“诊断与测试”中的“出口 IP / 双栈诊断”会分别显示 IPv4 和 IPv6 的本地全局地址、
默认路由、实际选路、公网出口地址与状态，并检查 DNS A/AAAA 记录和当前解析器。
当 DNS 返回 AAAA、但机器的 IPv6 默认路由或公网出口损坏时，诊断会给出明确警告。
该功能只读，不会自动删除路由、禁用 IPv6 或修改 DNS。

无需进入菜单，也不要求 root：

```bash
./server-toolkit.sh --network
```

默认使用 `www.cloudflare.com` 检查双栈 DNS；可以替换为实际出问题的域名：

```bash
NETWORK_DIAGNOSTIC_HOST=example.com ./server-toolkit.sh --network
```

## 一键完整机器概览

“诊断与测试”中的“一键完整机器概览”把原本分散的信息集中到一次只读输出中：

- 操作系统、Kernel、架构、虚拟化、运行时间、本地时间、UTC 和 NTP 状态；
- CPU 型号/核心/负载、RAM、Swap、根文件系统和块设备；
- SSH 有效端口、公钥/密码认证状态、root 登录策略和 UFW 状态；
- IPv4/IPv6 本地地址、默认路由、公网出口、DNS A/AAAA；
- 当前拥塞控制、可用算法、qdisc、TCP Fast Open、MTU probing 和脚本优化配置；
- SSH、Fail2ban、Docker、自动更新、Nginx、Caddy 等服务状态；
- Node.js、Python、PHP、Java、Go、.NET、Rust 和 Docker 等当前 PATH 中的版本。

无需进入菜单，也不要求 root；部分 SSH 或服务详情在普通用户权限不足时显示 `N/A`：

```bash
./server-toolkit.sh --overview
```

概览不会显示 `authorized_keys` 内容、密码或其他凭据，也不会修改系统配置。

## 非交互执行

外部下载、远程脚本和危险操作分别使用独立开关。只有明确了解相应风险时才启用：

```bash
sudo env \
  NON_INTERACTIVE=1 \
  INIT_PROFILE=minimal \
  ALLOW_EXTERNAL=1 \
  ALLOW_REMOTE_EXEC=1 \
  ALLOW_DANGEROUS=1 \
  ALLOW_UNVERIFIED_REMOTE=1 \
  ./server-toolkit.sh
```

SSH 模块在交互模式下可选择将公钥配置给 `root`、已有普通用户，或跳过
`authorized_keys`。非交互模式默认保持使用 `root`；可通过
`SSH_KEY_TARGET=root|none|用户名` 显式指定。若目标账户尚无公钥，可同时通过
`SSH_PUBLIC_KEY` 提供要追加的公钥：

```bash
sudo env \
  NON_INTERACTIVE=1 \
  SSH_KEY_TARGET=deploy \
  SSH_PUBLIC_KEY="ssh-ed25519 AAAA... admin@example" \
  INIT_PROFILE=minimal \
  ./server-toolkit.sh
```

选择普通用户时，该账户必须已存在、具有可登录 Shell 和有效主目录。脚本只有在
确认其公钥与 sudo 管理权限后，才会提供禁用 root 登录或所有 SSH 密码认证的选项。

“用户管理”创建新账户时也会执行上述检查；禁用 root 前还需要确认已在另一 SSH
会话中验证新账户登录和 sudo。sudo 检查会查询实际策略是否允许 root Shell，
而非仅查看用户组。SSH 全局配置会写在 `Include` 前，并使用 `sshd -T`
核对全局、root 和所选账户的生效值；发现冲突的 `Match` 配置时返回失败。

远程脚本默认要求可信 SHA256。可通过 `REMOTE_SCRIPT_SHA256` 提供单次摘要，或使用仅 root 可写的校验文件：

```text
/root/init-remote-scripts.sha256
```

每行格式为：

```text
SHA256 URL
```

交互模式下，对于代码中明确标记为允许未固定摘要的上游安装器，来源确认和大写
`YES` 危险确认已经构成完整授权，不再额外要求环境变量。非交互模式无法完成这两次
人工确认，因此仍需同时设置 `ALLOW_EXTERNAL=1`、`ALLOW_REMOTE_EXEC=1`、
`ALLOW_DANGEROUS=1` 和 `ALLOW_UNVERIFIED_REMOTE=1`。能提供固定摘要时仍应优先使用
`REMOTE_SCRIPT_SHA256` 或 root-only 校验文件。

DD 重装和痕迹清理不能加入内置或自定义 Profile。它们只保留在
“高级 / 高风险”菜单中，并继续要求输入原有的文字确认。

## Profile

可直接应用内置 Profile：

```bash
sudo env INIT_PROFILE=secure-server ./server-toolkit.sh
```

也可以加载脚本导出的 Profile 文件：

```bash
sudo env PROFILE_FILE=/root/init-profile-secure-server.env ./server-toolkit.sh
```

`NON_INTERACTIVE=1` 下，显式选择的 Profile 会直接执行无需额外选择的模块，
模块失败时停止；`minimal` 可完整执行。运行时选择、反向代理、Compose 备份、
监控、备份恢复、安全审计菜单、脚本质量菜单和恢复演练需要交互参数，非交互模式
会在计划和执行结果中明确列为跳过，可随后从交互菜单配置。

自动安全更新按发行版生成规则：Debian 使用代号和 `Debian-Security` 标签匹配，
Ubuntu 保留 security 与 ESM 来源规则。

Compose 命名卷备份要求 `jq` 和支持 `config --format json` 的 Compose 版本。
手动与定时备份均读取解析后的实际卷名（含项目名前缀、自定义名和外部卷名），
并先检查卷是否存在；解析、归档或任一卷备份失败都会返回失败。
已安装的定时备份脚本需要从菜单重新配置一次，才能使用更新后的实现。

Compose 手动备份和定时备份使用 `700` 目录、`600` 文件，并保留私有的定时任务日志。
备份包含 `.env` 和展开后的配置，仍属于敏感数据。历史备份不会被自动扫描或修改。

## 配套工具与配方

“安全与访问 → 登录通知（Bark）”提供 Debian 12/13 的 SSH / 本地控制台登录
预警，包含独立 systemd 服务、SQLite 持久化队列、断网重试和 journal cursor
恢复。机器别名、通知时区和 Bark 凭据通过安装向导配置，凭据保存在仓库外。
安装/更新需要完整仓库；内置 Profile 不自动开启推送，卸载默认保留配置与队列。
使用方法、容量策略和验收边界见 [登录通知说明](tools/login-notify.md)。

仓库还保留少量不进入交互菜单的独立工具：Cloudflare IPv4 DDNS、vnStat
月流量阈值检查，以及临时 User-Agent 请求捕获服务。它们位于
[`tools/`](./tools/README.md)，拥有独立参数和安全边界。

QNAP、Nginx PWA 反向代理和 CloudDrive MITM 调试资料位于
[`recipes/`](./recipes/README.md)。这些文件只是需要人工审查和改写的参考配置，
不会由主脚本自动执行。

## 检查

```bash
bash -n server-toolkit.sh
for script in tools/*.sh; do bash -n "$script"; done
python3 tests/test_terminal.py
python3 tests/test_benchmarks.py
python3 tests/test_menu_navigation.py
python3 tests/test_bug_regressions.py
python3 tests/test_login_notify.py
# 需要 Flask；使用虚构凭证和本机临时端口检查日志脱敏。
python3 tests/test_capture_privacy.py
./tests/test_init_safety.sh
./tests/cloudflare-ddns-test.sh
./tests/vnstat-traffic-firewall-test.sh
```

脚本菜单中的“脚本与运维”还提供静态自检、ShellCheck、安全测试、外部资源信任清单和系统变更报告。
新增回归测试使用临时文件和模拟系统命令；安装 `jq`、OpenSSH 服务端和客户端后，
可运行全部卷备份与真实 `sshd -T` 检查。
