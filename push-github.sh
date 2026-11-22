#!/bin/bash
set -euo pipefail
raccoon_project="${1:-$HOME/Documents/evicted-raccoon}"
cd "$raccoon_project"
for raccoon_file in package.json SPEC.md REVIEW.md README.md prompt_log.md; do
  if [ ! -f "$raccoon_file" ]; then
    printf 'Missing required project file: %s\n' "$raccoon_file" >&2
    exit 1
  fi
done
if [ ! -d .git ]; then git init -b main; fi
git add .
if ! git diff --cached --quiet; then
  git commit -m "Finish Evicted Raccoon preview starts and project documentation"
fi
if ! git remote get-url origin >/dev/null 2>&1; then
  read -r -p 'Paste the empty GitHub repository URL: ' raccoon_remote
  if [ -z "$raccoon_remote" ]; then
    printf '%s\n' 'No repository URL supplied. The local commit was kept.' >&2
    exit 1
  fi
  git remote add origin "$raccoon_remote"
fi
raccoon_branch="$(git symbolic-ref --short HEAD)"
git push -u origin "$raccoon_branch"
printf '\n%s\n' 'Pushed source, SPEC.md, REVIEW.md, README.md and prompt_log.md.'
