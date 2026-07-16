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
2. GSX introduction video opened from the top-left home action
3. Feedback overlay opened from the bottom-right home action
4. Curated learning experiences for Individual Contributor and Director
5. Home action or automatic reset to the journey after two minutes of inactivity

The current prototype does not submit data, authenticate users, load analytics, or require an
LMS. The Individual Contributor experience optionally opens a fixed Harvard Business Publishing
video URL, which may require Cisco authentication.

## Connect the final content

All runtime configuration is at the top of [`app.js`](app.js).

### Intro video

`introVideoUrl` points to the optimized deployment copy at
`media/leading-edge-gsx-intro.mp4`. The 1920×1080 source master remains under
`learning-content/Intro video/` and is excluded from deployment. The video uses native controls,
does not autoplay, and resets when its dialog closes or the kiosk idles.

An approved English WebVTT caption file is still required. When supplied, store it at
`media/leading-edge-gsx-intro.vtt` and add it to the video as a `kind="captions"` track.

### Curated learning routes

The kiosk uses selected assets from the supplied Articulate Rise SCORM exports rather than
deploying the complete courses:

- Individual Contributor: `courses/individual-contributor/`
  - Fixed HBP Value Stick video link with an explicit skip path
  - Self-contained Value Stick slider extracted from the Customer Orientation lesson
  - Completion returns to `?complete=individual-contributor`
- Director: `courses/director/`
  - Bundled captioned Educate video
  - Self-contained Portfolio Lead Simulation
  - Completion returns to `?complete=director`

Both wrappers retain the kiosk's two-minute idle reset. The interactives run in sandboxed iframes,
make no network requests, and do not persist or transmit choices. The original SCORM packages and
working proposal files remain under the ignored `learning-content/` directory as source artifacts.

The current Individual Contributor package does **not** include the proposal's Deal Strategy or
Renewal & Expansion scenarios. Exact proposal fidelity requires a newly authored/re-published IC
micro-lesson or separately supplied scenario content.

People Leader and Aspiring Director continue to use the local placeholder until approved content
is supplied.

Course navigation remains deny-by-default: configured destinations must be same-origin and HTTPS.
Localhost HTTP is accepted only for local development.

### Feedback

The journey-home feedback form remains a disabled placeholder. After a course-completion return,
the reflection form accepts a leadership move and usefulness rating, validates both fields, and
shows an on-screen confirmation. Responses remain in memory only long enough to complete that
interaction and are not stored or transmitted. Connect an approved Cisco survey service later
without placing credentials or tokens in this static application.

## Kiosk deployment assumptions

- Host the shell and curated learning assets on a Cisco-accessible HTTPS server.
- Configure Webex Board kiosk mode to auto-launch the shell URL and provide browser fullscreen.
- Keep the shell, completion-return, and HBP URLs on the firewall allowlist.
- Test the real device at 1920×1080 before GSX, including touch input and idle reset.
- Verify that the Webex Board browser permits the HBP link to open and has an authenticated Cisco
  session. The Value Stick remains available if the video cannot open.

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
