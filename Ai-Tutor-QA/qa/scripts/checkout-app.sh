#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/../.."
target=${AI_TUTOR_APP_DIR:-"$PWD/.app-under-test"}
git clone --no-checkout https://github.com/Virshin1/Ai-Tutor.git "$target"
git -C "$target" checkout --detach 5870cef0ef85f161f4c16ad9861a855d7e212955
git -C "$target" apply "$PWD/app-compat.patch"
npm --prefix "$target" ci
