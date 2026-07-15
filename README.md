# GSX Leading Edge kiosk prototype

A dependency-free, touch-first prototype for the Cisco Leading Edge experience at GSX. It is
designed for a 1920×1080 Webex Board or large touchscreen display.

## Run locally

Serve the repository from a local web server:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173`.

## Prototype flow

1. Animated journey home with four persona choices
2. Intro-video overlay opened from the top-left home action
3. Feedback overlay opened from the bottom-right home action
4. Local Articulate course placeholder for the selected persona
5. Home action or automatic reset to the journey after two minutes of inactivity

The current prototype does not submit data, authenticate users, load analytics, or connect to
external services.

## Connect the final content

All runtime configuration is at the top of [`app.js`](app.js).

### Intro video

`introVideoUrl` is reserved for the final approved video. The current experience intentionally
shows a non-playing overlay placeholder when the visitor selects **Play intro video**. When video
is added, keep the close action visible and provide captions or a transcript.

### Articulate modules

For each persona:

1. Add the module's HTTPS origin to `allowedCourseOrigins`.
2. Add the complete HTTPS URL to that persona's `destination`.
3. Publish the module using Articulate's mobile-friendly setting.
4. Configure the module's Home action to return to the kiosk URL.
5. Configure its completion action to return to:

```text
https://<kiosk-host>/?complete=<persona-id>
```

Supported persona IDs are:

- `individual-contributor`
- `people-leader`
- `aspiring-director`
- `director`

Course navigation is deny-by-default: URLs must use HTTPS and match an explicitly approved
origin before the kiosk will open them.

### Feedback

The journey-home feedback form remains a disabled placeholder. After a course-completion return,
the reflection form accepts a leadership move and usefulness rating, validates both fields, and
shows an on-screen confirmation. Responses remain in memory only long enough to complete that
interaction and are not stored or transmitted. Connect an approved Cisco survey service later
without placing credentials or tokens in this static application.

## Kiosk deployment assumptions

- Host the shell and Articulate packages on a Cisco-accessible HTTPS server.
- Configure Webex Board kiosk mode to auto-launch the shell URL and provide browser fullscreen.
- Keep the shell URL and completion-return URLs on the firewall allowlist.
- Test the real device at 1920×1080 before GSX, including touch input and idle reset.

The HTML intentionally does not disable browser zoom; kiosk-level controls should provide the
fixed full-screen presentation without removing accessibility features.

## GitHub Pages

The repository is ready to publish directly from the `main` branch at `/ (root)`. The included
`.nojekyll` file keeps Pages in static-file mode. After the Enterprise repository is pushed,
configure **Settings → Pages → Deploy from a branch** with `main` and `/ (root)`.

The deployed shell uses the optimized WebP background; source PNG and sticker-sheet working files
are intentionally excluded from Git because the running kiosk does not need them.

## Brand and asset provenance

- Leading Edge and background artwork: supplied in [`visual-assets/`](visual-assets/)
- HBI partner marks: supplied in [`visual-assets/`](visual-assets/)
- Persona artwork: exported from pages 66, 31, 49, and 34 of the supplied Cisco character
  sticker sheet

The character SVGs are cropped exports of official artwork with a Cisco blue gradient applied
across each full shirt silhouette. They contain no scripts, external resources, or
document type declarations. Cisco Brand Central currently prohibits using AI-generated art as
final Cisco illustration; AI may only support brainstorming or storyboards.
