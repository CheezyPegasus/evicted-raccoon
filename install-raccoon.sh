#!/bin/bash
set -euo pipefail
bundle_root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
raccoon_launch=none
case "${1:-}" in
  --run) raccoon_launch=simulator; shift ;;
  --phone) raccoon_launch=phone; shift ;;
esac
raccoon_target="${1:-$HOME/Documents/evicted-raccoon}"
if [ "$bundle_root" = "$raccoon_target" ]; then
  printf '%s\n' 'You are already in the replacement project. Run npm install, then npx expo start --ios.'
  exit 0
fi
mkdir -p "$raccoon_target"
raccoon_backup="$(mktemp -d "${raccoon_target}.before-rebuild.XXXXXX")"
for item in install-raccoon.sh src assets tests scripts package.json package-lock.json app.json tsconfig.json eslint.config.js eslint.config.mjs metro.config.js metro.config.cjs babel.config.js babel.config.cjs .gitignore push-github.sh; do
  if [ -e "$raccoon_target/$item" ]; then mv "$raccoon_target/$item" "$raccoon_backup/$item"; fi
  if [ -e "$bundle_root/$item" ]; then cp -R "$bundle_root/$item" "$raccoon_target/$item"; fi
done
for item in README.md REVIEW.md prompt_log.md BUILD_NOTES.md TEST_RESULTS.md ART_REFERENCES.md REBUILD_PROMPT_LOG.md DESIGN_CHANGES.md SPRITES.md CAST_AND_ROOMS.md; do
  if [ -e "$raccoon_target/$item" ]; then cp "$raccoon_target/$item" "$raccoon_backup/$item"; fi
  cp "$bundle_root/$item" "$raccoon_target/$item"
done
if [ ! -f "$raccoon_target/SPEC.md" ]; then cp "$bundle_root/SPEC.md" "$raccoon_target/SPEC.md"; fi
printf '\n%s\n' 'Installed Evicted Raccoon v10.' "Previous app files and replaced documents: $raccoon_backup" 'Git history and the original SPEC.md were kept; README, REVIEW and prompt_log.md were updated.'
printf '\nNext:\n  cd "%s"\n  npm install\n  npx expo start --clear --ios\n' "$raccoon_target"

if [ "$raccoon_launch" != none ]; then
  cd "$raccoon_target"
  npm install
  if [ "$raccoon_launch" = phone ]; then
    exec npx expo start --go --clear --tunnel
  fi
  exec npx expo start --clear --ios
fi
