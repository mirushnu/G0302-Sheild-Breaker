#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

if ! git rev-parse --git-dir >/dev/null 2>&1; then
  git init -b main
else
  current_branch="$(git branch --show-current)"
  if [[ -z "$current_branch" ]]; then
    if git show-ref --verify --quiet refs/heads/main; then
      git switch main
    else
      git switch -c main
    fi
  elif [[ "$current_branch" != "main" ]]; then
    if git show-ref --verify --quiet refs/heads/main; then
      git switch main
    else
      git branch -m main
    fi
  fi
fi

if ! git diff --cached --quiet; then
  printf 'Refusing to run: the Git index already contains staged changes. Commit or unstage them first.\n' >&2
  exit 1
fi

if [[ ! -f README.md ]]; then
  printf 'README.md is required beside this script.\n' >&2
  exit 1
fi

milestones=(
  "Create the project brief and canvas entry point"
  "Set the responsive arena frame and visual system"
  "Define shared dimensions, colors, and combat tuning"
  "Capture keyboard and pointer input"
  "Add reusable circle collision checks"
  "Implement movement, guard timing, and shield cells"
  "Add hostile projectile motion and trails"
  "Build telegraphed enemy attacks and damage states"
  "Add interactable environmental switches"
  "Define both playable stage layouts and objectives"
  "Wire the live score, timer, resource, and overlay HUD"
  "Add counter bursts and impact feedback"
  "Render the arena, threats, player, and objectives"
  "Connect game updates, scoring, and clear conditions"
  "Start the ES module game in the browser"
  "Document setup, controls, stages, and project layout"
  "Add the reproducible Git Bash commit workflow"
  "Record the opening trial and keyboard navigation"
  "Record shield timing and absorption rules"
  "Record the two-switch conduit objective"
  "Record scoring and countdown behavior"
  "Record restart and clear or failure states"
  "Record responsive canvas and live HUD behavior"
  "Record telegraphs, effects, and player feedback"
  "Assemble the final two-stage playable project"
)

stage_paths=(
  "index.html"
  "style.css"
  "js/config.js"
  "js/input.js"
  "js/collision.js"
  "js/player.js"
  "js/projectile.js"
  "js/enemies.js"
  "js/switches.js"
  "js/levels.js"
  "js/hud.js"
  "js/effects.js"
  "js/arena.js"
  "js/game.js"
  "js/main.js"
  "README.md"
  "commit_25_steps.sh"
  "README.md"
  "README.md"
  "README.md"
  "README.md"
  "README.md"
  "README.md"
  "README.md"
  "README.md"
)

start_epoch="$(date -d '2026-12-04 12:55:00 +0530' +%s)"
tmp_dir="$(mktemp -d)"
cp README.md "$tmp_dir/README.md"
restore_readme() {
  cp "$tmp_dir/README.md" README.md
  rm -rf "$tmp_dir"
}
trap restore_readme EXIT INT TERM

for idx in $(seq 0 24); do
  # Keep the README commit log cumulative, so every history step has a real, reviewable change.
  awk '/^## Commit milestones$/ { exit } { print }' "$tmp_dir/README.md" > README.md
  {
    printf '## Commit milestones\n\n'
    printf 'The optional script records the following incremental milestones in the README as it commits each implementation slice:\n\n'
    for milestone_idx in $(seq 0 "$idx"); do
      printf '%d. %s.\n' "$((milestone_idx + 1))" "${milestones[$milestone_idx]}"
    done
    if (( idx == 24 )); then
      printf '\nThe script sets author and committer timestamps exactly 900 seconds apart. It also waits 900 seconds between commits, so completing all 25 commits takes six hours.\n'
    fi
  } >> README.md

  git add -- README.md "${stage_paths[$idx]}"
  commit_epoch=$((start_epoch + idx * 900))
  iso_timestamp="$(date -u -d "@$((commit_epoch + 19800))" '+%Y-%m-%dT%H:%M:%S')+05:30"
  commit_message="$(printf 'G0302 step %02d/25: %s' "$((idx + 1))" "${milestones[$idx]}")"
  GIT_AUTHOR_DATE="$iso_timestamp" GIT_COMMITTER_DATE="$iso_timestamp" git commit -m "$commit_message"
  printf 'Commit %02d/25 | %s | %s\n' "$((idx + 1))" "$iso_timestamp" "$commit_message"

  if (( idx < 24 )); then sleep 900; fi
done