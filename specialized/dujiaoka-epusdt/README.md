# Dujiaoka + EPUSDT Deployment

一键部署 [独角数卡 (Dujiaoka)](https://github.com/assimon/dujiaoka) 与 [EPUSDT](https://github.com/assimon/epusdt) 的自动化脚本。适用于 Ubuntu / Debian VPS，配合 Nginx 反向代理与 Cloudflare（或其他 CDN）使用。

## 功能

- 单份 `docker-compose.yml` 部署商店、EPUSDT、MariaDB、Redis。四个镜像按清单摘要固定，更新时需确认架构支持并在测试环境验证。
- 自动生成管理员密码、MySQL 密码、API Token、后台随机路径
- Nginx 站点配置（主站 + `usdt.` 子域）
- 凭据写入 `credentials.txt`（权限 600），避免散落在终端历史里

## 环境要求

| 项目 | 说明 |
|------|------|
| 系统 | Ubuntu / Debian，需支持 Docker Compose v2 或更新版 |
| 权限 | 可使用 `sudo` 和 Docker 的普通用户 |
| 域名 | 主域名 + `usdt.` 子域名解析到服务器 IP |
| 端口 | 80 对外开放（HTTPS 建议由 Cloudflare 代理） |

## 快速开始

### 1. 进入工具目录

```bash
cd specialized/dujiaoka-epusdt
```

### 2. 配置 DNS

在域名服务商（如 Cloudflare）添加记录：

| 类型 | 名称 | 内容 |
|------|------|------|
| A | `@` | 服务器 IP |
| A | `www` | 服务器 IP |
| A | `usdt` | 服务器 IP |

### 3. 执行安装

建议在独立的部署目录中运行。输入主域名和 Telegram 管理员数字 ID，随后按提示输入 Bot Token，终端不会显示输入内容。

```bash
chmod +x install.sh
./install.sh example.com 123456789
```

自动化部署可使用权限为 `600` 的私有文件，也可以通过标准输入提供 Token。旧版的三个位置参数仍可使用，但会在命令历史和进程参数中留下 Token，请迁移到以下方式。

```bash
./install.sh example.com 123456789 --token-file "$HOME/.secrets/telegram-bot"
```

安装前检查 Docker 访问权限及镜像可用性。若检测到现有数据、生成的配置或同名 Nginx 站点，脚本会停止。首次安装 Docker 后可能需要先为部署用户配置 Docker 访问权限。

### 4. 保存凭据

安装脚本仅打印凭据文件路径。`credentials.txt` 和 `.env` 权限为 `600`。商店和 EPUSDT 各使用独立的数据库密码。`config/` 和 `runtime/` 仅允许所有者访问，内部挂载文件供容器内用户只读。请妥善保管备份并限制部署目录权限，勿将运行数据提交到仓库。

## 目录结构

```
specialized/dujiaoka-epusdt/
├── install.sh              # 主安装脚本
├── docker-compose.yml      # Docker 服务定义
├── sql/
│   ├── dujiaoka-init.sql   # 独角数卡数据库初始化
│   └── epusdt-init.sql     # EPUSDT 数据库初始化
├── nginx/
│   └── dujiaoka.conf.template
├── scripts/
│   └── generate-admin-password.php
├── config/                 # 安装后生成（已 gitignore）
├── data/                   # 持久化数据（已 gitignore）
├── uploads/                # 商品图片等
├── storage/
├── .env                    # Docker 环境变量（已 gitignore）
└── credentials.txt         # 部署凭据（已 gitignore）
```

## 服务与端口

| 服务 | 容器内端口 | 宿主机绑定 |
|------|-----------|-----------|
| 独角数卡 | 80 | `127.0.0.1:18080` |
| EPUSDT | 8000 | `127.0.0.1:18081` |
| MariaDB | 3306 | 仅 Docker 内部 |
| Redis | 6379 | 仅 Docker 内部 |

可通过环境变量修改宿主机端口：

```bash
SHOP_PORT=8080 EPUSDT_PORT=8081 ./install.sh example.com 123456789
```

## 常用运维命令

在仓库目录下执行：

```bash
# 查看状态
docker compose ps

# 查看日志
docker compose logs -f web
docker compose logs -f epusdt

# 重启所有服务
docker compose restart

# 停止
docker compose down

# 启动（已安装后）
docker compose up -d
```

## 重装与恢复

安装中断后先检查 `docker compose ps` 和服务日志。确认原配置完整后使用 `docker compose up -d` 恢复服务，并按需检查安装锁和 Nginx 站点。保留原数据库、密钥和配置，不要删除 `.installed` 来强制重新生成密码。

全新部署前请先备份数据库、上传内容、配置及凭据，另选空目录和未占用的端口及站点名称。脚本保留已有的 Nginx 默认站点。

## 与旧版脚本的改进

| 项目 | 旧版 | 现版 |
|------|------|------|
| 脚本命名 | `run.sh` / `dujiao.sh` / 文本文件 | `install.sh` |
| 架构 | 两套独立 compose + 双份 DB/Redis | 单 compose，共享 DB/Redis |
| 端口 | 随机 20000–60000 | 固定 localhost 端口，仅 Nginx 对外 |
| 参数校验 | 声明 3 个参数实际用 5 个 | 检查域名、端口、管理员 ID 和 Token |
| SQL 初始化 | 内嵌 800 行 + 无效 `IF/LEAVE` | 独立 `sql/` 文件 |
| 容器操作 | 硬编码 `shop_web_1` | `docker compose exec -T web` |
| 错误处理 | 无 | `set -euo pipefail` |
| 安全 | `chmod 777`、固定 APP_KEY | 随机密钥、收紧目录权限 |
| Nginx | 修改主 `nginx.conf` | `sites-available` 站点文件 |
| TokenPay | 生成配置但未部署 | 已移除未完成逻辑 |

## 支付配置提示

安装后 EPUSDT 支付通道已在数据库中预置并启用（`Epusdt[trc20]`）。你还需要：

1. 登录后台 `系统设置` 配置站点信息
2. 在 EPUSDT 管理端配置 TRON 收款钱包地址
3. 确认 `usdt.` 子域可正常访问

## 故障排查

**Docker 权限错误**

```bash
sudo usermod -aG docker $USER
# 重新登录 SSH 后再试
```

**Nginx 配置测试失败**

```bash
sudo nginx -t
sudo journalctl -u nginx -n 50
```

**数据库未就绪**

```bash
docker compose logs db
docker compose ps
```

**后台 502**

```bash
docker compose logs web
curl -I http://127.0.0.1:18080
```

## 许可证

本仓库仅包含部署脚本与 SQL 初始化数据。独角数卡、EPUSDT 及其 Docker 镜像遵循各自上游项目的许可证。
