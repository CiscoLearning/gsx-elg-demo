#!/usr/bin/env bash
#
# Assembles the offline USB kiosk package for the Leading Edge GSX site.
#
# Run this on your Mac while you still have internet. The result is a folder
# you copy onto a USB stick and run on a Windows laptop with no network at all.
#
# This script only ever READS from the site and writes into the output folder.
# It never modifies index.html, app.js, styles.css, courses/, or media/.
#
# Usage:
#   ./kiosk-backup/build-usb.sh [output-directory]
#
set -euo pipefail

# Pinned server binary. Caddy is a single self-contained .exe: no installer,
# no admin rights, and correct HTTP Range support (required for video seeking).
CADDY_VERSION="2.11.4"
CADDY_ZIP="caddy_${CADDY_VERSION}_windows_amd64.zip"
CADDY_URL="https://github.com/caddyserver/caddy/releases/download/v${CADDY_VERSION}/${CADDY_ZIP}"
CADDY_SHA512="cd5ccfd86a4b40732cf715890d0dca5bf3f63adefec5a7914de85adf240c60ce7e5d2791631b88ef9758e46b23bb1730e020b9c5d696889740b284ffd4788e35"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
OUT_DIR="${1:-${REPO_ROOT}/kiosk-usb}"
SITE_DIR="${OUT_DIR}/site"
SERVER_DIR="${OUT_DIR}/server"
CACHE_DIR="${SCRIPT_DIR}/.cache"

step() { printf '\n\033[1;36m==>\033[0m %s\n' "$1"; }
info() { printf '    %s\n' "$1"; }
die()  { printf '\n\033[1;31mERROR:\033[0m %s\n\n' "$1" >&2; exit 1; }

# ---------------------------------------------------------------- preflight
step "Checking prerequisites"

command -v git   >/dev/null || die "git is required but was not found."
command -v curl  >/dev/null || die "curl is required but was not found."
command -v unzip >/dev/null || die "unzip is required but was not found."
command -v rsync >/dev/null || die "rsync is required but was not found."

if command -v shasum >/dev/null; then
  sha512() { shasum -a 512 "$1" | awk '{print $1}'; }
elif command -v sha512sum >/dev/null; then
  sha512() { sha512sum "$1" | awk '{print $1}'; }
else
  die "Neither shasum nor sha512sum is available; cannot verify the download."
fi

git -C "${REPO_ROOT}" rev-parse --git-dir >/dev/null 2>&1 \
  || die "${REPO_ROOT} is not a git repository."
[[ -f "${REPO_ROOT}/index.html" ]] \
  || die "Could not find index.html in ${REPO_ROOT}."

info "Repository : ${REPO_ROOT}"
info "Output     : ${OUT_DIR}"

# ------------------------------------------------------------ copy the site
# git ls-files is the authoritative list of what GitHub Pages publishes, so the
# USB copy is byte-identical to the live site. It also automatically excludes
# .git/, reference-materials/, exports/, backups/, and the large .bundle file.
step "Copying site files"

rm -rf "${OUT_DIR}"
mkdir -p "${SITE_DIR}" "${SERVER_DIR}"

tracked_count="$(git -C "${REPO_ROOT}" ls-files | wc -l | tr -d ' ')"
[[ "${tracked_count}" -gt 0 ]] || die "git ls-files returned nothing to copy."

git -C "${REPO_ROOT}" ls-files -z \
  | rsync -0 --files-from=- --archive "${REPO_ROOT}/" "${SITE_DIR}/"

[[ -f "${SITE_DIR}/index.html" ]] \
  || die "index.html did not make it into ${SITE_DIR}."

info "Copied ${tracked_count} tracked files."

# Sanity-check that the heavy runtime assets actually came across, since a
# missing video only shows up as a blank player in the middle of a demo.
missing=0
while IFS= read -r asset; do
  if [[ ! -f "${SITE_DIR}/${asset}" ]]; then
    printf '    MISSING: %s\n' "${asset}" >&2
    missing=1
  fi
done < <(git -C "${REPO_ROOT}" ls-files -- '*.mp4' '*.vtt' '*.webp' '*.svg')
[[ "${missing}" -eq 0 ]] || die "Some media assets were not copied."
info "Verified all video, caption, and image assets."

# --------------------------------------------------------- fetch the server
step "Fetching the local web server (Caddy ${CADDY_VERSION})"

mkdir -p "${CACHE_DIR}"
cached_zip="${CACHE_DIR}/${CADDY_ZIP}"

if [[ -f "${cached_zip}" ]] && [[ "$(sha512 "${cached_zip}")" == "${CADDY_SHA512}" ]]; then
  info "Using verified copy from cache."
else
  info "Downloading ${CADDY_URL}"
  curl -fSL --retry 3 -o "${cached_zip}.part" "${CADDY_URL}" \
    || die "Download failed. Check your internet connection."
  mv "${cached_zip}.part" "${cached_zip}"

  actual="$(sha512 "${cached_zip}")"
  if [[ "${actual}" != "${CADDY_SHA512}" ]]; then
    rm -f "${cached_zip}"
    die "Checksum mismatch for ${CADDY_ZIP}.
       expected ${CADDY_SHA512}
       actual   ${actual}
     The download was rejected and deleted."
  fi
  info "SHA-512 verified against the pinned release checksum."
fi

unzip -o -q "${cached_zip}" caddy.exe -d "${SERVER_DIR}" \
  || die "Could not extract caddy.exe from ${cached_zip}."
[[ -f "${SERVER_DIR}/caddy.exe" ]] || die "caddy.exe is missing after extraction."
info "Installed server/caddy.exe"

# ------------------------------------------------------- copy the launchers
# Windows batch files need CRLF line endings to be safe across all shells.
step "Adding Windows launchers"

for f in "${SCRIPT_DIR}"/template/*; do
  name="$(basename "$f")"
  perl -pe 's/\r?\n/\r\n/' "$f" > "${OUT_DIR}/${name}"
  info "${name}"
done

# Ship the printable runbook alongside the launchers so booth staff have the
# instructions in the same folder. Regenerate it with make-quickstart-docx.py.
quickstart="${SCRIPT_DIR}/GSX Kiosk Quickstart.docx"
if [[ -f "${quickstart}" ]]; then
  cp "${quickstart}" "${OUT_DIR}/"
  info "GSX Kiosk Quickstart.docx"
else
  info "(no Quickstart .docx found - skipping)"
fi

# ------------------------------------------------------------------ summary
step "Done"

payload_size="$(du -sh "${OUT_DIR}" | awk '{print $1}')"
cat <<EOF

    Package : ${OUT_DIR}
    Size    : ${payload_size}

    Next steps
      1. Copy the ENTIRE "$(basename "${OUT_DIR}")" folder to a USB stick.
      2. On the Windows laptop, copy it from the stick to the Desktop.
         (Running from the stick works but loads video more slowly.)
      3. Double-click START-KIOSK.bat.

    No internet, no VPN, and no installation are required on that laptop.
    Read TROUBLESHOOTING.txt before the event.

EOF
