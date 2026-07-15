(() => {
  "use strict";

  const CONFIG = Object.freeze({
    idleTimeoutMs: 120_000,
    introVideoUrl: null,
    allowedCourseOrigins: new Set(),
    personas: Object.freeze([
      Object.freeze({
        id: "individual-contributor",
        label: "Individual contributor",
        prompt: "Build influence from where you are",
        description:
          "Strengthen the habits, conversations, and decisions that help you lead through your everyday work.",
        image: "visual-assets/personas/individual-contributor.svg",
        destination: null,
      }),
      Object.freeze({
        id: "people-leader",
        label: "People leader",
        prompt: "Create the conditions for others to thrive",
        description:
          "Explore practical ways to coach, align, and support a team through change and opportunity.",
        image: "visual-assets/personas/people-leader.svg",
        destination: null,
      }),
      Object.freeze({
        id: "aspiring-director",
        label: "Aspiring director",
        prompt: "Expand your strategic perspective",
        description:
          "Practice connecting priorities, influencing across teams, and leading beyond your immediate scope.",
        image: "visual-assets/personas/aspiring-director.svg",
        destination: null,
      }),
      Object.freeze({
        id: "director",
        label: "Director",
        prompt: "Lead the system, not just the moment",
        description:
          "Consider how direction, culture, and enterprise-wide choices come together to create lasting impact.",
        image: "visual-assets/personas/director.svg",
        destination: null,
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
  const personaImage = document.querySelector("#persona-image");
  const personaTitle = document.querySelector("#persona-title");
  const personaDescription = document.querySelector("#persona-description");
  const feedbackTitle = document.querySelector("#feedback-title");
  const routeStatus = document.querySelector("#route-status");
  const screenStatus = document.querySelector("#screen-status");
  const videoDialog = document.querySelector("#video-dialog");
  const feedbackDialog = document.querySelector("#feedback-dialog");
  const dialogs = [videoDialog, feedbackDialog].filter(Boolean);

  let activeScreen = "journey";
  let selectedPersona = null;
  let idleTimer = null;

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

  function renderPersonaCards() {
    const fragment = document.createDocumentFragment();

    CONFIG.personas.forEach((persona, index) => {
      const button = createElement("button", "persona-card");
      button.type = "button";
      button.dataset.persona = persona.id;
      button.setAttribute("aria-label", `Explore the ${persona.label} learning path`);
      button.style.setProperty("--pulse-delay", `${index * 0.82}s`);

      const pulse = createElement("span", "persona-card__pulse");
      pulse.setAttribute("aria-hidden", "true");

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
        createElement("span", null, "Open this path"),
        createElement("span", null, "→"),
      );

      copy.append(prompt, label, cue);
      button.append(pulse, visual, copy);
      fragment.append(button);
    });

    personaGrid.replaceChildren(fragment);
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

  function openDialog(dialog, announcement) {
    if (!dialog) {
      return;
    }

    closeDialogs();
    dialog.showModal();
    announce(announcement);
  }

  function openFeedback(isCompletion = false) {
    feedbackTitle.textContent =
      isCompletion && selectedPersona
        ? `Thanks for exploring the ${selectedPersona.label} path.`
        : "Help shape what comes next.";
    openDialog(feedbackDialog, "Feedback placeholder displayed.");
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
    feedbackTitle.textContent = `Thanks for exploring the ${persona.label} path.`;
    routeStatus.textContent = "";
  }

  function getSafeCourseUrl(persona) {
    if (!persona.destination) {
      return null;
    }

    try {
      const url = new URL(persona.destination);
      const isHttps = url.protocol === "https:";
      const isAllowed = CONFIG.allowedCourseOrigins.has(url.origin);
      return isHttps && isAllowed ? url : null;
    } catch {
      return null;
    }
  }

  function selectPersona(personaId) {
    const persona = personaById.get(personaId);
    if (!persona) {
      announce("That learning path is not available.");
      return;
    }

    updatePersonaPreview(persona);
    const courseUrl = getSafeCourseUrl(persona);

    if (courseUrl) {
      window.location.assign(courseUrl.href);
      return;
    }

    showScreen("persona", {
      announce: `${persona.label} path selected. Course placeholder displayed.`,
    });

    routeStatus.textContent = persona.destination
      ? "The configured course URL is not on the approved HTTPS origin list."
      : "No live course URL is connected yet. Showing the local demo state.";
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
    showScreen("journey", {
      announce: "Returned to all leadership paths.",
    });
  }

  function resetIdleTimer() {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      const hasOpenDialog = dialogs.some((dialog) => dialog.open);
      if (activeScreen !== "journey" || hasOpenDialog) {
        selectedPersona = null;
        removeCompletionQuery();
        closeDialogs();
        showScreen("journey", {
          focus: false,
          announce: "The kiosk reset to all leadership paths after inactivity.",
        });
      }
    }, CONFIG.idleTimeoutMs);
  }

  function handleAction(action) {
    switch (action) {
      case "play-video":
        openDialog(videoDialog, "Intro video placeholder displayed.");
        break;
      case "leave-feedback":
        openFeedback(false);
        break;
      case "close-dialog":
        closeDialogs();
        break;
      case "back-to-journey":
        showScreen("journey", {
          announce: "Returned to all leadership paths.",
        });
        break;
      case "continue-feedback":
        if (selectedPersona) {
          showScreen("journey", { focus: false });
          openFeedback(true);
        }
        break;
      case "return-home":
        returnHome();
        break;
      default:
        break;
    }
  }

  function handleClick(event) {
    const personaButton = event.target.closest("[data-persona]");
    if (personaButton) {
      selectPersona(personaButton.dataset.persona);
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

  function showCompletionFromQuery() {
    const completedPersonaId = new URLSearchParams(window.location.search).get("complete");
    const persona = completedPersonaId ? personaById.get(completedPersonaId) : null;
    showScreen("journey", { focus: false });

    if (!persona) {
      return;
    }

    updatePersonaPreview(persona);
    openFeedback(true);
    announce(`${persona.label} learning path completed. Feedback placeholder displayed.`);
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

  renderPersonaCards();
  document.addEventListener("click", handleClick);
  document.addEventListener("pointerdown", handlePointerDown, { passive: true });
  document.addEventListener("pointerdown", resetIdleTimer, { passive: true });
  document.addEventListener("keydown", resetIdleTimer);
  feedbackDialog?.addEventListener("close", removeCompletionQuery);

  showCompletionFromQuery();
  honorReducedMotion();
  resetIdleTimer();
})();
