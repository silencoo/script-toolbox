#!/usr/bin/env bash
# Run the kit's install command with a local archive and mocked network.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
sed -n '/^      command: |$/,$p' "$root/kits/agy/spec.yaml" | tail -n +2 | sed 's/^        //' > "$tmp/setup.sh"
printf 'test release\n' > "$tmp/antigravity"
tar -czf "$tmp/cli.tar.gz" -C "$tmp" antigravity
if ! command -v sha512sum >/dev/null; then
  sha512sum() { shasum -a 512 "$@"; }
fi
digest="$(sha512sum "$tmp/cli.tar.gz" | cut -d' ' -f1)"
archive=https://storage.googleapis.com/antigravity-public/antigravity-cli/9.8.7-123/cli.tar.gz
uname() { echo "$machine"; }
curl() {
  while [ "$#" -gt 3 ]; do shift; done
  case "$1" in
    "https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/linux_$arch.json")
      printf '%s\n' "$release" > "$3" ;;
    "$archive") cp "$tmp/cli.tar.gz" "$3" ;;
    *) echo "Unexpected request: $1" >&2; exit 1 ;;
  esac
}
install() {
  [ "$4" = /usr/local/bin/agy ]
  cp "$3" "$tmp/installed-$arch"
}

valid="$(jq -nc --arg url "$archive" --arg sha512 "$digest" \
  '{version:"9.8.7", url:$url, sha512:$sha512}')"
release="$valid"
for arch in amd64 arm64; do
  case "$arch" in
    amd64) machine=x86_64 ;;
    arm64) machine=aarch64 ;;
  esac
  ( . "$tmp/setup.sh" )
  cmp "$tmp/antigravity" "$tmp/installed-$arch"
done

# Run each failure outside an if condition so errexit is active in the subshell.
for release in '{}' "${valid/storage.googleapis.com/example.org}" "${valid/$digest/$(printf '%0128d' 0)}"; do
  set +e
  ( . "$tmp/setup.sh" ) > "$tmp/log" 2>&1
  status=$?
  set -e
  [ "$status" -ne 0 ] || { echo "Invalid release accepted" >&2; exit 1; }
  if grep -q 'Unexpected request' "$tmp/log"; then
    cat "$tmp/log" >&2
    exit 1
  fi
done
echo 'PASS: Antigravity manifests and checksum enforcement'
