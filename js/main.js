
/* =========================================================
   HEY, YOU! — MAIN WEBSITE CONTROLLER
========================================================= */

if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

(() => {
    "use strict";

    document.addEventListener("DOMContentLoaded", () => {

        // Always start at the first page after refresh.
        window.scrollTo(0, 0);

        const $ = (selector, parent = document) =>
            parent.querySelector(selector);

        const $$ = (selector, parent = document) =>
            [...parent.querySelectorAll(selector)];

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        function scrollToSection(selector) {
            const section = $(selector);
            if (!section) return;

            section.scrollIntoView({
                behavior: reducedMotion ? "auto" : "smooth",
                block: "start"
            });
        }

        // Brand home button
        const brand = $(".brand");

        if (brand) {
            brand.addEventListener("click", (event) => {
                event.preventDefault();

                window.scrollTo({
                    top: 0,
                    behavior: reducedMotion ? "auto" : "smooth"
                });
            });
        }

        // Start button feedback
        const startButton = $("#startButton");

        if (startButton) {
            startButton.addEventListener("click", () => {
                startButton.classList.add("button-pressed");

                setTimeout(() => {
                    startButton.classList.remove("button-pressed");
                }, 350);
            });
        }

        // Replay button
        const replayButton = $("#replayButton");

        if (replayButton) {
            replayButton.addEventListener("click", () => {
                const quiz = window.HeyYouQuiz;

                if (quiz && typeof quiz.restart === "function") {
                    quiz.restart();
                }
            });
        }

        // Active section tracking
        const sections = $$("main section[id]");

        if ("IntersectionObserver" in window) {
            const sectionObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            document.body.dataset.activeSection =
                                entry.target.id;
                        }
                    });
                },
                { threshold: 0.25 }
            );

            sections.forEach((section) => {
                sectionObserver.observe(section);
            });
        }

        // Stagger observation cards
        $$(".observation-card, .status-card").forEach((card, index) => {
            card.style.transitionDelay =
                `${Math.min(index * 100, 300)}ms`;
        });

        // Image fallback
        $$("img").forEach((image) => {
            image.addEventListener("error", () => {
                const figure = image.closest("figure, .kerala-photo");

                if (figure) {
                    figure.classList.add("image-unavailable");
                }
            });
        });

        // Quiz continue button
        document.addEventListener("click", (event) => {
            const target = event.target;

            if (!(target instanceof Element)) return;

            const continueButton = target.closest(
                "#continueToMessage, [data-go-message]"
            );

            if (continueButton) {
                scrollToSection("#message");
            }
        });

        // Close celebration overlay with Escape
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;

            const overlay = $("#celebrationOverlay");

            if (overlay && !overlay.hidden) {
                overlay.hidden = true;
            }
        });

        // Button press feedback
        $$(".journal-button, .primary-button, .answer-option").forEach(
            (button) => {
                button.addEventListener("pointerdown", () => {
                    button.classList.add("button-pressed");
                });

                ["pointerup", "pointerleave", "pointercancel"].forEach(
                    (eventName) => {
                        button.addEventListener(eventName, () => {
                            button.classList.remove("button-pressed");
                        });
                    }
                );
            }
        );

        // Mobile viewport fix
        function updateViewportHeight() {
            document.documentElement.style.setProperty(
                "--viewport-height",
                `${window.innerHeight}px`
            );
        }

        updateViewportHeight();

        window.addEventListener("resize", updateViewportHeight, {
            passive: true
        });

        // Image lazy loading
        $$("img").forEach((image) => {
            if (!image.hasAttribute("loading")) {
                image.setAttribute("loading", "lazy");
            }
        });

        document.body.classList.add("site-initialized");

        console.info(
            "🌿 Hey, You! — main controller initialized."
        );

    });
})();
