(() => {
  "use strict";

  const CONFIG = Object.freeze({
    idleTimeoutMs: 120_000,
    introVideoUrl: "media/leading-edge-gsx-intro.mp4",
    feedbackSurveys: Object.freeze({
      general: "https://ciscocx.qualtrics.com/jfe/form/SV_ebqub48tVxwyFLg",
      completion: "https://ciscocx.qualtrics.com/jfe/form/SV_5iGFbFto9ZIYKPk",
    }),
    allowedCourseOrigins: new Set([window.location.origin]),
    personas: Object.freeze([
      Object.freeze({
        id: "individual-contributor",
        label: "Individual contributor",
        prompt: "Create and capture value with the Value Stick",
        description:
          "Strengthen the habits, conversations, and decisions that help you lead through your everyday work.",
        image: "visual-assets/personas/individual-contributor.svg",
        destination: "courses/individual-contributor/",
      }),
      Object.freeze({
        id: "people-leader",
        label: "People leader",
        prompt: "Build decision discipline with data, creativity, and strategy",
        description:
          "Explore practical ways to coach, align, and support a team through change and opportunity.",
        image: "visual-assets/personas/people-leader.svg",
        destination: null,
      }),
      Object.freeze({
        id: "aspiring-director",
        label: "Aspiring director",
        prompt: "Lead across the system and deliver through leaders",
        description:
          "Practice connecting priorities, influencing across teams, and leading beyond your immediate scope.",
        image: "visual-assets/personas/aspiring-director.svg",
        destination: null,
      }),
      Object.freeze({
        id: "director",
        label: "Director",
        prompt: "Translate strategy into value-driven execution and sustain performance through change",
        description:
          "Consider how direction, culture, and enterprise-wide choices come together to create lasting impact.",
        image: "visual-assets/personas/director.svg",
        destination: "courses/director/",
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
  const feedbackEyebrow = document.querySelector("#feedback-eyebrow");
  const feedbackTitle = document.querySelector("#feedback-title");
  const feedbackSupport = document.querySelector("#feedback-support");
  const completionReflection = document.querySelector("#completion-reflection");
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
  const routeStatus = document.querySelector("#route-status");
  const screenStatus = document.querySelector("#screen-status");
  const videoDialog = document.querySelector("#video-dialog");
  const introVideo = document.querySelector("#intro-video");
  const introVideoStatus = document.querySelector("#intro-video-status");
  const feedbackDialog = document.querySelector("#feedback-dialog");
  const dialogs = [videoDialog, feedbackDialog].filter(Boolean);

  let activeScreen = "journey";
  let selectedPersona = null;
  let completionFeedbackActive = false;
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
      button.setAttribute("aria-label", `Explore the ${persona.label} persona`);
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
        createElement("span", null, "Open this persona"),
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

  function configureFeedback(isCompletion) {
    completionFeedbackActive = isCompletion;
    resetFeedbackForm();
    feedbackDialog.classList.toggle("is-completion", isCompletion);
    feedbackEyebrow.textContent = isCompletion ? "Your leadership move" : "Share your perspective";
    feedbackTitle.textContent =
      isCompletion && selectedPersona
        ? `Thanks for exploring the ${selectedPersona.label} persona.`
        : "Help shape what comes next.";
    feedbackSupport.textContent = isCompletion
      ? ""
      : "Use this quick survey to share what is working and what would make the experience stronger.";
    feedbackSupport.hidden = isCompletion;
    completionReflection.hidden = !isCompletion;
    qualtricsSurvey.hidden = false;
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
    qualtricsSurveyFrame.src = surveyUrl;
    qualtricsSurveyLink.href = surveyUrl;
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
    feedbackTitle.textContent = `Thanks for exploring the ${persona.label} experience.`;
    routeStatus.textContent = "";
  }

  function getSafeCourseUrl(persona) {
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
      return isHttps && isAllowed ? url : null;
    } catch {
      return null;
    }
  }

  function selectPersona(personaId) {
    const persona = personaById.get(personaId);
    if (!persona) {
      announce("That persona is not available.");
      return;
    }

    updatePersonaPreview(persona);
    const courseUrl = getSafeCourseUrl(persona);

    if (courseUrl) {
      window.location.assign(courseUrl.href);
      return;
    }

    showScreen("persona", {
      announce: `${persona.label} persona selected. Course placeholder displayed.`,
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
      announce: "Returned to all leadership personas.",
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
          announce: "The kiosk reset to all leadership personas after inactivity.",
        });
      }
    }, CONFIG.idleTimeoutMs);
  }

  function handleAction(action) {
    switch (action) {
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
        showScreen("journey", {
          announce: "Returned to all leadership personas.",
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
    announce(`${persona.label} learning experience completed. Reflection and feedback displayed.`);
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

  renderPersonaCards();
  document.addEventListener("click", handleClick);
  document.addEventListener("pointerdown", handlePointerDown, { passive: true });
  document.addEventListener("pointerdown", resetIdleTimer, { passive: true });
  document.addEventListener("keydown", resetIdleTimer);
  feedbackForm?.addEventListener("submit", handleFeedbackSubmit);
  feedbackDialog?.addEventListener("close", () => {
    completionFeedbackActive = false;
    feedbackFields.disabled = true;
    resetFeedbackForm();
    removeCompletionQuery();
  });

  showCompletionFromQuery();
  configureIntroVideo();
  honorReducedMotion();
  resetIdleTimer();
})();
