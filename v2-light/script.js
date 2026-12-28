(() => {
  "use strict";

  /**
   * Ready slot for the final video file.
   * When ready, set `src` to e.g. "assets/diagnostic-video.mp4".
   */
  const VIDEO_CONFIG = {
    src: "",
    type: "video/mp4",
  };

  /**
   * 5-step Polish diagnostic quiz matching the uploaded mockups.
   * Step 1 has two sub-questions on one screen (gender + age).
   */
  const QUIZ_STEPS = [
    {
      type: "profile",
      title: "1. Opowiedz nam trochę o sobie.",
      genders: ["Mężczyzna", "Kobieta"],
      ages: ["18–29 lat", "30–39 lat", "40–49 lat", "50–59 lat", "60 lat i więcej"],
    },
    {
      type: "single",
      key: "awareness",
      title: "2. Jak dobrze znasz rzeczywisty stan swojego zdrowia?",
      options: [
        {
          label: "Regularnie się badam",
          summary: "Regularnie wykonujesz badania kontrolne",
        },
        {
          label: "Znam stan tylko poszczególnych narządów",
          summary: "Znasz stan tylko wybranych narządów",
        },
        {
          label: "Kieruję się samopoczuciem",
          summary: "Kierujesz się dobrym samopoczuciem",
        },
        {
          label: "Chcę dowiedzieć się więcej o stanie swojego organizmu",
          summary: "Chcesz dokładnie sprawdzić stan swojego organizmu",
        },
      ],
    },
    {
      type: "single",
      key: "lastCheckup",
      title: "3. Kiedy ostatnio wykonywałeś kompleksowe badanie całego organizmu?",
      options: [
        { label: "W ciągu ostatniego roku", short: "w ciągu ostatniego roku" },
        { label: "1–3 lata temu", short: "1–3 lata temu" },
        { label: "Ponad 3 lata temu", short: "ponad 3 lata temu" },
        { label: "Nigdy nie wykonywałem pełnego badania", short: "jeszcze nie było" },
      ],
    },
    {
      type: "single",
      key: "interest",
      title: "4. Na jakim etapie zainteresowania diagnostyką jesteś?",
      options: [
        {
          label: "Chcę dowiedzieć się więcej o diagnostyce",
          summary: "Chcesz dowiedzieć się więcej o diagnostyce",
        },
        {
          label: "Rozważam profilaktyczne badanie dla spokoju",
          summary: "Rozważasz profilaktyczne badanie dla spokoju",
        },
        {
          label: "Szukam sprawdzonej kliniki w najbliższym czasie",
          summary: "Szukasz sprawdzonej kliniki na badanie",
        },
        {
          label: "Chcę porównać zakres z tradycyjnymi wizytami",
          summary: "Porównujesz zakres z tradycyjną profilaktyką",
        },
      ],
    },
    {
      type: "single",
      key: "priority",
      title: "5. Co jest dla Ciebie najważniejsze w profilaktyce zdrowotnej?",
      options: [
        { label: "Wczesne wykrycie zmian bez objawów" },
        { label: "Szybkie badanie w jednym miejscu (60 minut)" },
        { label: "Jasny raport i omówienie wyników z lekarzem" },
        { label: "Spokój i pewność, że wszystko jest w porządku" },
      ],
    },
  ];

  const ICONS = {
    user: `<span class="summary-icon-badge" aria-hidden="true"><svg class="summary-icon"><use href="#isax-user" /></svg></span>`,
    heart: `<span class="summary-icon-badge" aria-hidden="true"><svg class="summary-icon"><use href="#isax-heart-tick" /></svg></span>`,
    calendar: `<span class="summary-icon-badge" aria-hidden="true"><svg class="summary-icon"><use href="#isax-calendar-1" /></svg></span>`,
    info: `<span class="summary-icon-badge" aria-hidden="true"><svg class="summary-icon"><use href="#isax-info-circle" /></svg></span>`,
  };

  // Quiz state
  let currentStep = 0;
  const state = {
    gender: null,
    age: null,
    awareness: null,
    lastCheckup: null,
    interest: null,
    priority: null,
  };

  // Views
  const viewIntro = document.getElementById("view-intro");
  const viewQuiz = document.getElementById("view-quiz");
  const viewResult = document.getElementById("view-result");

  // Intro & Video elements
  const startQuizBtn = document.getElementById("start-quiz-btn");
  const videoSlot = document.getElementById("video-slot");
  const diagnosticVideo = document.getElementById("diagnostic-video");
  const videoModal = document.getElementById("video-modal");
  const modalStartQuiz = document.getElementById("modal-start-quiz");

  // Quiz elements
  const quizBackBtn = document.getElementById("quiz-back-btn");
  const quizStepLabel = document.getElementById("quiz-step-label");
  const quizProgressBars = document.getElementById("quiz-progress-bars");
  const quizBody = document.getElementById("quiz-body");
  const quizQuestionEl = document.getElementById("quiz-question");
  const quizContentEl = document.getElementById("quiz-content");
  const quizValidation = document.getElementById("quiz-validation");
  const quizNextBtn = document.getElementById("quiz-next-btn");
  const quizNextLabel = document.getElementById("quiz-next-label");

  // Result & Booking modal elements
  const summaryListEl = document.getElementById("summary-list");
  const resultTitleEl = document.getElementById("result-title");
  const resultSummaryEl = document.getElementById("result-summary");
  const openBookingBtn = document.getElementById("open-booking-btn");
  const restartBtn = document.getElementById("restart-btn");

  const bookingModal = document.getElementById("booking-modal");
  const bookingFormWrap = document.getElementById("booking-form-wrap");
  const leadForm = document.getElementById("lead-form");
  const leadNameInput = document.getElementById("lead-name");
  const leadPhoneInput = document.getElementById("lead-phone");
  const formError = document.getElementById("form-error");
  const formSuccess = document.getElementById("form-success");

  function showView(target) {
    [viewIntro, viewQuiz, viewResult].forEach((view) => {
      const active = view === target;
      view.hidden = !active;
      view.classList.toggle("view--active", active);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== VIDEO SETUP ====================
  function initVideoSlot() {
    if (VIDEO_CONFIG.src) {
      const source = document.createElement("source");
      source.src = VIDEO_CONFIG.src;
      source.type = VIDEO_CONFIG.type;
      diagnosticVideo.appendChild(source);
      diagnosticVideo.hidden = false;
      diagnosticVideo.controls = true;

      const playInline = () => {
        videoSlot.classList.add("is-playing");
        diagnosticVideo.play().catch(() => {});
      };

      videoSlot.addEventListener("click", (e) => {
        if (videoSlot.classList.contains("is-playing")) return;
        e.preventDefault();
        playInline();
      });

      videoSlot.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !videoSlot.classList.contains("is-playing")) {
          e.preventDefault();
          playInline();
        }
      });

      diagnosticVideo.addEventListener("ended", () => {
        videoSlot.classList.remove("is-playing");
      });
      return;
    }

    const openModal = () => { videoModal.hidden = false; };
    const closeModal = () => { videoModal.hidden = true; };

    videoSlot.addEventListener("click", openModal);
    videoSlot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal();
      }
    });

    videoModal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    modalStartQuiz.addEventListener("click", () => {
      closeModal();
      startQuiz();
    });
  }

  // ==================== QUIZ ENGINE ====================
  function isStepValid(stepIdx) {
    const step = QUIZ_STEPS[stepIdx];
    if (step.type === "profile") {
      return state.gender !== null && state.age !== null;
    }
    return state[step.key] !== null;
  }

  function updateNextButtonState() {
    const valid = isStepValid(currentStep);
    quizNextBtn.disabled = !valid;
    quizNextLabel.textContent =
      currentStep === QUIZ_STEPS.length - 1 ? "Zobacz swój wynik" : "Następne pytanie";
    if (valid) quizValidation.hidden = true;
  }

  function updateProgress() {
    const total = QUIZ_STEPS.length;
    quizStepLabel.textContent = `${currentStep + 1}/${total}`;
    const bars = quizProgressBars.querySelectorAll(".seg-bar");
    bars.forEach((bar, i) => {
      bar.classList.toggle("is-done", i < currentStep);
      bar.classList.toggle("is-current", i === currentStep);
    });
  }

  function createOptionButton({ label, selected, tall, onClick }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = tall ? "option-btn option-btn--tall" : "option-btn";
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(selected));
    if (selected) btn.classList.add("is-selected");

    const radio = document.createElement("span");
    radio.className = "option-radio";
    radio.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = label;

    btn.appendChild(radio);
    btn.appendChild(text);
    btn.addEventListener("click", onClick);
    return btn;
  }

  function renderStep(animate = true) {
    const step = QUIZ_STEPS[currentStep];
    updateProgress();
    updateNextButtonState();

    const applyContent = () => {
      quizQuestionEl.textContent = step.title;
      quizContentEl.innerHTML = "";
      quizValidation.hidden = true;

      if (step.type === "profile") {
        // Gender group (2 side-by-side pills)
        const genderGroup = document.createElement("div");
        const genderLabel = document.createElement("p");
        genderLabel.className = "quiz-group-label";
        genderLabel.textContent = "Twoja płeć:";
        const genderGrid = document.createElement("div");
        genderGrid.className = "option-grid-2";
        genderGrid.setAttribute("role", "radiogroup");
        genderGrid.setAttribute("aria-label", "Twoja płeć");

        step.genders.forEach((g) => {
          const btn = createOptionButton({
            label: g,
            selected: state.gender === g,
            tall: false,
            onClick: () => {
              state.gender = g;
              genderGrid.querySelectorAll(".option-btn").forEach((el) => {
                const match = el === btn;
                el.classList.toggle("is-selected", match);
                el.setAttribute("aria-checked", String(match));
              });
              updateNextButtonState();
            },
          });
          genderGrid.appendChild(btn);
        });

        genderGroup.appendChild(genderLabel);
        genderGroup.appendChild(genderGrid);

        // Age group (5 vertical pills)
        const ageGroup = document.createElement("div");
        const ageLabel = document.createElement("p");
        ageLabel.className = "quiz-group-label";
        ageLabel.textContent = "Twój wiek:";
        const ageStack = document.createElement("div");
        ageStack.className = "option-stack";
        ageStack.setAttribute("role", "radiogroup");
        ageStack.setAttribute("aria-label", "Twój wiek");

        step.ages.forEach((age) => {
          const btn = createOptionButton({
            label: age,
            selected: state.age === age,
            tall: false,
            onClick: () => {
              state.age = age;
              ageStack.querySelectorAll(".option-btn").forEach((el) => {
                const match = el === btn;
                el.classList.toggle("is-selected", match);
                el.setAttribute("aria-checked", String(match));
              });
              updateNextButtonState();
            },
          });
          ageStack.appendChild(btn);
        });

        ageGroup.appendChild(ageLabel);
        ageGroup.appendChild(ageStack);

        quizContentEl.appendChild(genderGroup);
        quizContentEl.appendChild(ageGroup);
      } else {
        const stack = document.createElement("div");
        stack.className = "option-stack";
        stack.setAttribute("role", "radiogroup");
        stack.setAttribute("aria-labelledby", "quiz-question");

        step.options.forEach((opt, idx) => {
          const btn = createOptionButton({
            label: opt.label,
            selected: state[step.key] === idx,
            tall: true,
            onClick: () => {
              state[step.key] = idx;
              stack.querySelectorAll(".option-btn").forEach((el) => {
                const match = el === btn;
                el.classList.toggle("is-selected", match);
                el.setAttribute("aria-checked", String(match));
              });
              updateNextButtonState();
            },
          });
          stack.appendChild(btn);
        });

        quizContentEl.appendChild(stack);
      }
    };

    if (!animate) {
      applyContent();
      return;
    }

    quizBody.classList.add("is-switching");
    window.setTimeout(() => {
      applyContent();
      quizBody.classList.remove("is-switching");
    }, 160);
  }

  function startQuiz() {
    currentStep = 0;
    state.gender = null;
    state.age = null;
    state.awareness = null;
    state.lastCheckup = null;
    state.interest = null;
    state.priority = null;
    renderStep(false);
    showView(viewQuiz);
  }

  function handleNext() {
    if (!isStepValid(currentStep)) {
      quizValidation.textContent = "Wybierz odpowiedź, aby przejść dalej.";
      quizValidation.hidden = false;
      return;
    }

    if (currentStep < QUIZ_STEPS.length - 1) {
      currentStep += 1;
      renderStep(true);
    } else {
      renderResults();
      showView(viewResult);
    }
  }

  function renderResults() {
    const awarenessObj = QUIZ_STEPS[1].options[state.awareness ?? 2];
    const checkupObj = QUIZ_STEPS[2].options[state.lastCheckup ?? 2];
    const interestObj = QUIZ_STEPS[3].options[state.interest ?? 0];

    const summaryRows = [
      {
        icon: ICONS.user,
        html: `<strong>Kategoria wiekowa:</strong> ${state.age || "30–39 lat"}${
          state.gender ? ` · ${state.gender}` : ""
        }`,
      },
      {
        icon: ICONS.heart,
        html: awarenessObj.summary,
      },
      {
        icon: ICONS.calendar,
        html: `<strong>Ostatnie pełne badanie:</strong> ${checkupObj.short}`,
      },
      {
        icon: ICONS.info,
        html: interestObj.summary,
      },
    ];

    summaryListEl.innerHTML = summaryRows
      .map(
        (row) => `<li class="summary-row">${row.icon}<span>${row.html}</span></li>`
      )
      .join("");

    if (state.lastCheckup === 0) {
      resultTitleEl.textContent = "Utrzymaj pełną kontrolę nad swoim zdrowiem.";
      resultSummaryEl.textContent =
        "Dbasz o regularną profilaktykę — to świetny nawyk. Kompleksowe badanie ponad 20 narządów z udziałem radiologa i AI pozwoli uzupełnić obraz stanu organizmu.";
    } else if (state.lastCheckup === 1) {
      resultTitleEl.textContent = "Dobry moment na pełne potwierdzenie zdrowia.";
      resultSummaryEl.textContent =
        "Od ostatniego badania minęło już trochę czasu. Jedna 60-minutowa wizyta pozwoli sprawdzić ponad 20 narządów i otrzymać szczegółowy raport medyczny.";
    } else {
      resultTitleEl.textContent = "Czas zaktualizować informacje o swoim zdrowiu.";
      resultSummaryEl.textContent =
        "Zgodnie z Twoimi odpowiedziami od ostatniego kompleksowego badania minęło kilka lat. Omów ze specjalistą możliwość pełnej diagnostyki i jej odpowiedni zakres.";
    }
  }

  // ==================== BOOKING MODAL ====================
  function openBookingModal() {
    bookingFormWrap.hidden = false;
    formSuccess.hidden = true;
    formError.hidden = true;
    bookingModal.hidden = false;
    window.setTimeout(() => leadNameInput.focus(), 60);
  }

  function closeBookingModal() {
    bookingModal.hidden = true;
  }

  // ==================== EVENT BINDINGS ====================
  startQuizBtn.addEventListener("click", startQuiz);
  quizNextBtn.addEventListener("click", handleNext);

  quizBackBtn.addEventListener("click", () => {
    if (currentStep > 0) {
      currentStep -= 1;
      renderStep(true);
    } else {
      showView(viewIntro);
    }
  });

  openBookingBtn.addEventListener("click", openBookingModal);

  bookingModal.querySelectorAll("[data-close-booking]").forEach((el) => {
    el.addEventListener("click", closeBookingModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!videoModal.hidden) videoModal.hidden = true;
      if (!bookingModal.hidden) closeBookingModal();
    }
  });

  leadForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = leadNameInput.value.trim();
    const phone = leadPhoneInput.value.trim();

    if (name.length < 2) {
      formError.textContent = "Podaj proszę swoje imię.";
      formError.hidden = false;
      leadNameInput.focus();
      return;
    }

    if (phone.replace(/\D/g, "").length < 7) {
      formError.textContent = "Podaj poprawny numer telefonu.";
      formError.hidden = false;
      leadPhoneInput.focus();
      return;
    }

    formError.hidden = true;
    bookingFormWrap.hidden = true;
    formSuccess.hidden = false;
  });

  restartBtn.addEventListener("click", () => {
    showView(viewIntro);
  });

  initVideoSlot();
})();
