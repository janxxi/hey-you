/* =========================================
   HEY, YOU! — MOBILE-FRIENDLY QUIZ ENGINE
   ========================================= */

(() => {
    "use strict";

    const questions = [
        {
            category: "A LITTLE MEMORY TEST",
            question: "When did we first meet?",
            options: ["December 5", "December 6", "December 7", "December 8"],
            special: true
        },
        {
            category: "GETTING TO KNOW ME",
            question: "What do I enjoy doing most?",
            options: ["Watching movies", "Reading books", "Dancing", "Playing games"],
            answer: 1,
            correct: "YOU ACTUALLY KNOW ME! A book lover, obviously!",
            wrong: "Nope! Try again. Do you even know me? 😂"
        },
        {
            category: "THE IMPORTANT QUESTIONS",
            question: "Coffee or Tea?",
            options: ["Coffee", "Tea", "Both", "Neither"],
            answer: 0,
            correct: "YESSS! Coffee wins!",
            wrong: "Wrong! Are we even friends? ☕"
        },
        {
            category: "PERSONALITY CHECK",
            question: "What kind of person am I?",
            options: ["Always serious", "Always funny", "Both, depending on the situation", "Always quiet"],
            answer: 2,
            correct: "Exactly! It depends on the situation!",
            wrong: "Not quite! There's more than one side to me!"
        },
        {
            category: "A LITTLE HAPPINESS",
            question: "What would make me happiest?",
            options: ["A shopping trip", "A good book", "A long drive", "A new phone"],
            answer: 1,
            correct: "A GOOD BOOK! You got that right!",
            wrong: "Nope! Give me a good book any day!"
        },
        {
            category: "DREAM DESTINATION",
            question: "What do I prefer?",
            options: ["Beaches", "Mountains", "City life", "Deserts"],
            answer: 1,
            correct: "Mountains! Imagine that peaceful view!",
            wrong: "Wrong destination! Try again!"
        },
        {
            category: "FREE-TIME DETECTIVE",
            question: "What am I most likely to do in my free time?",
            options: ["Sleep all day", "Read newspapers", "Scroll Instagram", "Go running"],
            answer: 2,
            correct: "HAHA! Instagram scrolling detected!",
            wrong: "Try again! Think about the phone! 😂"
        },
        {
            category: "LANGUAGE CORNER",
            question: "Which language am I currently trying to learn?",
            options: ["French", "Hindi", "Malayalam", "Spanish"],
            answer: 2,
            correct: "MALAYALAM! Enikku kurachu Malayalam ariyam!",
            wrong: "Ayyo! It's Malayalam! 😂"
        },
        {
            category: "FINAL QUESTION",
            question: "What describes me best?",
            options: ["Curious and creative", "A little funny", "Someone who loves learning", "All of the above"],
            answer: 3,
            correct: "ALL OF THE ABOVE! That's the answer!",
            wrong: "One more try! You know there's more to me!"
        }
    ];

    const $ = id => document.getElementById(id);

    const ui = {
        panel: $("quizPanel"),
        label: $("questionLabel"),
        count: $("questionCount"),
        progress: $("progressFill"),
        content: $("quizContent"),
        question: $("questionText"),
        options: $("answerOptions"),
        dateResponse: $("dateResponse"),
        dateInput: $("meetingDate"),
        dateSubmit: $("submitDate"),
        overlay: $("celebrationOverlay"),
        celebrationIcon: document.querySelector(".celebration-tick"),
        celebrationTitle: $("celebrationTitle"),
        celebrationMessage: $("celebrationMessage"),
        celebrationNext: $("celebrationNext"),
        replay: $("replayButton")
    };

    if (!ui.panel || !ui.options || !ui.question) {
        console.error("HEY YOU Quiz: Required HTML elements were not found.");
        return;
    }

    const state = {
        current: 0,
        score: 0,
        answers: [],
        selectedMeetingDate: "",
        rememberedDate: "",
        locked: false
    };

    let feedback;

    function createFeedback() {
        feedback = document.createElement("p");
        feedback.className = "quiz-feedback";
        feedback.setAttribute("aria-live", "polite");
        ui.options.insertAdjacentElement("afterend", feedback);
    }

    function renderQuestion() {
        const q = questions[state.current];
        if (!q) return;

        state.locked = false;

        ui.label.textContent = q.category;
        ui.count.textContent =
            `${String(state.current + 1).padStart(2, "0")} / 09`;

        ui.progress.style.width =
            `${(state.current / questions.length) * 100}%`;

        ui.question.textContent = q.question;
        ui.options.hidden = false;
        ui.options.replaceChildren();

        ui.dateResponse.hidden = true;
        ui.dateInput.value = "";

        if (feedback) feedback.textContent = "";

        q.options.forEach((option, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "answer-option";
            button.textContent = option;
            button.addEventListener("click", () => handleAnswer(index));
            ui.options.appendChild(button);
        });

        ui.panel.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function handleAnswer(index) {
        if (state.locked) return;

        const q = questions[state.current];
        const buttons = ui.options.querySelectorAll(".answer-option");

        if (q.special) {
            state.selectedMeetingDate = q.options[index];

            buttons.forEach(button => {
                button.disabled = true;
            });

            ui.options.hidden = true;
            ui.dateResponse.hidden = false;
            ui.dateInput.focus();

            return;
        }

        if (index !== q.answer) {
            buttons[index].classList.add("wrong");

            if (feedback) {
                feedback.textContent = q.wrong;
            }

            return;
        }

        state.locked = true;
        state.score++;

        buttons[index].classList.add("correct");

        state.answers[state.current] = {
            question: q.question,
            selected: q.options[index],
            correct: true
        };

        showCelebration(
            "✓",
            "YAYYYYY!",
            q.correct,
            state.current === questions.length - 1
                ? "SEE MY RESULT"
                : "NEXT QUESTION"
        );
    }

    function submitMeetingDate() {
        const typedDate = ui.dateInput.value.trim();

        if (!typedDate) {
            if (feedback) {
                feedback.textContent =
                    "Come on! At least give me your best guess! 😂";
            }
            ui.dateInput.focus();
            return;
        }

        state.rememberedDate = typedDate;

        state.answers[0] = {
            question: questions[0].question,
            selected: state.selectedMeetingDate,
            rememberedDate: typedDate,
            correct: null
        };

        showCelebration(
            "😂",
            "HAHAHA!",
            "Okay! I'll accept your memory. Let's see what else you know!",
            "NEXT QUESTION"
        );
    }

    function showCelebration(icon, title, message, nextLabel) {
        ui.celebrationIcon.textContent = icon;
        ui.celebrationTitle.textContent = title;
        ui.celebrationMessage.textContent = message;
        ui.celebrationNext.textContent = nextLabel;

        ui.overlay.hidden = false;
        ui.overlay.classList.remove("hidden");

        window.HeyYouEffects?.celebrationBurst?.();
    }

    function closeCelebration() {
        ui.overlay.hidden = true;
        ui.overlay.classList.add("hidden");

        if (state.current === questions.length - 1) {
            showResult();
            return;
        }

        state.current++;
        renderQuestion();
    }

    function showResult() {
        ui.label.textContent = "QUIZ COMPLETE";
        ui.count.textContent = "09 / 09";
        ui.progress.style.width = "100%";

        const heading = state.score === 8
            ? "YOU KNOW ME SO WELL!"
            : state.score >= 5
                ? "NOT BAD AT ALL!"
                : "HAHAHA, NICE TRY!";

        const message = state.score === 8
            ? "A perfect score! Okay, you definitely paid attention!"
            : state.score >= 5
                ? "You did pretty well! There's still a little more to discover!"
                : "Well, looks like we still have a lot to learn about each other! 😂";

        ui.content.replaceChildren();

        const result = document.createElement("div");
        result.className = "quiz-result";

        const title = document.createElement("h3");
        title.textContent = heading;

        const score = document.createElement("p");
        score.className = "final-score";
        score.textContent = `${state.score} / 8`;

        const description = document.createElement("p");
        description.textContent = message;

        const note = document.createElement("p");
        note.textContent = "Thanks for playing! Go on, explore the rest of the surprise.";

        result.append(title, score, description, note);
        ui.content.appendChild(result);

        const savedResult = {
            completedAt: new Date().toISOString(),
            score: state.score,
            totalQuestions: 8,
            selectedMeetingDate: state.selectedMeetingDate,
            rememberedDate: state.rememberedDate,
            answers: state.answers
        };

        window.heyYouQuizResult = savedResult;
        console.log("Quiz result:", savedResult);

        if (state.score >= 5) {
            window.HeyYouEffects?.launchConfetti?.(110);
        }
    }

    function resetQuiz() {
        state.current = 0;
        state.score = 0;
        state.answers = [];
        state.selectedMeetingDate = "";
        state.rememberedDate = "";
        state.locked = false;

        ui.overlay.hidden = true;
        ui.overlay.classList.add("hidden");

        ui.content.replaceChildren();

        const question = document.createElement("h3");
        question.id = "questionText";
        question.textContent = questions[0].question;

        const options = document.createElement("div");
        options.id = "answerOptions";
        options.className = "answer-grid";

        const dateResponse = document.createElement("div");
        dateResponse.id = "dateResponse";
        dateResponse.className = "date-response";
        dateResponse.hidden = true;

        const dateText = document.createElement("p");
        dateText.textContent =
            "HAHAHA! 😂 I ALSO DON'T KNOW! If you remember, type the date below!";

        const dateInput = document.createElement("input");
        dateInput.id = "meetingDate";
        dateInput.type = "text";
        dateInput.placeholder = "Type the date here...";
        dateInput.maxLength = 100;

        const dateButton = document.createElement("button");
        dateButton.id = "submitDate";
        dateButton.type = "button";
        dateButton.className = "primary-button";
        dateButton.textContent = "SUBMIT DATE ↗";

        dateResponse.append(dateText, dateInput, dateButton);
        ui.content.append(question, options, dateResponse);

        ui.question = question;
        ui.options = options;
        ui.dateResponse = dateResponse;
        ui.dateInput = dateInput;
        ui.dateSubmit = dateButton;

        createFeedback();
        bindDateSubmit();
        renderQuestion();
    }

    function bindDateSubmit() {
        ui.dateSubmit.addEventListener("click", submitMeetingDate);

        ui.dateInput.addEventListener("keydown", event => {
            if (event.key === "Enter") submitMeetingDate();
        });
    }

    function bindReplay() {
        ui.replay?.addEventListener("click", () => {
            resetQuiz();
            document.getElementById("welcome")?.scrollIntoView({
                behavior: "smooth"
            });
        });
    }

    function initialize() {
        createFeedback();
        bindDateSubmit();

        ui.celebrationNext.addEventListener("click", closeCelebration);
        bindReplay();

        renderQuestion();

        window.HeyYouQuiz = {
            reset: resetQuiz,
            getResult: () => window.heyYouQuizResult || null
        };
    }

    initialize();
})();
