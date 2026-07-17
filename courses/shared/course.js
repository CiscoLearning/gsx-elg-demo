(() => {
  "use strict";

  const IDLE_TIMEOUT_MS = 120_000;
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

  let activeStep = shell?.dataset.initialStep || steps.keys().next().value;
  let idleTimer = null;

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

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return "--:--";
    }

    const wholeSeconds = Math.floor(seconds);
    const minutes = Math.floor(wholeSeconds / 60);
    const remainder = String(wholeSeconds % 60).padStart(2, "0");
    return `${minutes}:${remainder}`;
  }

  function configureSeekControls(video, index) {
    const controls = document.createElement("div");
    controls.className = "course-video-seek";
    controls.setAttribute("aria-label", "Video seek controls");

    const backButton = document.createElement("button");
    backButton.className = "course-video-seek__button";
    backButton.type = "button";
    backButton.textContent = "−15s";
    backButton.setAttribute("aria-label", "Skip back 15 seconds");

    const scrubber = document.createElement("input");
    scrubber.className = "course-video-seek__range";
    scrubber.id = `course-video-position-${index}`;
    scrubber.type = "range";
    scrubber.min = "0";
    scrubber.max = "1000";
    scrubber.step = "1";
    scrubber.value = "0";
    scrubber.disabled = true;
    scrubber.setAttribute("aria-label", "Video position");

    const time = document.createElement("output");
    time.className = "course-video-seek__time";
    time.htmlFor = scrubber.id;
    time.textContent = "0:00 / --:--";

    const forwardButton = document.createElement("button");
    forwardButton.className = "course-video-seek__button";
    forwardButton.type = "button";
    forwardButton.textContent = "+15s";
    forwardButton.setAttribute("aria-label", "Skip forward 15 seconds");

    controls.append(backButton, scrubber, time, forwardButton);
    video.insertAdjacentElement("afterend", controls);

    function syncControls() {
      const hasDuration = Number.isFinite(video.duration) && video.duration > 0;
      scrubber.disabled = !hasDuration;
      scrubber.value = hasDuration
        ? String(Math.round((video.currentTime / video.duration) * 1000))
        : "0";
      scrubber.setAttribute(
        "aria-valuetext",
        `${formatTime(video.currentTime)} of ${formatTime(video.duration)}`,
      );
      time.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
    }

    function skipBy(seconds) {
      if (video.readyState < HTMLMediaElement.HAVE_METADATA) {
        return;
      }

      const targetTime = Math.max(video.currentTime + seconds, 0);
      video.currentTime = Number.isFinite(video.duration)
        ? Math.min(targetTime, video.duration)
        : targetTime;
      syncControls();
      resetIdleTimer();
      announce(seconds > 0 ? "Skipped forward 15 seconds." : "Skipped back 15 seconds.");
    }

    backButton.addEventListener("click", () => skipBy(-15));
    forwardButton.addEventListener("click", () => skipBy(15));
    scrubber.addEventListener("input", () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }

      video.currentTime = (Number(scrubber.value) / 1000) * video.duration;
      syncControls();
      resetIdleTimer();
    });

    video.addEventListener("loadedmetadata", syncControls);
    video.addEventListener("durationchange", syncControls);
    video.addEventListener("timeupdate", syncControls);
    syncControls();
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
    steps.forEach((step, stepName) => {
      const isTarget = stepName === name;
      step.hidden = !isTarget;
      step.setAttribute("aria-hidden", String(!isTarget));
    });

    activeStep = name;
    shell.dataset.activeStep = name;
    window.scrollTo({ top: 0, behavior: "auto" });
    window.requestAnimationFrame(() => focusStep(target));
    announce(`${target.dataset.stepLabel || name} displayed.`);
  }

  function resetIdleTimer() {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      const hasPlayingVideo = videos.some((video) => !video.paused && !video.ended);
      if (hasPlayingVideo) {
        resetIdleTimer();
        return;
      }

      pauseVideos();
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
        navigateLocal(shell.dataset.completionUrl);
        break;
      case "return-home":
        pauseVideos();
        navigateLocal(shell.dataset.homeUrl);
        break;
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

    if (event.data.type === "course:interactive-complete") {
      resetIdleTimer();
      announce("Interactive complete. Choose Finish experience when you are ready.");
    }
  }

  function configureMedia() {
    videos.forEach((video, index) => {
      configureSeekControls(video, index);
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
    } else {
      resetIdleTimer();
    }
  });
  window.addEventListener("message", handleFrameMessage);

  configureMedia();
  showStep(activeStep);
  resetIdleTimer();
})();
