#!/bin/sh
# Workers Builds runs this for every branch except main, after `npm run build`.
# It uploads the build as a Worker Version that takes no production traffic,
# with a preview URL named after the branch.
set -eu

# Preview aliases must be valid DNS labels: "claude/My_Branch" -> "claude-my-branch"
alias=$(printf '%s' "${WORKERS_CI_BRANCH:-}" \
  | tr '[:upper:]' '[:lower:]' \
  | tr -c 'a-z0-9' '-' \
  | tr -s '-' \
  | sed -e 's/^-//' \
  | cut -c1-40 \
  | sed -e 's/-$//')

# An alias has to start with a letter
case "$alias" in
  [a-z]*) exec npx cf workers versions create --prebuilt --preview-alias "$alias" ;;
  *) exec npx cf workers versions create --prebuilt ;;
esac
