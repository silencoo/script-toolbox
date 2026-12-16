#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/../server-toolkit.sh"
tmp="$(mktemp -d)"
trap 'cleanup_temp_files; rm -rf -- "$tmp"' EXIT
LOG_FILE="$tmp/log"
DRY_RUN=0
ui_log_info() { :; }
ui_log_error() { :; }
apt-cache() { echo '  Depends: php8.4-cli'; }
download_file() {
    [[ "$1" == 'https://go.dev/dl/?mode=json' ]] || return 1
    printf '%s\n' "$feed" > "$2"
}
feed='[{"version":"go1.28rc1","stable":false},{"version":"go1.27.7","stable":true},{"version":"go1.26.12","stable":true}]'
check_version() {
    local version=''
    select_runtime_version "$1" "$2" <<< ""
    [[ "$version" == "$3" ]] || { echo "unexpected $1 version $version" >&2; exit 1; }
}
check_version Python '' 3.15
check_version Python 3.13.1 3.13.1
check_version Java '' 25
check_version Java 21 21
check_version .NET '' 10.0
check_version .NET latest 11.0
check_version PHP system 8.4
check_version Go '' 1.27.7
check_version Go 1.26 1.26.12
check_version Go go1.26.3 1.26.3
feed='[]'
if select_runtime_version Go latest; then exit 1; fi
if select_runtime_version Python '3.15; false'; then exit 1; fi
if select_runtime_version Go '../other'; then exit 1; fi
if select_runtime_version Java '25; false'; then exit 1; fi
uname() { echo "$arch"; }
download_and_verify_sha256() {
    printf '%s %s\n' "$1" "$2" > "$tmp/download"
    return 1
}
for arch in arm64 x86_64; do
    if install_terminal_neovim; then exit 1; fi
    grep -Eq "/v0[.]13[.]0/nvim-linux-$arch.tar.gz [a-f0-9]{64}$" "$tmp/download"
done
printf '%s\n' 'PASS: runtime selection and Neovim architecture'
