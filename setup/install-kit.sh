#!/bin/sh
# Copies the Agent Factory kit (kit/.kiro, kit/mobile, kit/.github) into a test repository.
# It never overwrites a file that already exists: it lists what it skipped, so you can compare by hand.
#
#   sh setup/install-kit.sh /path/to/your-test-repo
set -eu

KIT="$(cd "$(dirname "$0")/../kit" && pwd)"
TARGET="${1:-}"
if [ -z "$TARGET" ] || [ ! -d "$TARGET" ]; then
    echo "Usage: sh setup/install-kit.sh /path/to/your-test-repo   (the folder must exist)" >&2
    exit 1
fi
TARGET="$(cd "$TARGET" && pwd)"

LOG="$(mktemp)"
trap 'rm -f "$LOG"' EXIT
for part in .kiro mobile .github; do
    [ -d "$KIT/$part" ] || continue
    # node_modules and run output are never part of the kit.
    find "$KIT/$part" -type f ! -path '*/node_modules/*' ! -path '*/reports/*' ! -path '*/screenshots/*' | while IFS= read -r src; do
        rel="${src#"$KIT"/}"
        dest="$TARGET/$rel"
        if [ -e "$dest" ]; then
            echo "skip (exists)  $rel"
        else
            mkdir -p "$(dirname "$dest")"
            cp "$src" "$dest"
            echo "copied         $rel"
        fi
    done
done | tee "$LOG"
copied=$(grep -c '^copied' "$LOG" || true)
skipped=$(grep -c '^skip' "$LOG" || true)

echo
echo "Done: $copied copied, $skipped skipped (already there)."
echo "Next: fill in .kiro/steering/product.md, then: cd mobile && npm install && npm run check"
