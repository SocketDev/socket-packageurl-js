#!/usr/bin/env bash
# Download the supported minimum runtime without changing the build toolchain.
set -euo pipefail

version=18.20.8
dir=$(mktemp -d "${RUNNER_TEMP:?}/packageurl-node.XXXXXX")
archive=node-v$version-linux-x64.tar.xz
url=https://nodejs.org/dist/v$version
curl -fsSL "$url/SHASUMS256.txt" -o "$dir/SHASUMS256.txt"
curl -fsSL "$url/$archive" -o "$dir/$archive"
(cd "$dir" && awk -v file="$archive" '$2 == file { print; found++ } END { if (found != 1) exit 1 }' SHASUMS256.txt | sha256sum -c -)
tar -xJf "$dir/$archive" -C "$dir"
echo "PACKAGEURL_MINIMUM_NODE=$dir/${archive%.tar.xz}/bin/node" >> "${GITHUB_ENV:?}"
