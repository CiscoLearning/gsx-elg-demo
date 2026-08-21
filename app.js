(() => {
  "use strict";

  const CONFIG = Object.freeze({
    idleTimeoutMs: 180_000,
    attractLoopPauseMs: 5_000,
    attractSubRotateMs: 7_000,
    introVideoUrl: "media/leading-edge-gsx-intro.mp4",
    // Bust the browser/CDN cache when course HTML changes. Bump whenever a
    // course page is updated so the persona iframe always loads fresh copy.
    courseCacheVersion: "20260810-1",
    feedbackSurveys: Object.freeze({
      general: "https://ciscocx.qualtrics.com/jfe/form/SV_ebqub48tVxwyFLg",
      completion: "https://ciscocx.qualtrics.com/jfe/form/SV_5iGFbFto9ZIYKPk",
    }),
    // Skills Studio (EdCast) channel for the Leading Edge program. Shown as a QR
    // on every Recap & Finish screen so learners can continue after GSX.
    skillsStudioChannelUrl: "https://cisco.edcast.com/channel/leading-edge/167913",
    allowedCourseOrigins: new Set([window.location.origin]),
    personas: Object.freeze([
      Object.freeze({
        id: "individual-contributor",
        label: "Individual Contributor",
        theme: "The Value Stick",
        prompt: "Raise what customers will pay and lower what it costs to deliver.",
        description:
          "Strengthen the habits, conversations, and decisions that help you lead through your everyday work.",
        image: "visual-assets/personas/individual-contributor.svg",
        destination: "courses/individual-contributor/",
        revisitLabel: "Back to the Value Stick",
        recap: Object.freeze({
          lead: "You just worked the two levers of Harvard’s Value Stick. Here’s what to carry back to your accounts.",
          reflectionQuestion:
            "What’s one way you’ll widen the value gap — raising a customer’s willingness to pay, or lowering your cost to serve — in your next conversation?",
          takeaways: Object.freeze([
            Object.freeze({
              label: "Value lives in the gap.",
              text: "It’s the space between what a customer will pay (WTP) and what it costs to deliver (WTS). Widen it from both ends.",
            }),
            Object.freeze({
              label: "Raise WTP with outcomes, not features.",
              text: "Tie Cisco’s capabilities to the result customers actually care about. Sell the outcome and the price talk gets easier.",
            }),
            Object.freeze({
              label: "Lower WTS by removing friction.",
              text: "Cleaner scoping, the right SE, an easier path to yes: every step you simplify cuts cost without discounting.",
            }),
          ]),
          // Personalized takeaway, chosen from where the learner left the levers.
          dynamicByResult: Object.freeze({
            highWtpLowWts: Object.freeze({
              label: "Your result: Durable Growth Zone.",
              text: "You widened the gap from both ends: high customer value with lean delivery. That’s where durable growth lives. Now make it repeatable across your accounts.",
            }),
            highWtpHighWts: Object.freeze({
              label: "Your result: High Value, High Cost.",
              text: "Customers love it, but you’re paying dearly to deliver. Find the one process to simplify or automate so the margin (and your team) survive the win.",
            }),
            lowWtpLowWts: Object.freeze({
              label: "Your result: Efficient but Undifferentiated.",
              text: "You’re lean, but blending in. Pick one outcome customers would happily pay more for and make it unmistakably yours.",
            }),
            lowWtpHighWts: Object.freeze({
              label: "Your result: Value Squeeze.",
              text: "You landed in the toughest spot: low value, high cost. Don’t boil the ocean. Start the flywheel with one small win on either lever.",
            }),
            balanced: Object.freeze({
              label: "Your result: Balanced, room to grow.",
              text: "You’re at a neutral start. Pick a lever: raise WTP with better outcomes or lower WTS with smarter delivery. The strongest strategies eventually do both.",
            }),
          }),
        }),
      }),
      Object.freeze({
        id: "people-leader",
        label: "People Leader",
        theme: "The Pressure Test",
        prompt: "Make a tough call under pressure and see your default instinct.",
        description:
          "Few calls come with a clear problem or a clean answer. Build the discipline to cut through competing priorities and incomplete information, and decide with speed and confidence.",
        image: "visual-assets/personas/people-leader.svg",
        destination: "courses/people-leader/",
        revisitLabel: "Back to the Pressure Test",
        overview: Object.freeze({
          chip: "Scenario preview",
          title: "The Pressure Test",
          body: "Step into a People Leader’s shoes mid-quarter, when a high-visibility initiative lands on an already-stretched team. Stakeholders are split, the information is incomplete, and everyone’s waiting on your call. See which instinct you reach for under pressure, and what it costs your team’s execution.",
        }),
        recap: Object.freeze({
          lead: "You just made the call under pressure. Here’s the decision discipline to carry back to your team.",
          reflectionQuestion:
            "What’s one decision on your plate right now where you’ll name the real problem before reaching for your default instinct?",
          takeaways: Object.freeze([
            Object.freeze({
              label: "Name the real problem first.",
              text: "Most bad calls are fast answers to the wrong question. Frame the actual decision before you weigh a single option.",
            }),
            Object.freeze({
              label: "Your instinct is a strength, until it’s overused.",
              text: "Moving fast, gathering more input, driving alignment: each one solves a problem and quietly creates another. Match the instinct to what the moment actually needs.",
            }),
            Object.freeze({
              label: "Enough beats perfect.",
              text: "Waiting for certainty stalls execution. Decide when you have enough to move, make the tradeoffs visible, and adjust as you learn.",
            }),
          ]),
          // Personalized takeaway, chosen from the default instinct the learner
          // reached for in the Pressure Test.
          dynamicByResult: Object.freeze({
            decisive: Object.freeze({
              label: "Your instinct: The Accelerator.",
              text: "You moved first, and your team always knows where you stand. Add one question before you commit: “what problem am I actually solving?” Speed is only an advantage when it’s pointed the right way.",
            }),
            analytical: Object.freeze({
              label: "Your instinct: The Analyst.",
              text: "You went looking for the missing data, which is why you rarely get blindsided. Name the decision deadline up front. Otherwise the search for certainty quietly costs you the window you were analyzing.",
            }),
            escalating: Object.freeze({
              label: "Your instinct: The Aligner.",
              text: "You put the tradeoff in front of the people who own it instead of guessing. Before you escalate, ask whether the call was yours to make, then bring a recommendation, not just the dilemma.",
            }),
            absorbing: Object.freeze({
              label: "Your instinct: The Absorber.",
              text: "You protected your team from the churn and kept committed work moving. But absorbing hides the tradeoff until capacity breaks. Make the cost visible now, while you still get to choose what gives.",
            }),
            deferring: Object.freeze({
              label: "Your instinct: The Deliberator.",
              text: "You refused to hand your team half-formed pressure, and that composure is real. Just remember they’re already working while you decide. Share what you know now, and what you’re still weighing.",
            }),
          }),
        }),
      }),
      Object.freeze({
        id: "aspiring-director",
        label: "Aspiring Director",
        theme: "The Five Traps of Power",
        prompt: "Spot the traps that quietly derail rising leaders.",
        description:
          "Power changes how others see you, and how you lead. Spot the five traps that quietly derail rising leaders and turn power into influence across the system.",
        image: "visual-assets/personas/aspiring-director.svg",
        destination: "courses/aspiring-director/",
        revisitLabel: "Back to the Inbox",
        overview: Object.freeze({
          chip: "Scenario preview",
          title: "The Five Traps of Power",
          body: "Step into a rising leader’s shoes and navigate the five traps that come with power: Savior, Complacency, Avoidance, Friend, and Stress. Make the calls that build trust and grow your influence across the system instead of quietly eroding it.",
        }),
        recap: Object.freeze({
          lead: "Power changes how others see you, and how you show up. Here’s how to wield it so it works for you, not against you.",
          reflectionQuestion:
            "Which of the five traps are you most likely to fall into — and what’s one move to turn your power into influence instead?",
          takeaways: Object.freeze([
            Object.freeze({
              label: "Stop being the bottleneck.",
              text: "Solving every problem yourself (the Savior Trap) makes you a single point of failure. Ask one question before you give the answer.",
            }),
            Object.freeze({
              label: "Turn toward the hard stuff.",
              text: "Dodging the tough conversation (the Avoidance Trap) quietly drains trust. Reliability is what earns you influence across the system.",
            }),
            Object.freeze({
              label: "Stay curious, not certain.",
              text: "Assuming you already know (the Complacency Trap) is how you miss the truth. Ask “what am I missing?” and align the right experts instead of forcing your own answer.",
            }),
          ]),
          // Personalized takeaway, chosen from how the learner left the Inbox:
          // either cleared as a Player-Coach, or the trap they sprung.
          dynamicByResult: Object.freeze({
            playerCoach: Object.freeze({
              label: "Your result: Player-Coach.",
              text: "Three rounds of rising pressure and you never took over the work or dodged the hard conversation. That’s influence that scales past what you can personally deliver. Now do it when the deal, not the demo, is on the line.",
            }),
            savior: Object.freeze({
              label: "Your trap: Savior.",
              text: "You reached in to fix it yourself, and it would have worked. That’s the problem: it only works while you’re holding it. Ask one question before you give the answer.",
            }),
            avoidance: Object.freeze({
              label: "Your trap: Avoidance.",
              text: "You bought quiet instead of alignment. The friction you skipped doesn’t disappear. It compounds, and it spends trust you’ll need next quarter. Turn toward the hard conversation early, while it’s still small.",
            }),
            complacency: Object.freeze({
              label: "Your trap: Complacency.",
              text: "You already had the answer, so you stopped asking. What you missed was never on your list to check. Make “what am I missing?” a standing question, not a last resort.",
            }),
            friend: Object.freeze({
              label: "Your trap: Friend.",
              text: "You gave ground to stay liked, and your own team noticed. Being trusted beats being agreeable. Back your people, then explain the call to everyone else.",
            }),
            stress: Object.freeze({
              label: "Your trap: Stress.",
              text: "You passed the pressure along, and it arrived ahead of the facts. Your team reads your temperature before your message. Name the risk and the plan for it in the same breath.",
            }),
          }),
        }),
      }),
      Object.freeze({
        id: "director",
        label: "Director",
        theme: "The Pacesetter Framework",
        prompt: "Run a portfolio under pressure and turn strategy into execution.",
        description:
          "Consider how direction, culture, and enterprise-wide choices come together to create lasting impact.",
        image: "visual-assets/personas/director.svg",
        destination: "courses/director/",
        revisitLabel: "Back to the simulation",
        recap: Object.freeze({
          lead: "You just ran a portfolio under pressure. Here’s the operating rhythm to take back to your team.",
          reflectionQuestion:
            "What’s one bet you’ll pause or sunset to protect your team’s capacity for the outcome that matters most?",
          takeaways: Object.freeze([
            Object.freeze({
              label: "Focus: audit before you add.",
              text: "Pressure-test any bet with three questions: would I start it today, who’d notice if it stopped, am I still the right owner?",
            }),
            Object.freeze({
              label: "Prioritize: pause to protect capacity.",
              text: "You can’t do it all. Adding without sunsetting dilutes the team. Decide what to pause. That’s reallocation, not failure.",
            }),
            Object.freeze({
              label: "Mobilize: sell the “why,” not the tasks.",
              text: "When people see how their work drives the platform, they stop waiting for permission. That’s your 2X multiplier.",
            }),
            Object.freeze({
              label: "Adapt: be wrong fast.",
              text: "Don’t wait for the quarterly review. Run rapid check-ins and pivot on the evidence. Right sooner beats right late.",
            }),
          ]),
          // Personalized takeaway, chosen from the tier the learner earned in
          // the Pacesetter Simulation (manager ≤6 pts, operator ≤10, else pacesetter).
          dynamicByResult: Object.freeze({
            pacesetter: Object.freeze({
              label: "Your result: Pacesetter.",
              text: "You refocused instead of absorbing every ask. That’s leading as a steward of complexity, not a manager of tasks. Keep defending the one outcome that matters most.",
            }),
            operator: Object.freeze({
              label: "Your result: Operator.",
              text: "Safe beat bold, so you left 2X moves on the table. Pick one place you hedged and go bigger: chase a visible win, not consensus.",
            }),
            manager: Object.freeze({
              label: "Your result: Manager.",
              text: "You absorbed the pressure instead of redirecting it, and capacity paid the price. Cut your two lowest-value bets and back the outcome customers would notice.",
            }),
          }),
        }),
      }),
    ]),
  });

  const personaById = new Map(CONFIG.personas.map((persona) => [persona.id, persona]));
  const screenByName = new Map(
    Array.from(document.querySelectorAll("[data-screen]")).map((screen) => [
      screen.dataset.screen,
      screen,
    ]),
  );

  const shell = document.querySelector(".kiosk-shell");
  const personaGrid = document.querySelector("#persona-grid");
  const journeyRunway = document.querySelector("#journey-runway");
  const journeyRoutePath = document.querySelector(".journey-route__base");
  const personaImage = document.querySelector("#persona-image");
  const personaTitle = document.querySelector("#persona-title");
  const personaDescription = document.querySelector("#persona-description");
  const personaScenarioChip = document.querySelector("#persona-scenario-chip");
  const personaScenarioTitle = document.querySelector("#persona-scenario-title");
  const personaScenarioBody = document.querySelector("#persona-scenario-body");
  const personaScenarioDefaults = Object.freeze({
    chip: personaScenarioChip ? personaScenarioChip.textContent : "",
    title: personaScenarioTitle ? personaScenarioTitle.textContent : "",
    body: personaScenarioBody ? personaScenarioBody.textContent.trim() : "",
  });
  const feedbackEyebrow = document.querySelector("#feedback-eyebrow");
  const feedbackTitle = document.querySelector("#feedback-title");
  const feedbackSupport = document.querySelector("#feedback-support");
  const completionReflection = document.querySelector("#completion-reflection");
  const completionRecap = document.querySelector("#completion-recap");
  const completionRecapLead = document.querySelector("#completion-recap-lead");
  const completionRecapList = document.querySelector("#completion-recap-list");
  const completionRecapActions = document.querySelector("#completion-recap-actions");
  const completionRecapBackLabel = document.querySelector("#completion-recap-back-label");
  const completionThanks = document.querySelector("#completion-thanks");
  const feedbackForm = document.querySelector("#feedback-form");
  const feedbackFormContent = document.querySelector("#feedback-form-content");
  const feedbackFormBadge = document.querySelector("#feedback-form-badge");
  const feedbackFormTitle = document.querySelector("#feedback-form-title");
  const feedbackFields = document.querySelector("#feedback-fields");
  const feedbackNotes = document.querySelector("#feedback-notes");
  const feedbackNotesLabel = document.querySelector("#feedback-notes-label");
  const feedbackFormStatus = document.querySelector("#feedback-form-status");
  const feedbackSuccess = document.querySelector("#feedback-success");
  const qualtricsSurvey = document.querySelector("#qualtrics-survey");
  const qualtricsSurveyTitle = document.querySelector("#qualtrics-survey-title");
  const qualtricsSurveyFrame = document.querySelector("#qualtrics-survey-frame");
  const qualtricsSurveyLink = document.querySelector("#qualtrics-survey-link");
  const surveyQr = document.querySelector("#survey-qr");
  const surveyQrLink = document.querySelector("#survey-qr-link");
  const completionReflectionTitle = document.querySelector("#completion-reflection-title");
  const defaultReflectionQuestion = completionReflectionTitle
    ? completionReflectionTitle.textContent.trim()
    : "";
  const experienceVote = document.querySelector("#experience-vote");
  const experienceVoteButtons = document.querySelector("#experience-vote-buttons");
  const experienceVoteThanks = document.querySelector("#experience-vote-thanks");
  const tallyTable = document.querySelector("#tally-table");
  const tallyStatus = document.querySelector("#tally-status");
  const routeStatus = document.querySelector("#route-status");
  const screenStatus = document.querySelector("#screen-status");
  const videoDialog = document.querySelector("#video-dialog");
  const introVideo = document.querySelector("#intro-video");
  const introVideoStatus = document.querySelector("#intro-video-status");
  const feedbackDialog = document.querySelector("#feedback-dialog");
  const tallyDialogEl = document.querySelector("#tally-dialog");
  const dialogs = [videoDialog, feedbackDialog, tallyDialogEl].filter(Boolean);
  const experienceEl = document.querySelector("#experience");
  const attract = document.querySelector("#attract");
  const attractStage = document.querySelector("#attract-stage");
  const attractVideo = document.querySelector("#attract-video");
  const attractCaptionsEl = document.querySelector("#attract-captions");
  const attractMuteButton = document.querySelector(".attract__mute");
  const attractSoundPromptButton = document.querySelector(".attract__sound-prompt");
  const attractSubLines = Array.from(document.querySelectorAll(".attract__enter-sub-line"));
  const videoShortcut = document.querySelector(".journey-shortcut--video");
  const personaOverlay = document.querySelector("#persona-overlay");
  const personaOverlayStage = document.querySelector("#persona-overlay-stage");
  const personaOverlayFrame = document.querySelector("#persona-overlay-frame");
  const personaOverlayPanel = document.querySelector("#persona-overlay-panel");
  const fullscreenToggle = document.querySelector("#fullscreen-toggle");
  const fullscreenToggleLabel = document.querySelector("#fullscreen-toggle-label");

  let activeScreen = "journey";
  let selectedPersona = null;
  let completionFeedbackActive = false;
  let idleTimer = null;
  let attractActive = false;
  let attractTransitionTimer = null;
  let attractLoopTimer = null;
  let attractSubTimer = null;
  let attractSubIndex = 0;
  /** True until the visitor taps "No Sound?" or the Mute button explicitly unmutes. */
  let attractMutedByUser = true;
  /** True once the sound prompt has been actioned; controls which pill is shown. */
  let attractSoundPromptDismissed = false;
  let attractCaptionCues = [];
  let personaOverlayActive = false;
  let personaOverlayCard = null;
  let personaOverlayTimer = null;

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    if (text) {
      element.textContent = text;
    }
    return element;
  }

  // ---- Full screen (booth display) -----------------------------------------
  // On a Webex Board the definitive fix is RoomOS kiosk mode, which serves the
  // URL with no browser chrome at all. This control covers every other way the
  // page gets shown (a laptop driving the panel, an ad-hoc browser session) by
  // letting an operator drop the address bar on the spot. Entering full screen
  // needs a real user gesture, so it cannot be done automatically on load.

  function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function fullscreenAvailable() {
    const root = document.documentElement;
    const enabled = document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? false;
    return Boolean(enabled && (root.requestFullscreen || root.webkitRequestFullscreen));
  }

  function syncFullscreenToggle() {
    if (!fullscreenToggle) {
      return;
    }

    const active = Boolean(getFullscreenElement());
    fullscreenToggle.setAttribute("aria-pressed", String(active));
    fullscreenToggle.setAttribute("aria-label", active ? "Exit full screen" : "Enter full screen");
    fullscreenToggle.title = active ? "Exit full screen" : "Full screen";
    if (fullscreenToggleLabel) {
      fullscreenToggleLabel.textContent = active ? "Exit full screen" : "Full screen";
    }
  }

  async function toggleFullscreen() {
    const root = document.documentElement;

    try {
      if (getFullscreenElement()) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) {
          await exit.call(document);
        }
      } else {
        const request = root.requestFullscreen || root.webkitRequestFullscreen;
        if (request) {
          await request.call(root, { navigationUI: "hide" });
        }
      }
    } catch {
      announce("This display did not allow full screen. Use the browser's own full-screen key.");
    }

    syncFullscreenToggle();
  }

  function configureFullscreenToggle() {
    if (!fullscreenToggle) {
      return;
    }

    // Chrome's --kiosk flag and RoomOS kiosk mode already fill the panel, so
    // showing a redundant control there would only invite a guest to break it.
    const alreadyChromeless =
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.matchMedia("(display-mode: standalone)").matches;

    if (!fullscreenAvailable() || alreadyChromeless) {
      return;
    }

    fullscreenToggle.hidden = false;
    document.addEventListener("fullscreenchange", syncFullscreenToggle);
    document.addEventListener("webkitfullscreenchange", syncFullscreenToggle);
    syncFullscreenToggle();
  }

  function renderPersonaCards() {
    const fragment = document.createDocumentFragment();

    CONFIG.personas.forEach((persona, index) => {
      const button = createElement("button", "persona-card");
      button.type = "button";
      button.dataset.persona = persona.id;
      button.setAttribute("aria-label", `Explore the ${persona.label} persona`);
      button.style.setProperty("--pulse-delay", `${index * 0.82}s`);

      const pulse = createElement("span", "persona-card__pulse");
      pulse.setAttribute("aria-hidden", "true");

      const theme = persona.theme
        ? createElement("span", "persona-card__theme", persona.theme)
        : null;

      const visual = createElement("span", "persona-card__visual");
      const image = document.createElement("img");
      image.src = persona.image;
      image.alt = "";
      image.decoding = "async";
      visual.append(image);

      const copy = createElement("span", "persona-card__copy");
      const prompt = createElement("small", null, persona.prompt);
      const label = createElement("strong", null, persona.label);
      const cue = createElement("span", "persona-card__cue");
      cue.append(
        createElement("span", null, "Open this persona"),
        createElement("span", null, "→"),
      );

      copy.append(label, prompt, cue);
      button.append(pulse, ...(theme ? [theme] : []), visual, copy);

      fragment.append(button);
    });

    personaGrid.replaceChildren(fragment);
  }

  // Runway-light pathway: place thin pills along the SVG route and let CSS pulse
  // their opacity in sequence. Positions are computed in screen space via the
  // path's CTM so they stay aligned under the route's non-uniform stretch.
  const RUNWAY_PILL_COUNT = 42;
  const RUNWAY_SWEEP_MS = 3200;
  let runwayResizeTimer = 0;

  function buildRunway() {
    if (!journeyRunway || !journeyRoutePath) {
      return;
    }

    const ctm = journeyRoutePath.getScreenCTM();
    let total = 0;
    try {
      total = journeyRoutePath.getTotalLength();
    } catch {
      total = 0;
    }

    // The route may not be laid out yet (e.g. hidden breakpoint); retry once.
    if (!ctm || !total) {
      journeyRunway.replaceChildren();
      return;
    }

    const containerRect = journeyRunway.getBoundingClientRect();
    const toScreen = (point) => ({
      x: ctm.a * point.x + ctm.c * point.y + ctm.e,
      y: ctm.b * point.x + ctm.d * point.y + ctm.f,
    });

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < RUNWAY_PILL_COUNT; i += 1) {
      const distance = ((i + 0.5) / RUNWAY_PILL_COUNT) * total;
      const here = toScreen(journeyRoutePath.getPointAtLength(distance));
      const ahead = toScreen(
        journeyRoutePath.getPointAtLength(Math.min(distance + 2, total)),
      );
      const angle = (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI;

      const pill = document.createElement("span");
      pill.className = "journey-runway__pill";
      pill.style.left = `${here.x - containerRect.left}px`;
      pill.style.top = `${here.y - containerRect.top}px`;
      pill.style.setProperty("--angle", `${angle}deg`);
      // Staggered negative delays keep the sweep seamless and flowing start->end.
      pill.style.animationDelay = `${-((RUNWAY_PILL_COUNT - i) / RUNWAY_PILL_COUNT) * RUNWAY_SWEEP_MS}ms`;
      fragment.append(pill);
    }

    journeyRunway.replaceChildren(fragment);
  }

  function scheduleRunwayRebuild() {
    window.clearTimeout(runwayResizeTimer);
    runwayResizeTimer = window.setTimeout(buildRunway, 200);
  }

  function announce(message) {
    screenStatus.textContent = "";
    window.requestAnimationFrame(() => {
      screenStatus.textContent = message;
    });
  }

  function closeDialogs() {
    dialogs.forEach((dialog) => {
      if (dialog.open) {
        dialog.close();
      }
    });
  }

  function resetIntroVideo() {
    if (!introVideo) {
      return;
    }

    introVideo.pause();
    if (introVideo.readyState > HTMLMediaElement.HAVE_NOTHING) {
      introVideo.currentTime = 0;
    }
    introVideoStatus.textContent =
      "Press play when you are ready. Captions will be added when the approved file is available.";
  }

  function openDialog(dialog, announcement) {
    if (!dialog) {
      return;
    }

    closeDialogs();
    dialog.showModal();
    announce(announcement);
  }

  function resetFeedbackForm() {
    feedbackForm.reset();
    feedbackFormContent.hidden = false;
    feedbackSuccess.hidden = true;
    feedbackFormStatus.textContent = "";
    qualtricsSurvey.hidden = true;
    qualtricsSurveyFrame.src = "about:blank";
    qualtricsSurveyLink.href = CONFIG.feedbackSurveys.general;
    if (surveyQr) {
      surveyQr.hidden = true;
    }
    if (surveyQrLink) {
      surveyQrLink.href = CONFIG.skillsStudioChannelUrl;
    }
    feedbackTitle.hidden = false;
    if (completionThanks) {
      completionThanks.hidden = true;
      completionThanks.textContent = "";
    }
  }

  function getFeedbackSurveyUrl(isCompletion) {
    const url = new URL(
      isCompletion ? CONFIG.feedbackSurveys.completion : CONFIG.feedbackSurveys.general,
    );
    url.searchParams.set("source", "gsx-kiosk");
    url.searchParams.set("entry", isCompletion ? "completion" : "leave-feedback");
    if (selectedPersona) {
      url.searchParams.set("persona", selectedPersona.id);
      url.searchParams.set("personaLabel", selectedPersona.label);
    }
    return url.href;
  }

  // ---- Experience thumbs votes (offline tally) ------------------------------
  // The thumbs up/down on each Recap & Finish screen replaces the overall
  // survey. Votes are stored locally in the browser so the booth can total them
  // at the end of the event with no network. Each vote is one timestamped record
  // tagged with the pathway. The operator tally (five taps top-left, or the
  // ?tally=1 URL) reads them back and exports a summary or CSV.
  const VOTE_STORAGE_KEY = "le:experienceVotes:v1";
  const VOTE_LOG_LIMIT = 100_000;
  let experienceVoteSubmitted = false;
  let operatorTapCount = 0;
  let operatorTapTimer = 0;

  function readVoteLog() {
    try {
      const raw = window.localStorage.getItem(VOTE_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function writeVoteLog(log) {
    try {
      window.localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(log));
      return true;
    } catch {
      return false;
    }
  }

  function recordVote(personaId, vote) {
    if (vote !== "up" && vote !== "down") {
      return false;
    }
    const log = readVoteLog();
    log.push({
      p: typeof personaId === "string" && personaId ? personaId : "unknown",
      v: vote,
      t: new Date().toISOString(),
    });
    // Guard against unbounded growth over a multi-day event.
    if (log.length > VOTE_LOG_LIMIT) {
      log.splice(0, log.length - VOTE_LOG_LIMIT);
    }
    return writeVoteLog(log);
  }

  function resetExperienceVote() {
    experienceVoteSubmitted = false;
    if (experienceVoteButtons) {
      experienceVoteButtons.querySelectorAll("button").forEach((btn) => {
        btn.disabled = false;
        btn.classList.remove("is-selected");
      });
    }
    if (experienceVoteThanks) {
      experienceVoteThanks.hidden = true;
    }
  }

  function handleExperienceVote(vote) {
    if (!completionFeedbackActive || experienceVoteSubmitted) {
      return;
    }
    const personaId = selectedPersona ? selectedPersona.id : "unknown";
    recordVote(personaId, vote);
    experienceVoteSubmitted = true;
    if (experienceVoteButtons) {
      experienceVoteButtons.querySelectorAll("button").forEach((btn) => {
        btn.disabled = true;
        btn.classList.toggle("is-selected", btn.dataset.action === `vote-${vote}`);
      });
    }
    if (experienceVoteThanks) {
      experienceVoteThanks.hidden = false;
    }
    announce("Thanks, your feedback was recorded.");
  }

  function personaDisplayName(id) {
    const persona = personaById.get(id);
    if (persona) {
      return persona.label;
    }
    return id === "unknown" ? "Unknown pathway" : id;
  }

  function aggregateVotes(log) {
    const byPersona = new Map();
    let up = 0;
    let down = 0;
    log.forEach((entry) => {
      if (!entry) {
        return;
      }
      const key = typeof entry.p === "string" && entry.p ? entry.p : "unknown";
      const rec = byPersona.get(key) || { up: 0, down: 0 };
      if (entry.v === "up") {
        rec.up += 1;
        up += 1;
      } else if (entry.v === "down") {
        rec.down += 1;
        down += 1;
      }
      byPersona.set(key, rec);
    });
    return { byPersona, up, down, total: up + down };
  }

  function setTallyStatus(message) {
    if (tallyStatus) {
      tallyStatus.textContent = message || "";
    }
  }

  function renderTally() {
    if (!tallyTable) {
      return;
    }
    const agg = aggregateVotes(readVoteLog());
    tallyTable.replaceChildren();

    const makeRow = (cells, variant) => {
      const row = createElement(
        "div",
        `tally-row${variant ? ` tally-row--${variant}` : ""}`,
      );
      row.setAttribute("role", "row");
      cells.forEach((value, index) => {
        const cell = createElement(
          "span",
          `tally-cell${index === 0 ? " tally-cell--label" : ""}`,
          String(value),
        );
        cell.setAttribute("role", variant === "head" ? "columnheader" : "cell");
        row.append(cell);
      });
      return row;
    };

    tallyTable.append(makeRow(["Pathway", "👍", "👎", "Total"], "head"));

    const seen = new Set();
    CONFIG.personas.forEach((persona) => {
      seen.add(persona.id);
      const rec = agg.byPersona.get(persona.id) || { up: 0, down: 0 };
      tallyTable.append(makeRow([persona.label, rec.up, rec.down, rec.up + rec.down]));
    });
    // Any votes tagged before a persona was known land in an extra bucket.
    Array.from(agg.byPersona.keys())
      .filter((key) => !seen.has(key))
      .forEach((key) => {
        const rec = agg.byPersona.get(key);
        tallyTable.append(
          makeRow([personaDisplayName(key), rec.up, rec.down, rec.up + rec.down]),
        );
      });

    tallyTable.append(makeRow(["All pathways", agg.up, agg.down, agg.total], "total"));
  }

  function csvCell(value) {
    const text = String(value == null ? "" : value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function buildVoteCsv() {
    const rows = ["persona_id,pathway,vote,timestamp"];
    readVoteLog().forEach((entry) => {
      const id = entry && typeof entry.p === "string" ? entry.p : "unknown";
      rows.push(
        [csvCell(id), csvCell(personaDisplayName(id)), csvCell(entry.v), csvCell(entry.t)].join(
          ",",
        ),
      );
    });
    return rows.join("\r\n");
  }

  function buildVoteSummary() {
    const agg = aggregateVotes(readVoteLog());
    const lines = ["Leading Edge GSX — thumbs feedback", ""];
    CONFIG.personas.forEach((persona) => {
      const rec = agg.byPersona.get(persona.id) || { up: 0, down: 0 };
      lines.push(`${persona.label}: up ${rec.up} / down ${rec.down}`);
    });
    lines.push("", `All pathways: up ${agg.up} / down ${agg.down} (total ${agg.total})`);
    lines.push(`Exported ${new Date().toLocaleString()}`);
    return lines.join("\n");
  }

  function downloadVoteCsv() {
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    const blob = new Blob([buildVoteCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `gsx-thumbs-votes-${stamp}.csv`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setTallyStatus("CSV downloaded.");
  }

  async function copyVoteSummary() {
    const text = buildVoteSummary();
    try {
      await navigator.clipboard.writeText(text);
      setTallyStatus("Summary copied to the clipboard.");
    } catch {
      setTallyStatus(text);
    }
  }

  function resetVotes() {
    const confirmed = window.confirm(
      "Clear all thumbs vote counts on this device? This cannot be undone.",
    );
    if (!confirmed) {
      return;
    }
    writeVoteLog([]);
    renderTally();
    setTallyStatus("Counts reset.");
  }

  function openTally() {
    renderTally();
    setTallyStatus("");
    openDialog(tallyDialogEl, "Operator feedback tally displayed.");
  }

  function handleOperatorTap() {
    operatorTapCount += 1;
    window.clearTimeout(operatorTapTimer);
    operatorTapTimer = window.setTimeout(() => {
      operatorTapCount = 0;
    }, 2000);
    if (operatorTapCount >= 5) {
      operatorTapCount = 0;
      window.clearTimeout(operatorTapTimer);
      openTally();
    }
  }

  function readRecapResult(persona) {
    if (!persona) {
      return null;
    }
    try {
      const raw = window.sessionStorage.getItem("le:recapResult");
      if (!raw) {
        return null;
      }
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object" || data.personaId !== persona.id) {
        return null;
      }
      return data;
    } catch {
      return null;
    }
  }

  function renderCompletionRecap(persona) {
    if (!completionRecap || !completionRecapLead || !completionRecapList) {
      return;
    }

    const recap = persona && persona.recap;
    completionRecapList.replaceChildren();

    // Offer a "Back" button only when the persona has a live simulation to
    // revisit (IC Value Stick / Director simulation).
    if (completionRecapActions) {
      const canRevisit = Boolean(persona && getSafeCourseUrl(persona));
      completionRecapActions.hidden = !canRevisit;
      if (canRevisit && completionRecapBackLabel) {
        completionRecapBackLabel.textContent = persona.revisitLabel || "Back to the activity";
      }
    }

    if (!recap) {
      completionRecapLead.textContent = "";
      completionRecap.hidden = true;
      return;
    }

    completionRecapLead.textContent = recap.lead || "";

    // Point the reflection prompt at what this pathway actually taught, falling
    // back to the generic question if a persona has none configured.
    if (completionReflectionTitle) {
      completionReflectionTitle.textContent =
        recap.reflectionQuestion || defaultReflectionQuestion;
    }

    // Personalized takeaway first (accentuated), based on the learner's result.
    const result = readRecapResult(persona);
    const dynamic =
      result && recap.dynamicByResult ? recap.dynamicByResult[result.key] : null;
    if (dynamic) {
      const li = document.createElement("li");
      li.classList.add("is-dynamic");
      li.append(createElement("span", "completion-recap__badge", "Personalized"));
      if (dynamic.label) {
        li.append(createElement("strong", null, `${dynamic.label} `));
      }
      li.append(document.createTextNode(dynamic.text));
      completionRecapList.append(li);
    }

    recap.takeaways.forEach((item) => {
      const li = document.createElement("li");
      if (item.label) {
        li.append(createElement("strong", null, `${item.label} `));
      }
      li.append(document.createTextNode(item.text));
      completionRecapList.append(li);
    });

    // Consume the result so a later re-open doesn't reuse a stale value.
    if (result) {
      try {
        window.sessionStorage.removeItem("le:recapResult");
      } catch {
        /* sessionStorage unavailable; ignore. */
      }
    }
  }

  function configureFeedback(isCompletion) {
    completionFeedbackActive = isCompletion;
    resetFeedbackForm();
    feedbackDialog.classList.toggle("is-completion", isCompletion);
    feedbackEyebrow.textContent = isCompletion ? "Your leadership move" : "Share your perspective";
    const thanksMessage =
      selectedPersona != null
        ? `Thanks for exploring the ${selectedPersona.label} persona.`
        : "Thanks for exploring this persona.";
    feedbackTitle.textContent = isCompletion ? thanksMessage : "Help shape what comes next.";
    feedbackTitle.hidden = isCompletion;
    if (completionThanks) {
      completionThanks.hidden = !isCompletion;
      completionThanks.textContent = isCompletion ? thanksMessage : "";
    }
    feedbackSupport.textContent = isCompletion
      ? ""
      : "Use this quick survey to share what is working and what would make the experience stronger.";
    feedbackSupport.hidden = isCompletion;
    completionReflection.hidden = !isCompletion;
    if (completionRecap) {
      completionRecap.hidden = !isCompletion;
      if (isCompletion) {
        renderCompletionRecap(selectedPersona);
      }
    }
    qualtricsSurvey.hidden = isCompletion;
    if (surveyQr) {
      surveyQr.hidden = !isCompletion;
    }
    if (experienceVote) {
      experienceVote.hidden = !isCompletion;
    }
    if (isCompletion) {
      resetExperienceVote();
    }
    feedbackFormContent.hidden = true;
    feedbackForm.setAttribute(
      "aria-label",
      isCompletion ? "Post-learning Qualtrics survey" : "General Qualtrics feedback survey",
    );
    qualtricsSurveyTitle.textContent = isCompletion ? "Post-learning survey" : "Feedback survey";
    qualtricsSurveyFrame.title = isCompletion
      ? "Post-learning feedback survey"
      : "General feedback survey";
    feedbackFormBadge.textContent = isCompletion ? "Reflection" : "Placeholder";
    feedbackFormTitle.textContent = isCompletion ? "Post-learning survey" : "Share your feedback";
    feedbackNotesLabel.textContent = isCompletion
      ? "What leadership move will you make?"
      : "What should we know?";
    feedbackNotesLabel.classList.toggle("visually-hidden", isCompletion);
    feedbackNotes.placeholder = isCompletion
      ? "I will..."
      : "Feedback form integration coming soon";
    feedbackFields.disabled = true;
    const surveyUrl = getFeedbackSurveyUrl(isCompletion);
    if (isCompletion) {
      // The recap QR now points to the Skills Studio channel, not the survey.
      if (surveyQrLink) {
        surveyQrLink.href = CONFIG.skillsStudioChannelUrl;
      }
      qualtricsSurveyFrame.src = "about:blank";
    } else {
      qualtricsSurveyFrame.src = surveyUrl;
      qualtricsSurveyLink.href = surveyUrl;
    }
  }

  function openFeedback(isCompletion = false) {
    configureFeedback(isCompletion);
    openDialog(
      feedbackDialog,
      isCompletion
        ? "Completion reflection and feedback displayed."
        : "General feedback survey displayed.",
    );
  }

  function handleFeedbackSubmit(event) {
    event.preventDefault();
    if (!completionFeedbackActive) {
      return;
    }

    const reflection = feedbackNotes.value.trim();
    const rating = feedbackForm.elements.rating.value;

    if (!reflection) {
      feedbackFormStatus.textContent = "Share your leadership move to continue.";
      feedbackNotes.focus();
      return;
    }

    if (!rating) {
      feedbackFormStatus.textContent = "Choose a usefulness rating to continue.";
      feedbackForm.elements.rating[0].focus();
      return;
    }

    feedbackFormStatus.textContent = "";
    feedbackFields.disabled = true;
    feedbackFormContent.hidden = true;
    feedbackSuccess.hidden = false;
    const successHeading = feedbackSuccess.querySelector("h2");
    successHeading.tabIndex = -1;
    successHeading.focus({ preventScroll: true });
    announce("Reflection complete. Your response was not stored.");
  }

  function focusScreenHeading(screen) {
    const heading = screen.querySelector("h1");
    if (!heading) {
      return;
    }

    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function showScreen(name, options = {}) {
    const target = screenByName.get(name);
    if (!target) {
      return;
    }

    screenByName.forEach((screen, screenName) => {
      const isTarget = screenName === name;
      screen.classList.toggle("is-active", isTarget);
      screen.hidden = !isTarget;
      screen.setAttribute("aria-hidden", String(!isTarget));
    });

    activeScreen = name;
    shell.dataset.activeScreen = name;

    if (options.focus !== false) {
      window.requestAnimationFrame(() => focusScreenHeading(target));
    }

    if (options.announce) {
      announce(options.announce);
    }
  }

  function updatePersonaPreview(persona) {
    selectedPersona = persona;
    personaImage.src = persona.image;
    personaImage.alt = `${persona.label} Cisco character illustration`;
    personaTitle.textContent = persona.label;
    personaDescription.textContent = persona.description;
    const overview = persona.overview || personaScenarioDefaults;
    if (personaScenarioChip) {
      personaScenarioChip.textContent = overview.chip;
    }
    if (personaScenarioTitle) {
      personaScenarioTitle.textContent = overview.title;
    }
    if (personaScenarioBody) {
      personaScenarioBody.textContent = overview.body;
    }
    feedbackTitle.textContent = `Thanks for exploring the ${persona.label} experience.`;
    routeStatus.textContent = "";
  }

  function getSafeCourseUrl(persona, { step } = {}) {
    if (!persona.destination) {
      return null;
    }

    try {
      const url = new URL(persona.destination, window.location.href);
      const isLocalDevelopment =
        url.origin === window.location.origin &&
        (url.hostname === "127.0.0.1" || url.hostname === "localhost");
      const isHttps = url.protocol === "https:" || isLocalDevelopment;
      const isAllowed = CONFIG.allowedCourseOrigins.has(url.origin);
      if (!isHttps || !isAllowed) {
        return null;
      }
      // Deep-link the course to a specific step (used when revisiting the
      // activity from the completion recap). course.js reads the `step` param.
      if (step) {
        url.searchParams.set("step", step);
      }
      url.searchParams.set("v", CONFIG.courseCacheVersion);
      return url;
    } catch {
      return null;
    }
  }

  function getFlyTransform(card) {
    if (!personaOverlayStage || !card) {
      return null;
    }

    const previous = personaOverlayStage.style.transform;
    personaOverlayStage.style.transform = "none";
    const start = personaOverlayStage.getBoundingClientRect();
    personaOverlayStage.style.transform = previous;
    const target = card.getBoundingClientRect();

    if (!start.width || !start.height) {
      return null;
    }

    const scale = Math.min(target.width / start.width, target.height / start.height);
    const translateX = target.left - start.left + (target.width - start.width * scale) / 2;
    const translateY = target.top - start.top + (target.height - start.height * scale) / 2;
    return `translate(${translateX}px, ${translateY}px) scale(${scale})`;
  }

  function finalizePersonaTransition(callback) {
    window.clearTimeout(personaOverlayTimer);
    let done = false;
    const finish = () => {
      if (done) {
        return;
      }
      done = true;
      personaOverlay.removeEventListener("transitionend", onEnd);
      callback();
    };
    const onEnd = (event) => {
      if (event.target === personaOverlay && event.propertyName === "opacity") {
        finish();
      }
    };
    personaOverlay.addEventListener("transitionend", onEnd);
    personaOverlayTimer = window.setTimeout(finish, 720);
  }

  function openPersonaOverlay(persona, card, { step } = {}) {
    if (!personaOverlay || !personaOverlayStage) {
      return;
    }

    personaOverlayActive = true;
    selectedPersona = persona;
    personaOverlayCard = card || personaOverlayCard;
    shell.dataset.personaOpen = "true";
    if (experienceEl) {
      experienceEl.inert = true;
    }

    const courseUrl = getSafeCourseUrl(persona, { step });
    if (persona.destination && courseUrl) {
      personaOverlayStage.dataset.mode = "course";
      personaOverlayPanel.hidden = true;
      personaOverlayFrame.hidden = false;
      personaOverlayFrame.title = `${persona.label} learning experience`;
      personaOverlayStage.setAttribute("aria-label", `${persona.label} learning experience`);
      personaOverlayFrame.src = courseUrl.href;
      announce(`${persona.label} experience opening.`);
    } else {
      personaOverlayStage.dataset.mode = "placeholder";
      personaOverlayFrame.hidden = true;
      personaOverlayFrame.src = "about:blank";
      personaOverlayPanel.hidden = false;
      updatePersonaPreview(persona);
      personaOverlayStage.setAttribute("aria-label", `${persona.label} persona`);
      routeStatus.textContent = persona.destination
        ? "The configured course URL is not on the approved HTTPS origin list."
        : "No live course URL is connected yet. Showing the local demo state.";
      announce(`${persona.label} persona selected. Course placeholder displayed.`);
    }

    personaOverlay.hidden = false;
    personaOverlay.setAttribute("aria-hidden", "false");

    window.clearTimeout(personaOverlayTimer);
    const fly = prefersReducedMotion() ? null : getFlyTransform(personaOverlayCard);
    personaOverlayStage.style.transition = "none";
    personaOverlay.classList.add("is-collapsing");
    if (fly) {
      personaOverlayStage.style.transform = fly;
    }
    // Force reflow so the collapsed/faded starting state commits before animating.
    void personaOverlayStage.offsetWidth;
    personaOverlayStage.style.transition = "";
    personaOverlay.classList.remove("is-collapsing");
    personaOverlayStage.style.transform = "";

    window.requestAnimationFrame(() => {
      personaOverlayStage.focus({ preventScroll: true });
    });

    resetIdleTimer();
  }

  function closePersonaOverlay({ animate = true, toAttract = false } = {}) {
    if (!personaOverlayActive) {
      return;
    }

    personaOverlayActive = false;
    shell.dataset.personaOpen = "false";
    if (experienceEl) {
      experienceEl.inert = false;
    }

    const finish = () => {
      personaOverlay.hidden = true;
      personaOverlay.setAttribute("aria-hidden", "true");
      personaOverlay.classList.remove("is-collapsing");
      personaOverlayStage.style.transition = "";
      personaOverlayStage.style.transform = "";
      personaOverlayFrame.src = "about:blank";
      personaOverlayFrame.hidden = true;
      personaOverlayPanel.hidden = true;
    };

    const fly = animate && !prefersReducedMotion() ? getFlyTransform(personaOverlayCard) : null;
    if (fly) {
      personaOverlayStage.style.transition = "";
      personaOverlayStage.style.transform = fly;
      personaOverlay.classList.add("is-collapsing");
      finalizePersonaTransition(finish);
    } else {
      finish();
    }

    if (!toAttract) {
      if (personaOverlayCard) {
        window.requestAnimationFrame(() => personaOverlayCard.focus({ preventScroll: true }));
      }
      announce("Returned to all leadership personas.");
      resetIdleTimer();
    }
  }

  function selectPersona(personaId, card) {
    const persona = personaById.get(personaId);
    if (!persona) {
      announce("That persona is not available.");
      return;
    }

    personaOverlayCard =
      card || personaGrid.querySelector(`[data-persona="${CSS.escape(personaId)}"]`);
    openPersonaOverlay(persona, personaOverlayCard);
  }

  function removeCompletionQuery() {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("complete")) {
      return;
    }

    url.searchParams.delete("complete");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function returnHome() {
    selectedPersona = null;
    removeCompletionQuery();
    closeDialogs();
    closePersonaOverlay({ animate: false });
    showScreen("journey", {
      announce: "Returned to all leadership personas.",
    });
  }

  function resetIdleTimer() {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      if (attractActive) {
        return;
      }
      goToAttract();
    }, CONFIG.idleTimeoutMs);
  }

  function handleAction(action) {
    switch (action) {
      case "enter-experience":
        exitAttract();
        break;
      case "enable-attract-sound":
        enableAttractSound();
        break;
      case "toggle-attract-mute":
        toggleAttractMute();
        break;
      case "toggle-fullscreen":
        void toggleFullscreen();
        break;
      case "play-video":
        openDialog(videoDialog, "GSX introduction video displayed.");
        break;
      case "leave-feedback":
        openFeedback(false);
        break;
      case "close-dialog":
        closeDialogs();
        break;
      case "back-to-journey":
        closePersonaOverlay({ animate: false });
        showScreen("journey", {
          announce: "Returned to all leadership personas.",
        });
        break;
      case "close-persona":
        closePersonaOverlay();
        break;
      case "continue-feedback":
        if (selectedPersona) {
          const persona = selectedPersona;
          closePersonaOverlay({ animate: false });
          selectedPersona = persona;
          openFeedback(true);
        }
        break;
      case "revisit-activity":
        // From the completion recap, reopen the course overlay straight at the
        // interactive step so the learner can replay the simulation.
        if (selectedPersona && getSafeCourseUrl(selectedPersona)) {
          const persona = selectedPersona;
          const card = personaOverlayCard;
          closeDialogs();
          openPersonaOverlay(persona, card, { step: "activity" });
        }
        break;
      case "return-home":
        returnHome();
        break;
      case "vote-up":
        handleExperienceVote("up");
        break;
      case "vote-down":
        handleExperienceVote("down");
        break;
      case "operator-tap":
        handleOperatorTap();
        break;
      case "tally-copy":
        void copyVoteSummary();
        break;
      case "tally-download":
        downloadVoteCsv();
        break;
      case "tally-reset":
        resetVotes();
        break;
      default:
        break;
    }
  }

  function handleClick(event) {
    const personaButton = event.target.closest("[data-persona]");
    if (personaButton) {
      selectPersona(personaButton.dataset.persona, personaButton);
      return;
    }

    const actionButton = event.target.closest("[data-action]");
    if (actionButton) {
      handleAction(actionButton.dataset.action);
    }
  }

  function handlePointerDown(event) {
    const personaButton = event.target.closest(".persona-card");
    if (!personaButton) {
      return;
    }

    personaButton.classList.add("is-pressed");
    window.setTimeout(() => personaButton.classList.remove("is-pressed"), 240);
  }

  function handlePersonaFrameMessage(event) {
    if (!personaOverlayFrame || event.source !== personaOverlayFrame.contentWindow) {
      return;
    }
    if (event.origin !== window.location.origin) {
      return;
    }

    const data = event.data;
    if (!data || typeof data !== "object") {
      return;
    }

    switch (data.type) {
      case "course:activity":
        resetIdleTimer();
        break;
      case "course:return-home":
        closePersonaOverlay();
        break;
      case "course:complete": {
        const persona =
          (typeof data.personaId === "string" && personaById.get(data.personaId)) ||
          selectedPersona;
        closePersonaOverlay({ animate: false });
        if (persona) {
          selectedPersona = persona;
          updatePersonaPreview(persona);
          openFeedback(true);
        }
        break;
      }
      default:
        break;
    }
  }

  function showCompletionFromQuery() {
    const completedPersonaId = new URLSearchParams(window.location.search).get("complete");
    const persona = completedPersonaId ? personaById.get(completedPersonaId) : null;
    showScreen("journey", { focus: false });

    if (!persona) {
      return false;
    }

    updatePersonaPreview(persona);
    openFeedback(true);
    announce(`${persona.label} learning experience completed. Reflection and feedback displayed.`);
    return true;
  }

  function honorReducedMotion() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!reducedMotion.matches) {
      return;
    }

    const route = document.querySelector(".journey-route");
    if (route && typeof route.pauseAnimations === "function") {
      route.pauseAnimations();
    }
  }

  function configureIntroVideo() {
    if (!introVideo || !CONFIG.introVideoUrl) {
      return;
    }

    const source = introVideo.querySelector("source");
    if (source) {
      source.src = new URL(CONFIG.introVideoUrl, window.location.href).href;
      introVideo.load();
    }

    introVideo.addEventListener("play", resetIdleTimer);
    introVideo.addEventListener("ended", () => {
      introVideoStatus.textContent = "Video complete. Close this window to choose a persona.";
      announce("GSX introduction video complete.");
      resetIdleTimer();
    });
    introVideo.addEventListener("error", () => {
      introVideoStatus.textContent =
        "The introduction video could not load. Close this window and try again.";
      announce("The GSX introduction video could not load.");
    });
    videoDialog?.addEventListener("close", resetIntroVideo);
  }

  function parseVttTimestamp(value) {
    const parts = value.trim().split(":");
    if (parts.length === 3) {
      return Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2]);
    }
    return Number(parts[0]) * 60 + Number(parts[1]);
  }

  function parseWebVtt(source) {
    const cues = [];
    const blocks = source.replace(/\r/g, "").split(/\n\n+/);

    for (const block of blocks) {
      const trimmed = block.trim();
      if (!trimmed || trimmed.startsWith("WEBVTT") || trimmed.startsWith("STYLE")) {
        continue;
      }

      const lines = trimmed.split("\n");
      const timing = lines[0].match(
        /(\d{1,2}:\d{2}(?::\d{2})?\.\d{3})\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?\.\d{3})/,
      );
      if (!timing) {
        continue;
      }

      const text = lines.slice(1).join(" ").trim();
      if (!text) {
        continue;
      }

      cues.push({
        start: parseVttTimestamp(timing[1]),
        end: parseVttTimestamp(timing[2]),
        text,
      });
    }

    return cues;
  }

  async function loadAttractCaptions() {
    const trackEl = attractVideo?.querySelector("track[kind='captions'], track[kind='subtitles']");
    if (!trackEl?.src) {
      return;
    }

    try {
      const response = await fetch(trackEl.src);
      if (!response.ok) {
        return;
      }
      attractCaptionCues = parseWebVtt(await response.text());
      if (trackEl.track) {
        trackEl.track.mode = "hidden";
      }
    } catch {
      attractCaptionCues = [];
    }
  }

  function updateAttractCaptions() {
    if (!attractCaptionsEl || !attractVideo || !attractActive) {
      return;
    }

    const currentTime = attractVideo.currentTime;
    const activeCue = attractCaptionCues.find(
      (cue) => currentTime >= cue.start && currentTime < cue.end,
    );
    attractCaptionsEl.textContent = activeCue?.text ?? "";
  }

  function syncAttractMuteButton() {
    if (!attractMuteButton || !attractVideo) {
      return;
    }

    const isMuted = attractMutedByUser;
    attractMuteButton.setAttribute("aria-pressed", String(isMuted));
    attractMuteButton.setAttribute(
      "aria-label",
      isMuted ? "Unmute welcome video" : "Mute welcome video",
    );
    const label = attractMuteButton.querySelector(".attract__mute-label");
    if (label) {
      label.textContent = isMuted ? "Unmute" : "Mute";
    }
  }

  function applyAttractMuteState() {
    if (!attractVideo) {
      return;
    }

    attractVideo.muted = attractMutedByUser;
    syncAttractMuteButton();
  }

  function tryPlayAttractUnmuted() {
    if (!attractVideo || attractMutedByUser) {
      return Promise.resolve();
    }

    attractVideo.muted = false;
    syncAttractMuteButton();
    return attractVideo.play();
  }

  /** Show the "No Sound?" prompt and hide the Mute/Unmute control. */
  function showAttractSoundPrompt() {
    if (attractSoundPromptButton) {
      attractSoundPromptButton.hidden = false;
    }
    if (attractMuteButton) {
      attractMuteButton.hidden = true;
    }
  }

  /** Hide the "No Sound?" prompt and reveal the persistent Mute/Unmute control. */
  function showAttractMuteControl() {
    if (attractSoundPromptButton) {
      attractSoundPromptButton.hidden = true;
    }
    if (attractMuteButton) {
      attractMuteButton.hidden = false;
    }
  }

  /**
   * Called when a visitor taps the "No Sound?" pill. This click is a direct
   * user gesture, so the browser will allow unmuted playback here even
   * though autoplay-with-sound was never attempted on load.
   */
  function enableAttractSound() {
    if (!attractVideo) {
      return;
    }

    attractSoundPromptDismissed = true;
    attractMutedByUser = false;
    showAttractMuteControl();
    tryPlayAttractUnmuted()?.catch?.(() => {
      /* Still blocked; the Mute control remains available to retry. */
    });
    announce("Welcome video sound enabled.");
  }

  function playAttractVideo() {
    if (!attractVideo) {
      return;
    }

    window.clearTimeout(attractLoopTimer);

    try {
      attractVideo.currentTime = 0;
    } catch {
      /* readyState may be too low to seek yet */
    }

    applyAttractMuteState();

    const startPlayback = () => {
      if (!attractActive || !attractVideo) {
        return;
      }

      attractVideo.play()?.catch?.(() => {
        /* Loop restart after sound was enabled can still be blocked; fall
           back to muted so playback keeps moving and the Mute control can
           recover it. */
        if (!attractVideo.muted) {
          attractVideo.muted = true;
          attractVideo.play()?.catch?.(() => {});
        }
      });
    };

    if (attractVideo.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      startPlayback();
    } else {
      attractVideo.addEventListener("canplay", startPlayback, { once: true });
    }
  }

  function toggleAttractMute() {
    if (!attractVideo) {
      return;
    }

    attractMutedByUser = !attractMutedByUser;
    applyAttractMuteState();

    if (!attractMutedByUser && attractActive) {
      tryPlayAttractUnmuted()?.catch?.(() => {
        /* Leave paused if the browser still blocks audio. */
      });
    }

    announce(attractMutedByUser ? "Welcome video muted." : "Welcome video unmuted.");
  }

  function pauseAttractVideo() {
    window.clearTimeout(attractLoopTimer);
    if (attractVideo) {
      attractVideo.pause();
    }
  }

  function getCollapseTransform() {
    if (!attractStage || !videoShortcut) {
      return null;
    }

    const previous = attractStage.style.transform;
    attractStage.style.transform = "none";
    const start = attractStage.getBoundingClientRect();
    attractStage.style.transform = previous;
    const target = videoShortcut.getBoundingClientRect();

    if (!start.width || !start.height) {
      return null;
    }

    const scale = Math.min(target.width / start.width, target.height / start.height);
    const translateX = target.left - start.left;
    const translateY = target.top - start.top;
    return `translate(${translateX}px, ${translateY}px) scale(${scale})`;
  }

  function finalizeAttractTransition(callback) {
    window.clearTimeout(attractTransitionTimer);
    let done = false;
    const finish = () => {
      if (done) {
        return;
      }
      done = true;
      attract.removeEventListener("transitionend", onEnd);
      callback();
    };
    const onEnd = (event) => {
      if (event.target === attract && event.propertyName === "opacity") {
        finish();
      }
    };
    attract.addEventListener("transitionend", onEnd);
    attractTransitionTimer = window.setTimeout(finish, 720);
  }

  function startAttractSubRotation() {
    if (attractSubLines.length < 2) {
      return;
    }
    window.clearInterval(attractSubTimer);
    // Always begin with the primary hook line.
    attractSubIndex = 0;
    attractSubLines.forEach((line, index) => {
      line.classList.toggle("is-active", index === 0);
    });
    attractSubTimer = window.setInterval(() => {
      attractSubLines[attractSubIndex].classList.remove("is-active");
      attractSubIndex = (attractSubIndex + 1) % attractSubLines.length;
      attractSubLines[attractSubIndex].classList.add("is-active");
    }, CONFIG.attractSubRotateMs);
  }

  function stopAttractSubRotation() {
    window.clearInterval(attractSubTimer);
    attractSubTimer = null;
  }

  function enterAttract({ animate = true } = {}) {
    if (!attract) {
      return;
    }

    attractActive = true;
    shell.dataset.attract = "true";
    // Reset to muted with the "No Sound?" prompt every time attract mode is
    // (re)entered. A fresh loop after inactivity likely means a different
    // visitor is approaching, so we never surprise them with sudden audio.
    attractMutedByUser = true;
    attractSoundPromptDismissed = false;
    showAttractSoundPrompt();
    if (attractCaptionsEl) {
      attractCaptionsEl.textContent = "";
    }
    syncAttractMuteButton();
    if (experienceEl) {
      experienceEl.inert = true;
    }

    window.clearTimeout(attractTransitionTimer);
    attract.hidden = false;
    playAttractVideo();
    startAttractSubRotation();

    if (!animate) {
      attract.classList.remove("is-collapsing");
      attractStage.style.transition = "";
      attractStage.style.transform = "";
      return;
    }

    const collapsed = getCollapseTransform();
    attractStage.style.transition = "none";
    attract.classList.add("is-collapsing");
    if (collapsed) {
      attractStage.style.transform = collapsed;
    }
    // Force reflow so the starting (collapsed) state is committed before animating.
    void attractStage.offsetWidth;
    attractStage.style.transition = "";
    attract.classList.remove("is-collapsing");
    attractStage.style.transform = "";
  }

  function exitAttract() {
    if (!attract || !attractActive) {
      return;
    }

    attractActive = false;
    shell.dataset.attract = "false";
    if (attractCaptionsEl) {
      attractCaptionsEl.textContent = "";
    }
    if (experienceEl) {
      experienceEl.inert = false;
    }

    const collapsed = getCollapseTransform();
    attractStage.style.transition = "";
    if (collapsed) {
      attractStage.style.transform = collapsed;
    }
    attract.classList.add("is-collapsing");

    stopAttractSubRotation();
    finalizeAttractTransition(() => {
      attract.hidden = true;
      attract.classList.remove("is-collapsing");
      attractStage.style.transform = "";
      pauseAttractVideo();
    });

    const journeyScreen = screenByName.get("journey");
    if (journeyScreen) {
      window.requestAnimationFrame(() => focusScreenHeading(journeyScreen));
    }
    announce("Entering the Leading Edge experience. Choose your persona.");
    resetIdleTimer();
  }

  function goToAttract() {
    selectedPersona = null;
    removeCompletionQuery();
    closeDialogs();
    closePersonaOverlay({ animate: false, toAttract: true });
    showScreen("journey", { focus: false });
    enterAttract({ animate: true });
    announce("Returned to the Leading Edge welcome loop after inactivity.");
  }

  function configureAttract() {
    if (!attractVideo) {
      return;
    }

    attractVideo.addEventListener("ended", () => {
      if (!attractActive) {
        return;
      }
      window.clearTimeout(attractLoopTimer);
      attractLoopTimer = window.setTimeout(() => {
        if (attractActive) {
          playAttractVideo();
        }
      }, CONFIG.attractLoopPauseMs);
    });

    attractVideo.addEventListener("error", () => {
      announce("The welcome video could not load.");
    });

    attractVideo.addEventListener("timeupdate", updateAttractCaptions);
    void loadAttractCaptions();
    showAttractSoundPrompt();
    syncAttractMuteButton();
  }

  renderPersonaCards();
  window.requestAnimationFrame(buildRunway);
  document.addEventListener("click", handleClick);
  document.addEventListener("pointerdown", handlePointerDown, { passive: true });
  document.addEventListener("pointerdown", resetIdleTimer, { passive: true });
  document.addEventListener("keydown", resetIdleTimer);
  window.addEventListener("resize", scheduleRunwayRebuild, { passive: true });
  window.addEventListener("load", buildRunway);
  window.addEventListener("message", handlePersonaFrameMessage);
  feedbackForm?.addEventListener("submit", handleFeedbackSubmit);
  feedbackDialog?.addEventListener("close", () => {
    completionFeedbackActive = false;
    feedbackFields.disabled = true;
    resetFeedbackForm();
    removeCompletionQuery();
  });

  function consumePersonasView() {
    const url = new URL(window.location.href);
    if (url.searchParams.get("view") !== "personas") {
      return false;
    }

    url.searchParams.delete("view");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    return true;
  }

  // ?tally=1 opens the operator vote readout directly (useful when a keyboard is
  // available); the URL is scrubbed so a guest never sees it.
  function consumeTallyView() {
    const url = new URL(window.location.href);
    if (url.searchParams.get("tally") !== "1") {
      return false;
    }
    url.searchParams.delete("tally");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    return true;
  }

  const requestedPersonas = consumePersonasView();
  const requestedTally = consumeTallyView();
  const startedInCompletion = showCompletionFromQuery();
  configureIntroVideo();
  configureAttract();
  configureFullscreenToggle();
  honorReducedMotion();
  if (!startedInCompletion && !requestedPersonas) {
    enterAttract({ animate: false });
  } else {
    // Arriving on the persona grid or completion screen: the intro video must
    // stay silent and paused until attract (inactivity) mode is entered.
    pauseAttractVideo();
    if (requestedPersonas && !startedInCompletion) {
      const journeyScreen = screenByName.get("journey");
      if (journeyScreen) {
        window.requestAnimationFrame(() => focusScreenHeading(journeyScreen));
      }
      announce("All leadership personas displayed.");
    }
  }
  resetIdleTimer();
  if (requestedTally) {
    openTally();
  }
})();
