#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/../.."
target=${AI_TUTOR_APP_DIR:-"$PWD/.app-under-test"}
git clone --no-checkout https://github.com/Virshin1/Ai-Tutor.git "$target"
git -C "$target" checkout --detach 9cb373c6083e22f9f8c178d33d4520cef6352e4a
git -C "$target" apply "$PWD/app-compat.patch"
npm --prefix "$target" ci
