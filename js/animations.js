
/* =========================================================
   HEY, YOU! — VINTAGE BOTANICAL ANIMATION ENGINE
   Sage • Sandalwood • Paper • Little Surprises
========================================================= */

(() => {
    "use strict";

    document.addEventListener("DOMContentLoaded", () => {

        const $ = (selector, parent = document) =>
            parent.querySelector(selector);

        const $$ = (selector, parent = document) =>
            [...parent.querySelectorAll(selector)];

        const prefersReducedMotion =
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const isMobile = window.matchMedia("(max-width: 700px)").matches;

        const body = document.body;
        const envelope = $("#envelope");
        const openEnvelopeButton = $("[data-open-envelope]");
        const startButton = $("#startButton");
        const replayButton = $("#replayButton");
        const celebrationOverlay = $("#celebrationOverlay");
        const celebrationNext = $("#celebrationNext");

        let envelopeOpened = false;
        let confettiActive = false;
        let scrollTicking = false;

        /* -------------------------------------------------
           1. PAGE ENTRANCE
        ------------------------------------------------- */

        body.classList.add("page-ready", "animations-loaded");

        window.addEventListener("load", () => {
            body.classList.add("fully-loaded");
        });

        /* -------------------------------------------------
           2. FLOATING BOTANICAL DECORATIONS
        ------------------------------------------------- */

        function createBotanicalDecorations() {
            const container = $("#floatingDecorations");

            if (!container || prefersReducedMotion) return;

            container.innerHTML = "";

            const decorations = [
                "✿", "❀", "✧", "❋", "❁",
                "·", "✦", "❃", "✾", "☘"
            ];

            const amount = isMobile ? 12 : 24;

            for (let i = 0; i < amount; i++) {
                const decoration = document.createElement("span");

                decoration.className = "floating-botanical";
                decoration.textContent =
                    decorations[Math.floor(Math.random() * decorations.length)];

                decoration.style.left = `${Math.random() * 100}%`;
                decoration.style.top = `${Math.random() * 100}%`;
                decoration.style.setProperty(
                    "--float-duration",
                    `${10 + Math.random() * 16}s`
                );
                decoration.style.setProperty(
                    "--float-delay",
                    `${Math.random() * -20}s`
                );
                decoration.style.setProperty(
                    "--float-distance",
                    `${20 + Math.random() * 55}px`
                );
                decoration.style.setProperty(
                    "--float-rotation",
                    `${Math.random() * 90 - 45}deg`
                );

                container.appendChild(decoration);
            }
        }

        createBotanicalDecorations();

        /* -------------------------------------------------
           3. ENVELOPE OPENING EXPERIENCE
        ------------------------------------------------- */

        function openEnvelope() {
            if (envelopeOpened) return;

            envelopeOpened = true;

            if (envelope) {
                envelope.classList.add("is-opening");

                window.setTimeout(() => {
                    envelope.classList.add("is-open");
                }, 500);
            }

            if (openEnvelopeButton) {
                openEnvelopeButton.classList.add("seal-opening");
                openEnvelopeButton.setAttribute("aria-expanded", "true");
            }

            createSparkles(
                window.innerWidth / 2,
                window.innerHeight * 0.48,
                16
            );

            window.setTimeout(() => {
                body.classList.add("letter-revealed");
            }, 800);
        }

        if (openEnvelopeButton) {
            openEnvelopeButton.addEventListener("click", openEnvelope);
        }

        if (startButton) {
            startButton.addEventListener("click", () => {
                openEnvelope();

                window.setTimeout(() => {
                    const intro = $("#intro");

                    if (intro) {
                        intro.scrollIntoView({
                            behavior: prefersReducedMotion ? "auto" : "smooth",
                            block: "start"
                        });
                    }
                }, 250);
            });
        }

        /* -------------------------------------------------
           4. SCROLL REVEAL — JOURNAL PAGE EFFECT
        ------------------------------------------------- */

        const revealElements = $$(
            [
                "[data-reveal]",
                ".reveal",
                ".journal-page",
                ".kerala-photo",
                ".observation-card",
                ".status-card",
                ".kerala-mini-gallery figure",
                ".message-ornament",
                ".goodbye-flower"
            ].join(",")
        );

        if ("IntersectionObserver" in window && !prefersReducedMotion) {
            const revealObserver = new IntersectionObserver(
                (entries, observer) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;

                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    });
                },
                {
                    threshold: 0.12,
                    rootMargin: "0px 0px -45px 0px"
                }
            );

            revealElements.forEach((element, index) => {
                if (element.closest(".hero")) {
                    element.classList.add("visible");
                    return;
                }

                element.style.setProperty(
                    "--reveal-delay",
                    `${Math.min(index % 5, 4) * 100}ms`
                );

                revealObserver.observe(element);
            });
        } else {
            revealElements.forEach((element) => {
                element.classList.add("visible");
            });
        }

        /* -------------------------------------------------
           5. STAGGERED CARD ENTRANCE
        ------------------------------------------------- */

        $$(".observation-card, .status-card").forEach((card, index) => {
            card.style.setProperty(
                "--card-delay",
                `${index * 110}ms`
            );
        });

        /* -------------------------------------------------
           6. SCROLL PROGRESS + PARALLAX
        ------------------------------------------------- */

        function updateScrollEffects() {
            const scrollTop =
                window.scrollY || document.documentElement.scrollTop;

            const scrollHeight =
                document.documentElement.scrollHeight - window.innerHeight;

            const progress =
                scrollHeight > 0 ? scrollTop / scrollHeight : 0;

            body.style.setProperty("--page-progress", progress);
            body.style.setProperty("--scroll-position", `${scrollTop}px`);

            if (!prefersReducedMotion) {
                const photos = $$(".photo-wide, .kerala-photo img");

                photos.forEach((photo) => {
                    const rect = photo.getBoundingClientRect();

                    if (
                        rect.bottom > 0 &&
                        rect.top < window.innerHeight
                    ) {
                        const distance =
                            (rect.top + rect.height / 2 - window.innerHeight / 2);

                        photo.style.setProperty(
                            "--photo-parallax",
                            `${distance * -0.025}px`
                        );
                    }
                });
            }

            scrollTicking = false;
        }

        window.addEventListener("scroll", () => {
            if (scrollTicking) return;

            scrollTicking = true;
            window.requestAnimationFrame(updateScrollEffects);
        }, { passive: true });

        updateScrollEffects();

        /* -------------------------------------------------
           7. SECTION TRANSITION DETAILS
        ------------------------------------------------- */

        const sections = $$("main > section");

        if ("IntersectionObserver" in window) {
            const sectionObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;

                        body.dataset.activeSection = entry.target.id || "";
                    });
                },
                {
                    threshold: 0.35
                }
            );

            sections.forEach((section) => {
                sectionObserver.observe(section);
            });
        }

        /* -------------------------------------------------
           8. CLICK SPARKLES
        ------------------------------------------------- */

        function createSparkles(x, y, amount = 8) {
            if (prefersReducedMotion) return;

            for (let i = 0; i < amount; i++) {
                const sparkle = document.createElement("span");

                sparkle.className = "click-sparkle";
                sparkle.textContent =
                    Math.random() > 0.5 ? "✦" : "·";

                sparkle.style.left = `${x}px`;
                sparkle.style.top = `${y}px`;

                sparkle.style.setProperty(
                    "--sparkle-x",
                    `${(Math.random() - 0.5) * 110}px`
                );

                sparkle.style.setProperty(
                    "--sparkle-y",
                    `${(Math.random() - 0.5) * 110}px`
                );

                sparkle.style.setProperty(
                    "--sparkle-size",
                    `${8 + Math.random() * 13}px`
                );

                body.appendChild(sparkle);

                window.setTimeout(() => sparkle.remove(), 1100);
            }
        }

        document.addEventListener("click", (event) => {
            const target = event.target.closest(
                "button, .brand, a, .answer-option, .wax-seal"
            );

            if (!target) return;

            createSparkles(
                event.clientX,
                event.clientY,
                isMobile ? 4 : 7
            );
        });

        /* -------------------------------------------------
           9. BUTTON RIPPLE
        ------------------------------------------------- */

        $$("button").forEach((button) => {
            button.addEventListener("pointerdown", (event) => {
                const rect = button.getBoundingClientRect();

                button.style.setProperty(
                    "--ripple-x",
                    `${event.clientX - rect.left}px`
                );

                button.style.setProperty(
                    "--ripple-y",
                    `${event.clientY - rect.top}px`
                );

                button.classList.remove("ripple-active");

                void button.offsetWidth;

                button.classList.add("ripple-active");

                window.setTimeout(() => {
                    button.classList.remove("ripple-active");
                }, 650);
            });
        });

        /* -------------------------------------------------
           10. DESKTOP CURSOR GLOW
        ------------------------------------------------- */

        const cursorGlow = $(".cursor-glow");

        if (
            cursorGlow &&
            !isMobile &&
            !prefersReducedMotion
        ) {
            let mouseX = 0;
            let mouseY = 0;
            let glowX = 0;
            let glowY = 0;

            document.addEventListener("pointermove", (event) => {
                mouseX = event.clientX;
                mouseY = event.clientY;
            }, { passive: true });

            function animateCursor() {
                glowX += (mouseX - glowX) * 0.12;
                glowY += (mouseY - glowY) * 0.12;

                cursorGlow.style.transform =
                    `translate3d(${glowX - 150}px, ${glowY - 150}px, 0)`;

                window.requestAnimationFrame(animateCursor);
            }

            animateCursor();
        }

        /* -------------------------------------------------
           11. PHOTO HOVER TILT
        ------------------------------------------------- */

        if (!isMobile && !prefersReducedMotion) {
            $$(".kerala-photo, .photo-wide").forEach((photo) => {
                photo.addEventListener("pointermove", (event) => {
                    const rect = photo.getBoundingClientRect();

                    const x = (event.clientX - rect.left) / rect.width;
                    const y = (event.clientY - rect.top) / rect.height;

                    photo.style.setProperty(
                        "--photo-rotate-x",
                        `${(0.5 - y) * 4}deg`
                    );

                    photo.style.setProperty(
                        "--photo-rotate-y",
                        `${(x - 0.5) * 4}deg`
                    );

                    photo.classList.add("photo-hover");
                });

                photo.addEventListener("pointerleave", () => {
                    photo.style.setProperty("--photo-rotate-x", "0deg");
                    photo.style.setProperty("--photo-rotate-y", "0deg");
                    photo.classList.remove("photo-hover");
                });
            });
        }

        /* -------------------------------------------------
           12. IMAGE LOADING EFFECT
        ------------------------------------------------- */

        $$("img").forEach((image) => {
            image.addEventListener("load", () => {
                image.classList.add("image-loaded");
            });

            image.addEventListener("error", () => {
                image.classList.add("image-unavailable");
            });

            if (image.complete && image.naturalWidth > 0) {
                image.classList.add("image-loaded");
            }
        });

        /* -------------------------------------------------
           13. WRONG ANSWER SHAKE
        ------------------------------------------------- */

        document.addEventListener("hey-you:wrong-answer", () => {
            const panel = $("#quizPanel");

            if (!panel || prefersReducedMotion) return;

            panel.classList.remove("answer-shake");

            void panel.offsetWidth;

            panel.classList.add("answer-shake");

            window.setTimeout(() => {
                panel.classList.remove("answer-shake");
            }, 650);
        });

        /* -------------------------------------------------
           14. CONFETTI CELEBRATION
        ------------------------------------------------- */

        function launchConfetti(amount = 45) {
            if (prefersReducedMotion || confettiActive) return;

            confettiActive = true;

            const colors = [
                "#a9bba2",
                "#71866e",
                "#c6a98a",
                "#e8d9c5",
                "#fffdf7",
                "#d9b9ad"
            ];

            const count = Math.min(amount, 100);

            for (let i = 0; i < count; i++) {
                const piece = document.createElement("span");

                piece.className = "confetti-piece";

                piece.style.left = `${Math.random() * 100}vw`;
                piece.style.background =
                    colors[Math.floor(Math.random() * colors.length)];

                piece.style.setProperty(
                    "--confetti-duration",
                    `${2.5 + Math.random() * 3}s`
                );

                piece.style.setProperty(
                    "--confetti-delay",
                    `${Math.random() * 0.8}s`
                );

                piece.style.setProperty(
                    "--confetti-drift",
                    `${(Math.random() - 0.5) * 260}px`
                );

                piece.style.setProperty(
                    "--confetti-rotation",
                    `${Math.random() * 900}deg`
                );

                piece.style.width = `${5 + Math.random() * 7}px`;
                piece.style.height = `${8 + Math.random() * 10}px`;

                body.appendChild(piece);

                window.setTimeout(() => piece.remove(), 6500);
            }

            window.setTimeout(() => {
                confettiActive = false;
            }, 6500);
        }

        /* -------------------------------------------------
           15. CELEBRATION OVERLAY
        ------------------------------------------------- */

        function showCelebration(title, message) {
            if (!celebrationOverlay) return;

            const titleElement = $("#celebrationTitle");
            const messageElement = $("#celebrationMessage");

            if (titleElement) titleElement.textContent = title;
            if (messageElement) messageElement.textContent = message;

            celebrationOverlay.hidden = false;

            launchConfetti(55);
        }

        function hideCelebration() {
            if (celebrationOverlay) {
                celebrationOverlay.hidden = true;
            }
        }

        if (celebrationNext) {
            celebrationNext.addEventListener("click", hideCelebration);
        }

        document.addEventListener("hey-you:celebrate", (event) => {
            const detail = event.detail || {};

            showCelebration(
                detail.title || "YAYYYYY! 🎉",
                detail.message || "A little moment worth celebrating!"
            );
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                hideCelebration();
            }
        });

        /* -------------------------------------------------
           16. REPLAY EXPERIENCE
        ------------------------------------------------- */

        if (replayButton) {
            replayButton.addEventListener("click", () => {
                envelopeOpened = false;

                if (envelope) {
                    envelope.classList.remove("is-opening", "is-open");
                }

                if (openEnvelopeButton) {
                    openEnvelopeButton.classList.remove("seal-opening");
                    openEnvelopeButton.setAttribute("aria-expanded", "false");
                }

                body.classList.remove("letter-revealed");

                hideCelebration();

                window.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion ? "auto" : "smooth"
                });

                createSparkles(
                    window.innerWidth / 2,
                    window.innerHeight / 2,
                    18
                );
            });
        }

        /* -------------------------------------------------
           17. VIEWPORT HEIGHT FOR MOBILE
        ------------------------------------------------- */

        function updateViewportHeight() {
            body.style.setProperty(
                "--viewport-height",
                `${window.innerHeight}px`
            );
        }

        updateViewportHeight();

        window.addEventListener("resize", updateViewportHeight, {
            passive: true
        });

        /* -------------------------------------------------
           18. PUBLIC EFFECTS API
        ------------------------------------------------- */

        window.HeyYouEffects = {
            launchConfetti,
            showCelebration,
            hideCelebration,
            createSparkles,
            openEnvelope
        };

        body.classList.add("site-animations-ready");

        console.info("🌿 Hey, You! — botanical animations ready.");

    });

})();
