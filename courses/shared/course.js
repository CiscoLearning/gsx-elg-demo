(() => {
  "use strict";

  const IDLE_TIMEOUT_MS = 240_000;
  const shell = document.querySelector("[data-course-shell]");
  const status = document.querySelector("#course-status");
  const steps = new Map(
    Array.from(document.querySelectorAll("[data-course-step]")).map((step) => [
      step.dataset.courseStep,
      step,
    ]),
  );
  const frames = Array.from(document.querySelectorAll(".course-frame"));
  const videos = Array.from(document.querySelectorAll("video"));
  const stepperItems = Array.from(document.querySelectorAll(".course-stepper__item"));
  const stepOrder = stepperItems.map((item) => item.dataset.step);

  let activeStep = shell?.dataset.initialStep || steps.keys().next().value;

  // Allow the home page to deep-link straight to a step — e.g. when a learner
  // chooses "Back to the activity" from the completion recap and wants to
  // revisit the interactive. `?step=activity` maps to the final (interactive)
  // step; a specific step name is honored when it exists.
  try {
    const requestedStep = new URLSearchParams(window.location.search).get("step");
    if (requestedStep) {
      if (steps.has(requestedStep)) {
        activeStep = requestedStep;
      } else if (requestedStep === "activity" && stepOrder.length) {
        activeStep = stepOrder[stepOrder.length - 1];
      }
    }
  } catch {
    /* Malformed URL params; fall back to the default initial step. */
  }

  let idleTimer = null;
  let autoplayTimer = null;

  // When the course is opened inside the home kiosk overlay it runs in an
  // iframe. In that case we hand navigation (close / completion / idle) back to
  // the parent window via postMessage instead of navigating this frame.
  const embedded = window.self !== window.top;
  const homeOrigin = window.location.origin;
  const personaId = (() => {
    try {
      return new URL(shell?.dataset.completionUrl || "", window.location.href).searchParams.get(
        "complete",
      );
    } catch {
      return null;
    }
  })();

  function postToParent(message) {
    if (!embedded) {
      return;
    }
    try {
      window.parent.postMessage(message, homeOrigin);
    } catch {
      /* Parent is unavailable; ignore. */
    }
  }

  function announce(message) {
    if (!status) {
      return;
    }

    status.textContent = "";
    window.requestAnimationFrame(() => {
      status.textContent = message;
    });
  }

  function getSafeLocalUrl(path) {
    try {
      const url = new URL(path, window.location.href);
      return url.origin === window.location.origin ? url : null;
    } catch {
      return null;
    }
  }

  function navigateLocal(path) {
    const url = getSafeLocalUrl(path);
    if (!url) {
      announce("This destination is not available.");
      return;
    }

    window.location.assign(url.href);
  }

  function pauseVideos() {
    videos.forEach((video) => video.pause());
  }

  function cancelScheduledAutoplay() {
    window.clearTimeout(autoplayTimer);
    autoplayTimer = null;
  }

  function playVideo(video) {
    // Browsers block unmuted autoplay without a user gesture. Attempt sound-on
    // playback first, then fall back to muted so the intro still starts.
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(() => {
        video.muted = true;
        const mutedAttempt = video.play();
        if (mutedAttempt && typeof mutedAttempt.catch === "function") {
          mutedAttempt.catch(() => {});
        }
      });
    }
  }

  function scheduleAutoplay(step) {
    cancelScheduledAutoplay();
    const delay = Number.parseInt(step.dataset.autoplayDelay || "", 10);
    if (!Number.isFinite(delay)) {
      return;
    }

    const video = step.querySelector("video");
    if (!video) {
      return;
    }

    autoplayTimer = window.setTimeout(() => {
      autoplayTimer = null;
      if (!step.hidden) {
        playVideo(video);
      }
    }, delay);
  }

  function updateStepper(name) {
    if (!stepperItems.length) {
      return;
    }

    const currentIndex = stepOrder.indexOf(name);
    stepperItems.forEach((item, index) => {
      const isCurrent = index === currentIndex;
      const isComplete = currentIndex > -1 && index < currentIndex;
      item.classList.toggle("is-current", isCurrent);
      item.classList.toggle("is-complete", isComplete);
      if (isCurrent) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function focusStep(step) {
    const heading = step.querySelector("h1, h2");
    if (!heading) {
      return;
    }

    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function showStep(name) {
    const target = steps.get(name);
    if (!target) {
      announce("That part of the experience is not available.");
      return;
    }

    pauseVideos();
    cancelScheduledAutoplay();
    steps.forEach((step, stepName) => {
      const isTarget = stepName === name;
      step.hidden = !isTarget;
      step.setAttribute("aria-hidden", String(!isTarget));
    });

    activeStep = name;
    shell.dataset.activeStep = name;
    updateStepper(name);
    window.scrollTo({ top: 0, behavior: "auto" });
    window.requestAnimationFrame(() => focusStep(target));
    announce(`${target.dataset.stepLabel || name} displayed.`);
    scheduleAutoplay(target);
  }

  function resetIdleTimer() {
    if (embedded) {
      postToParent({ type: "course:activity" });
    }
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      const hasPlayingVideo = videos.some((video) => !video.paused && !video.ended);
      if (hasPlayingVideo) {
        resetIdleTimer();
        return;
      }

      pauseVideos();
      if (embedded) {
        postToParent({ type: "course:return-home" });
        return;
      }
      navigateLocal(shell.dataset.homeUrl);
    }, IDLE_TIMEOUT_MS);
  }

  function handleAction(actionButton) {
    const action = actionButton.dataset.action;

    switch (action) {
      case "show-step":
        showStep(actionButton.dataset.targetStep);
        break;
      case "complete-course":
        pauseVideos();
        if (embedded) {
          postToParent({ type: "course:complete", personaId });
          break;
        }
        navigateLocal(shell.dataset.completionUrl);
        break;
      case "return-home": {
        pauseVideos();
        if (embedded) {
          postToParent({ type: "course:return-home" });
          break;
        }
        const homeUrl = getSafeLocalUrl(shell.dataset.homeUrl);
        if (homeUrl) {
          // Signal the landing page to open the persona grid directly
          // instead of restarting the inactivity intro loop.
          homeUrl.searchParams.set("view", "personas");
          window.location.assign(homeUrl.href);
        } else {
          navigateLocal(shell.dataset.homeUrl);
        }
        break;
      }
      default:
        break;
    }
  }

  function handleClick(event) {
    const actionButton = event.target.closest("[data-action]");
    if (actionButton) {
      event.preventDefault();
      handleAction(actionButton);
      return;
    }

  }

  function handleFrameMessage(event) {
    const matchingFrame = frames.find((frame) => frame.contentWindow === event.source);
    if (!matchingFrame || !event.data || typeof event.data !== "object") {
      return;
    }

    if (event.data.type === "course:activity") {
      resetIdleTimer();
    }

    if (event.data.type === "course:value-result") {
      // Persist the learner's activity result so the home recap can render a
      // personalized takeaway. sessionStorage is shared with the same-origin
      // home page (both embedded and standalone completion flows).
      try {
        const allowedKeys = [
          // IC · Value Stick zones
          "highWtpLowWts",
          "highWtpHighWts",
          "lowWtpLowWts",
          "lowWtpHighWts",
          "balanced",
          // Director · Pacesetter Simulation tiers
          "manager",
          "operator",
          "pacesetter",
          // People Leader · Instinct Audit defaults
          "decisive",
          "analytical",
          "escalating",
          "absorbing",
          "deferring",
          // Aspiring Director · Inbox outcome (cleared, or the trap sprung)
          "playerCoach",
          "savior",
          "avoidance",
          "complacency",
          "friend",
          "stress",
        ];
        const key = allowedKeys.includes(event.data.key) ? event.data.key : null;
        if (key && personaId) {
          window.sessionStorage.setItem(
            "le:recapResult",
            JSON.stringify({ personaId, key, ts: Date.now() }),
          );
        }
      } catch {
        /* sessionStorage unavailable; personalization is best-effort. */
      }
      resetIdleTimer();
    }

    if (event.data.type === "course:interactive-complete") {
      resetIdleTimer();
      announce("Interactive complete. Choose Finish experience when you are ready.");
    }
  }

  function configureMedia() {
    videos.forEach((video) => {
      video.addEventListener("play", resetIdleTimer);
      video.addEventListener("ended", () => {
        resetIdleTimer();
        announce("Video complete. Continue when you are ready.");
      });
      video.addEventListener("error", () => {
        announce("The video could not load. You can continue to the interactive.");
      });
    });

    frames.forEach((frame) => {
      frame.addEventListener("load", () => {
        const step = frame.closest("[data-course-step]");
        if (step && !step.hidden) {
          announce(`${frame.title} ready.`);
        }
      });
    });
  }

  if (!shell || !steps.size) {
    return;
  }

  document.addEventListener("click", handleClick);
  document.addEventListener("pointerdown", resetIdleTimer, { passive: true });
  document.addEventListener("keydown", resetIdleTimer);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearTimeout(idleTimer);
      cancelScheduledAutoplay();
    } else {
      resetIdleTimer();
    }
  });
  window.addEventListener("message", handleFrameMessage);

  configureMedia();
  showStep(activeStep);
  resetIdleTimer();
})();
