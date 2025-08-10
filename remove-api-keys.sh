#!/bin/bash

# Remove API keys from git history
# This script will remove any lines containing API keys from all commits

echo "Removing API keys from git history..."

# Remove any lines containing sk- (OpenAI API keys)
git filter-branch --force --index-filter \
  'git ls-files -z | xargs -0 sed -i "" "/sk-[a-zA-Z0-9]\{20,\}/d"' \
  --prune-empty --tag-name-filter cat -- --all

# Remove any lines containing hardcoded API keys
git filter-branch --force --index-filter \
  'git ls-files -z | xargs -0 sed -i "" "/OPENAI_API_KEY=sk-[a-zA-Z0-9]\{20,\}/d"' \
  --prune-empty --tag-name-filter cat -- --all

# Force push to update remote
echo "API keys removed. You may need to force push to update the remote repository."
echo "Use: git push --force-with-lease origin main"
