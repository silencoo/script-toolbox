#!/usr/bin/env bash
# Dujiaoka + EPUSDT: one-click deployment for Ubuntu/Debian VPS.
set +x
set -euo pipefail
umask 077

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

SHOP_PORT="${SHOP_PORT:-18080}"
EPUSDT_PORT="${EPUSDT_PORT:-18081}"
NGINX_SITE_NAME="${NGINX_SITE_NAME:-dujiaoka-epusdt}"

usage() {
    cat <<'EOF'
Usage:
  ./install.sh <domain> <telegram_admin_id> [--token-file <path>]

Example:
  ./install.sh example.com 123456789
  Enter the bot token at the hidden prompt or supply a private file.

Before running:
  1. Point example.com, www.example.com and usdt.example.com to this server (e.g. Cloudflare DNS).
  2. Run as a user with sudo access on Ubuntu/Debian.

Environment overrides (optional):
  SHOP_PORT=18080 EPUSDT_PORT=18081 ./install.sh ...
EOF
}

log() {
    printf '[dujiaoka-epusdt] %s\n' "$*"
}

require_command() {
    if ! command -v "$1" >/dev/null 2>&1; then
        log "Missing required command: $1"
        exit 1
    fi
}

wait_for_container_health() {
    local service="$1"
    local attempts="${2:-60}"
    local i

    for ((i = 1; i <= attempts; i++)); do
        local status
        status="$(docker compose ps --format json "$service" 2>/dev/null | grep -o '"Health":"[^"]*"' | head -n1 | cut -d'"' -f4 || true)"
        if [[ "$status" == "healthy" ]]; then
            return 0
        fi
        if docker compose ps --status running --services 2>/dev/null | grep -qx "$service"; then
            if [[ "$service" != "db" ]] && docker compose exec -T "$service" true 2>/dev/null; then
                return 0
            fi
        fi
        sleep 2
    done

    log "Timed out waiting for service: $service"
    docker compose ps
    exit 1
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
    usage
    exit 0
fi

if [[ $# -ne 2 && $# -ne 3 && $# -ne 4 ]]; then
    usage >&2
    exit 1
fi

die() { log "$1" >&2; exit 1; }
MAIN_DOMAIN="$1"
ADMIN_TG_ID="$2"
[[ ${#MAIN_DOMAIN} -le 253 && "$MAIN_DOMAIN" =~ ^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[A-Za-z]{2,63}$ ]] ||
    die "Invalid shop domain."
[[ "$NGINX_SITE_NAME" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ ]] || die "Invalid Nginx site name."
for port in "$SHOP_PORT" "$EPUSDT_PORT"; do
    [[ "$port" =~ ^[1-9][0-9]{0,4}$ && "$port" -le 65535 ]] || die "Invalid port."
done
[[ "$SHOP_PORT" != "$EPUSDT_PORT" ]] || die "Choose different ports for the two services."
for path in .installed .env credentials.txt config runtime data uploads storage; do
    if [[ -e "$path" || -L "$path" ]]; then
        die "Existing deployment files detected ($path). Back up and inspect them before reinstalling."
    fi
done
for path in "/etc/nginx/sites-available/$NGINX_SITE_NAME" "/etc/nginx/sites-enabled/$NGINX_SITE_NAME"; do
    [[ ! -e "$path" && ! -L "$path" ]] || die "Nginx site already exists. Choose another NGINX_SITE_NAME."
done

case $# in
    2)
        read -rs -p "Telegram bot token: " BOT_TOKEN || [[ -n "${BOT_TOKEN:-}" ]] || die "Missing bot token."
        [[ ! -t 0 ]] || printf '\n' >&2
        ;;
    4)
        [[ "$3" == "--token-file" && -f "$4" && -r "$4" ]] || die "Expected --token-file and a readable file."
        BOT_TOKEN="$(cat -- "$4")"
        ;;
    3)
        # Keep existing automation working while it migrates to a file or stdin.
        log "Deprecated positional token. Use stdin or --token-file to keep it out of command history." >&2
        ADMIN_TG_ID="$3"
        BOT_TOKEN="$2"
        ;;
esac
[[ "$ADMIN_TG_ID" =~ ^[1-9][0-9]{0,19}$ ]] || die "Invalid Telegram user ID."
[[ "$BOT_TOKEN" =~ ^[0-9]+:[A-Za-z0-9_-]+$ ]] || die "Invalid bot token."
CALLBACK_ADDRESS="https://usdt.${MAIN_DOMAIN}/api/v1/order/create-transaction"

log "Installing dependencies..."
export DEBIAN_FRONTEND=noninteractive
sudo apt-get update -qq
sudo apt-get install -y -qq php-cli nginx gettext-base openssl
if ! command -v docker >/dev/null 2>&1; then
    sudo apt-get install -y -qq docker.io
fi
if ! docker compose version >/dev/null 2>&1; then
    if apt-cache show docker-compose-v2 >/dev/null 2>&1; then
        sudo apt-get install -y -qq docker-compose-v2
    elif apt-cache show docker-compose-plugin >/dev/null 2>&1; then
        sudo apt-get install -y -qq docker-compose-plugin
    else
        sudo apt-get install -y -qq docker-compose
    fi
fi
require_command docker
require_command php
require_command openssl
docker compose version >/dev/null 2>&1 || die "Docker Compose v2 or newer is required."
docker info >/dev/null 2>&1 || die "Start Docker and confirm your account can access the daemon."
# Verify the pinned images are available before creating any local secrets.
MYSQL_ROOT_PASSWORD=preview MYSQL_PASSWORD=preview docker compose pull

log "Generating secrets..."
AUTH_TOKEN="$(openssl rand -base64 32 | tr -d '\n')"
MYSQL_ROOT_PASSWORD="$(openssl rand -hex 16)"
MYSQL_PASSWORD="$(openssl rand -hex 16)"
EPUSDT_DB_PASSWORD="$(openssl rand -hex 16)"
ADMIN_ROUTE_PREFIX="/$(openssl rand -hex 8)"
APP_KEY="base64:$(openssl rand -base64 32 | tr -d '\n')"

password_pair="$(php "$SCRIPT_DIR/scripts/generate-admin-password.php")"
ADMIN_PASSWORD_PLAIN="${password_pair%%$'\n'*}"
ADMIN_PASSWORD_HASH="${password_pair#*$'\n'}"
unset password_pair
[[ -n "$ADMIN_PASSWORD_PLAIN" && "$ADMIN_PASSWORD_HASH" =~ ^\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}$ ]] ||
    die "Administrator password generation failed."

# An exclusive directory creation also prevents simultaneous initializations.
mkdir -m 700 config
mkdir -p data/mysql data/redis runtime/sql
mkdir -m 775 uploads storage

CREDENTIALS_FILE="$SCRIPT_DIR/credentials.txt"
cat > "$CREDENTIALS_FILE" <<EOF
Dujiaoka deployment credentials
Generated: $(date -u +"%Y-%m-%d %H:%M:%S UTC")
Shop URL:        https://${MAIN_DOMAIN}
EPUSDT URL:      https://usdt.${MAIN_DOMAIN}
Admin dashboard: https://${MAIN_DOMAIN}${ADMIN_ROUTE_PREFIX}
Admin username:  admin
Admin password:  ${ADMIN_PASSWORD_PLAIN}
Shop DB password: ${MYSQL_PASSWORD}
EPUSDT DB password: ${EPUSDT_DB_PASSWORD}
API auth token:  ${AUTH_TOKEN}
EOF

log "Preparing database init scripts..."
# Feed replacement values through stdin to keep credentials out of process arguments.
sed -f - sql/dujiaoka-init.sql > runtime/sql/dujiaoka-init.sql <<EOF
s|__ADMIN_PASSWORD_HASH__|${ADMIN_PASSWORD_HASH}|g
s|__EPUSDT_AUTH__|${AUTH_TOKEN}|g
s|__EPUSDT_ADDRESS__|${CALLBACK_ADDRESS}|g
EOF
sed -f - sql/epusdt-init.sql > runtime/sql/epusdt-init.sql <<EOF
s|__MYSQL_PASSWORD__|${EPUSDT_DB_PASSWORD}|g
EOF
# Bind-mounted files must be readable by the containers' unprivileged users.
# Their parent directories on the host are owner-only.
chmod 644 runtime/sql/*.sql

cat > "$SCRIPT_DIR/config/dujiaoka.env" <<EOF
APP_NAME=Dujiaoka
APP_ENV=production
APP_KEY=${APP_KEY}
APP_DEBUG=false
APP_URL=https://${MAIN_DOMAIN}

LOG_CHANNEL=stack

DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=dujiaoka
DB_USERNAME=dujiaoka
DB_PASSWORD=${MYSQL_PASSWORD}

REDIS_HOST=redis
REDIS_PASSWORD=
REDIS_PORT=6379

BROADCAST_DRIVER=log
SESSION_DRIVER=file
SESSION_LIFETIME=120

CACHE_DRIVER=redis
QUEUE_CONNECTION=redis

DUJIAO_ADMIN_LANGUAGE=zh_CN
ADMIN_ROUTE_PREFIX=${ADMIN_ROUTE_PREFIX}
ADMIN_HTTPS=true
EOF

cat > "$SCRIPT_DIR/config/epusdt.env" <<EOF
app_name=epusdt
app_uri=https://usdt.${MAIN_DOMAIN}
app_debug=false
http_listen=:8000
static_path=/static
runtime_root_path=/runtime
log_save_path=/logs
log_max_size=32
log_max_age=7
max_backups=3
mysql_host=db
mysql_port=3306
mysql_user=epusdt
mysql_passwd=${EPUSDT_DB_PASSWORD}
mysql_database=epusdt
mysql_table_prefix=
mysql_max_idle_conns=10
mysql_max_open_conns=100
mysql_max_life_time=6
redis_host=redis
redis_port=6379
redis_passwd=
redis_db=5
redis_pool_size=5
redis_max_retries=3
redis_idle_timeout=1000
queue_concurrency=10
queue_level_critical=6
queue_level_default=3
queue_level_low=1
tg_bot_token=${BOT_TOKEN}
tg_proxy=
tg_manage=${ADMIN_TG_ID}
api_auth_token=${AUTH_TOKEN}
order_expiration_time=10
forced_usdt_rate=
EOF

chmod 644 "$SCRIPT_DIR/config/dujiaoka.env" "$SCRIPT_DIR/config/epusdt.env"

cat > "$SCRIPT_DIR/.env" <<EOF
MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD}
MYSQL_PASSWORD=${MYSQL_PASSWORD}
SHOP_PORT=${SHOP_PORT}
EPUSDT_PORT=${EPUSDT_PORT}
EOF
chmod 600 "$SCRIPT_DIR/.env"

log "Starting Docker services..."
if docker compose up --help | grep -q -- '--wait'; then
    docker compose up -d --wait
else
    docker compose up -d
    wait_for_container_health db 90
fi

log "Finalizing Dujiaoka installation..."
docker compose exec -T web touch install.lock

log "Configuring Nginx reverse proxy..."
export MAIN_DOMAIN SHOP_PORT EPUSDT_PORT
envsubst '${MAIN_DOMAIN} ${SHOP_PORT} ${EPUSDT_PORT}' \
    < "$SCRIPT_DIR/nginx/dujiaoka.conf.template" \
    | sudo tee "/etc/nginx/sites-available/${NGINX_SITE_NAME}" >/dev/null

sudo ln -s "/etc/nginx/sites-available/${NGINX_SITE_NAME}" "/etc/nginx/sites-enabled/${NGINX_SITE_NAME}"
if ! sudo nginx -t || ! sudo systemctl reload nginx; then
    sudo unlink "/etc/nginx/sites-enabled/${NGINX_SITE_NAME}"
    die "Nginx activation failed. The new site was disabled for inspection."
fi

date -u +"%Y-%m-%dT%H:%M:%SZ" > "$SCRIPT_DIR/.installed"

log "Deployment completed."
log "Credentials saved to: $CREDENTIALS_FILE"
docker compose ps
