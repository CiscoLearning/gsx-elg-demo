# Offline USB kiosk (backup deployment)

A fully offline way to run the Leading Edge GSX kiosk from a Windows laptop
with **no internet, no VPN, and no software installation**.

This is a **backup** for the primary GitHub Pages deployment. It is entirely
additive: nothing in this folder modifies the site. `build-usb.sh` only ever
*copies* site files into a separate output directory, so `index.html`,
`app.js`, `styles.css`, `courses/`, `media/`, and `visual-assets/` are left
exactly as they are and Pages keeps working unchanged.

## Build it (on your Mac, while you have internet)

```sh
./kiosk-backup/build-usb.sh
```

That produces `kiosk-usb/` in the repo root (~70 MB, git-ignored):

```
kiosk-usb/
├── START-KIOSK.bat        double-click this on Windows
├── STOP-KIOSK.bat         emergency cleanup
├── TROUBLESHOOTING.txt    booth runbook - read before the event
├── server/caddy.exe       single-binary web server, no installer
└── site/                  exact copy of the published site
```

Copy the whole `kiosk-usb` folder to a USB stick, then to the Windows laptop's
Desktop, then double-click `START-KIOSK.bat`.

Rebuild any time the site changes — it takes a few seconds, and the server
binary is cached locally in `kiosk-backup/.cache/`.

## Why it is built this way

**The site copy comes from `git ls-files`.** That is the authoritative list of
what GitHub Pages publishes, so the USB payload is identical to the live site
and cannot drift. It also automatically excludes `.git/`,
`reference-materials/`, `exports/`, `backups/`, and the 62 MB `.bundle` file —
which is how 240 MB on disk becomes a ~70 MB payload.

**It serves over HTTP instead of opening the file directly.** Double-clicking
`index.html` does not work, and it is worth knowing why. The navigation guard
in `app.js` only accepts HTTPS or an explicit localhost host:

```js
url.origin === window.location.origin &&
(url.hostname === "127.0.0.1" || url.hostname === "localhost");
const isHttps = url.protocol === "https:" || isLocalDevelopment;
```

Under `file://` the protocol is not `https:` and the hostname is neither
`127.0.0.1` nor `localhost`, so every course launch is refused with *"not on
the approved HTTPS origin list."* The sandboxed-iframe `postMessage` results
and the `.vtt` caption tracks would also break on an opaque origin. Serving on
`http://127.0.0.1:4173` satisfies the existing guard without touching it.

**Caddy, specifically.** It is one self-contained `.exe` needing no installer
or admin rights, and it implements HTTP Range requests correctly — which HTML5
video seeking depends on. A hand-rolled PowerShell server is the tempting
zero-download alternative, but getting Range and MIME types right is exactly
where those break, and a scrub bar that dies on stage is not worth the saved
40 MB. The download is version-pinned and SHA-512 verified against the
published release checksum; a mismatch aborts the build.

**It listens on `127.0.0.1` only,** so nothing outside the laptop can reach it.

## Known gap: the surveys need internet

The two Qualtrics URLs in `app.js` are the site's only external dependency:

```js
general: "https://ciscocx.qualtrics.com/jfe/form/SV_ebqub48tVxwyFLg",
completion: "https://ciscocx.qualtrics.com/jfe/form/SV_5iGFbFto9ZIYKPk",
```

Fully offline, those two panels fail. Everything else — all four persona
paths, both interactive lessons, all nine videos, the completion recap — works.

Since the site itself is not being changed, the fix lives outside it: print
those links as **QR codes** on a card next to the Board and let attendees
complete the survey on their phones over cell data. Real Qualtrics responses,
no kiosk connectivity, and the Board frees up faster for the next visitor.

## Why this also fixes the lag

The nine bundled videos are all H.264 / yuv420p at roughly 1.2 Mbps for the
1080p ones — a conservative encode that any recent device hardware-decodes.
They are not the bottleneck.

The likelier cause is the Board's own embedded Chromium and GPU against
`styles.css`, which carries 8 `infinite` CSS animations and 8
`backdrop-filter: blur(...)` rules, one as heavy as `blur(22px)`.
`backdrop-filter` forces the compositor to re-sample everything behind the
element every frame, which is expensive at 1920×1080 on modest silicon.

Driving the Board from a laptop over USB-C sidesteps that entirely: the Board
becomes a monitor plus a touch digitizer, and rendering happens on the
laptop's GPU. No site changes required.

If you later want to attack the CSS cost directly — worth doing for the Boards
running the Pages site unaided — the highest-value change is a `?lite=1` flag
that swaps the blurs for flat semi-opaque backgrounds and stops the infinite
animations. That is a site change, so it is deliberately not part of this
package.

## What will not work

The Webex Board cannot run this from a USB stick. RoomOS is a locked-down
appliance OS on ARM: the USB ports are for peripherals, there is no shell or
file browser, a Windows `.exe` cannot execute, and the Web Engine kiosk mode
only accepts a URL. Even setting that aside, running locally on the Board puts
rendering back on the hardware that is causing the lag.

For a no-laptop fallback, the shape that does work is a small always-on box (a
Raspberry Pi or a travel router) serving this same `site/` folder over the
booth LAN, with the Board's kiosk mode pointed at that address. That removes
the VPN and internet dependency but not the lag.
