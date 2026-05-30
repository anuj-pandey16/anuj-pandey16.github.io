// Portfolio interactions: particle field, reveal effects, pointer motion, and hero typing.

function onReady(callback) {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", callback, { once: true });
        return;
    }

    callback();
}

function initIntroScreen() {
    const intro = document.getElementById("intro-screen");
    if (!intro) return;

    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const curtainStrips = intro.querySelectorAll(".intro-curtain > span");
    const masterName = intro.querySelector(".intro-name-master");

    function finishIntro() {
        document.body.classList.remove("intro-active");
        intro.remove();
    }

    document.body.classList.add("intro-active");

    if (prefersReducedMotion) {
        finishIntro();
        return;
    }

    function getIntroExitStart() {
        if (window.matchMedia?.("(max-width: 640px)")?.matches) return 1580;
        if (window.matchMedia?.("(max-width: 900px)")?.matches) return 1720;
        return 1950;
    }

    function createIntroWord(text, className, startIndex, shouldAnimate = true) {
        const letters = Array.from(text, (letter, index) => (
            `<span class="intro-letter${shouldAnimate ? "" : " intro-letter-static"}" style="--letter-index: ${startIndex + index}">${letter}</span>`
        )).join("");

        return `<span class="intro-word ${className}">${letters}</span>`;
    }

    const firstName = createIntroWord("ANUJ", "intro-word-first", 0);
    const lastName = createIntroWord("PANDEY", "intro-word-last", 4);
    const firstNameSlice = createIntroWord("ANUJ", "intro-word-first", 0, false);
    const lastNameSlice = createIntroWord("PANDEY", "intro-word-last", 4, false);

    if (masterName) {
        masterName.innerHTML = `${firstName}${lastName}`;
    }

    curtainStrips.forEach((strip) => {
        strip.innerHTML = `
            <span class="intro-name intro-name-slice" aria-hidden="true">
                ${firstNameSlice}
                ${lastNameSlice}
            </span>
        `;
    });

    const finalStrip = curtainStrips[curtainStrips.length - 1];

    if (finalStrip) {
        finalStrip.addEventListener("animationend", (event) => {
            if (event.target === finalStrip && event.animationName === "introStripExit") {
                finishIntro();
            }
        });
    }

    window.requestAnimationFrame(() => {
        intro.classList.add("is-ready");

        window.setTimeout(() => {
            intro.classList.add("is-exiting");
        }, getIntroExitStart());

        window.setTimeout(finishIntro, 5200);
    });
}

function initParticleField() {
    const canvas = document.getElementById("matrixCanvas");
    const ctx = canvas?.getContext("2d");
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (!canvas || !ctx) return;

    const frameDelay = 26;
    const maxDevicePixelRatio = 2;
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;
    let particles = [];
    let animationId = 0;
    let lastFrame = 0;
    let isRunning = false;

    function createParticle() {
        return {
            x: Math.random() * viewportWidth,
            y: Math.random() * viewportHeight,
            radius: 0.9 + Math.random() * 2.4,
            speedX: (Math.random() - 0.5) * 0.42,
            speedY: -0.07 + (Math.random() - 0.5) * 0.28,
            opacity: 0.34 + Math.random() * 0.5,
            twinkleOffset: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.8 + Math.random() * 1.2
        };
    }

    function drawParticle(particle, timeSeconds) {
        const twinkle = 0.12 * Math.sin(timeSeconds * particle.twinkleSpeed + particle.twinkleOffset);
        const alpha = Math.max(0.16, Math.min(0.95, particle.opacity + twinkle));

        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    function renderFrame(timeSeconds, shouldAnimate) {
        ctx.clearRect(0, 0, viewportWidth, viewportHeight);

        for (const particle of particles) {
            if (shouldAnimate) {
                particle.x += particle.speedX;
                particle.y += particle.speedY;

                if (particle.x < -particle.radius) particle.x = viewportWidth + particle.radius;
                if (particle.x > viewportWidth + particle.radius) particle.x = -particle.radius;
                if (particle.y < -particle.radius) particle.y = viewportHeight + particle.radius;
                if (particle.y > viewportHeight + particle.radius) particle.y = -particle.radius;
            }

            drawParticle(particle, timeSeconds);
        }
    }

    function resizeCanvas() {
        viewportWidth = window.innerWidth;
        viewportHeight = window.innerHeight;

        const devicePixelRatio = Math.min(window.devicePixelRatio || 1, maxDevicePixelRatio);
        canvas.width = Math.round(viewportWidth * devicePixelRatio);
        canvas.height = Math.round(viewportHeight * devicePixelRatio);
        ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

        const particleCount = Math.max(48, Math.min(160, Math.round((viewportWidth * viewportHeight) / 15000)));
        particles = Array.from({ length: particleCount }, createParticle);

        if (prefersReducedMotion) {
            renderFrame(0, false);
        }
    }

    function draw(timestamp) {
        if (!isRunning) return;

        if (timestamp - lastFrame < frameDelay) {
            animationId = window.requestAnimationFrame(draw);
            return;
        }

        lastFrame = timestamp;
        renderFrame(timestamp * 0.001, true);

        animationId = window.requestAnimationFrame(draw);
    }

    function start() {
        if (isRunning) return;
        isRunning = true;
        animationId = window.requestAnimationFrame(draw);
    }

    function stop() {
        isRunning = false;
        window.cancelAnimationFrame(animationId);
    }

    function handleVisibilityChange() {
        if (prefersReducedMotion) return;

        if (document.hidden) {
            stop();
            return;
        }

        lastFrame = 0;
        start();
    }

    resizeCanvas();
    if (!prefersReducedMotion) start();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    if (!prefersReducedMotion) {
        document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
        stop();
        if (!prefersReducedMotion) {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        }
    };
}

function initAboutImageParticles() {
    const canvas = document.querySelector(".about-particle-canvas");
    const frame = document.querySelector(".about-image");
    const ctx = canvas?.getContext("2d");
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (!canvas || !frame || !ctx) return;

    const frameDelay = 28;
    let width = 0;
    let height = 0;
    let particles = [];
    let animationId = 0;
    let lastFrame = 0;
    let isRunning = false;

    function createParticle() {
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            radius: 0.9 + Math.random() * 2.2,
            speedX: (Math.random() - 0.5) * 0.34,
            speedY: -0.06 + (Math.random() - 0.5) * 0.22,
            opacity: 0.32 + Math.random() * 0.5,
            twinkleOffset: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.7 + Math.random() * 1
        };
    }

    function resizeCanvas() {
        const rect = frame.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);

        const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * devicePixelRatio);
        canvas.height = Math.round(height * devicePixelRatio);
        ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

        const particleCount = Math.max(28, Math.min(72, Math.round((width * height) / 9000)));
        particles = Array.from({ length: particleCount }, createParticle);
    }

    function renderFrame(timestamp, shouldAnimate) {
        ctx.clearRect(0, 0, width, height);

        const timeSeconds = timestamp * 0.001;
        particles.forEach((particle) => {
            if (shouldAnimate) {
                particle.x += particle.speedX;
                particle.y += particle.speedY;

                if (particle.x < -particle.radius) particle.x = width + particle.radius;
                if (particle.x > width + particle.radius) particle.x = -particle.radius;
                if (particle.y < -particle.radius) particle.y = height + particle.radius;
                if (particle.y > height + particle.radius) particle.y = -particle.radius;
            }

            const twinkle = 0.1 * Math.sin(timeSeconds * particle.twinkleSpeed + particle.twinkleOffset);
            const alpha = Math.max(0.16, Math.min(0.92, particle.opacity + twinkle));

            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function draw(timestamp) {
        if (!isRunning) return;

        if (timestamp - lastFrame < frameDelay) {
            animationId = window.requestAnimationFrame(draw);
            return;
        }

        lastFrame = timestamp;
        renderFrame(timestamp, true);
        animationId = window.requestAnimationFrame(draw);
    }

    function start() {
        if (isRunning) return;
        isRunning = true;
        animationId = window.requestAnimationFrame(draw);
    }

    function stop() {
        isRunning = false;
        window.cancelAnimationFrame(animationId);
    }

    function handleVisibilityChange() {
        if (prefersReducedMotion) return;

        if (document.hidden) {
            stop();
            return;
        }

        lastFrame = 0;
        start();
    }

    resizeCanvas();
    if (prefersReducedMotion) {
        renderFrame(0, false);
    } else {
        start();
        document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    window.addEventListener("resize", resizeCanvas, { passive: true });
}

function initContactActionParticles() {
    const canvases = Array.from(document.querySelectorAll(".contact-action-canvas"));
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!canvases.length) return;

    // Contact link canvases are mobile-only, so desktop should stay idle.
    const mobileQuery = window.matchMedia?.("(max-width: 900px)");
    const fields = canvases
        .map((canvas) => ({ canvas, ctx: canvas.getContext("2d"), width: 0, height: 0, particles: [] }))
        .filter((field) => field.ctx);

    if (!fields.length) return;

    let animationId = 0;
    let lastFrame = 0;
    let isRunning = false;

    function isMobileLayout() {
        return !mobileQuery || mobileQuery.matches;
    }

    function createParticle(field) {
        return {
            x: Math.random() * field.width,
            y: Math.random() * field.height,
            radius: 0.8 + Math.random() * 1.7,
            speedX: (Math.random() - 0.5) * 0.28,
            speedY: -0.05 + (Math.random() - 0.5) * 0.16,
            opacity: 0.34 + Math.random() * 0.5,
            twinkleOffset: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.8 + Math.random() * 1.2
        };
    }

    function resizeField(field) {
        const rect = field.canvas.getBoundingClientRect();
        field.width = rect.width;
        field.height = rect.height;

        if (field.width < 2 || field.height < 2) {
            field.particles = [];
            field.ctx.clearRect(0, 0, field.canvas.width, field.canvas.height);
            return;
        }

        const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        field.canvas.width = Math.round(field.width * devicePixelRatio);
        field.canvas.height = Math.round(field.height * devicePixelRatio);
        field.ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

        const particleCount = Math.max(6, Math.min(14, Math.round((field.width * field.height) / 520)));
        field.particles = Array.from({ length: particleCount }, () => createParticle(field));
    }

    function renderField(field, timestamp, shouldAnimate) {
        const { ctx, width, height } = field;
        if (!field.particles.length) return;

        ctx.clearRect(0, 0, width, height);

        const timeSeconds = timestamp * 0.001;
        field.particles.forEach((particle) => {
            if (shouldAnimate) {
                particle.x += particle.speedX;
                particle.y += particle.speedY;

                if (particle.x < -particle.radius) particle.x = width + particle.radius;
                if (particle.x > width + particle.radius) particle.x = -particle.radius;
                if (particle.y < -particle.radius) particle.y = height + particle.radius;
                if (particle.y > height + particle.radius) particle.y = -particle.radius;
            }

            const twinkle = 0.12 * Math.sin(timeSeconds * particle.twinkleSpeed + particle.twinkleOffset);
            const alpha = Math.max(0.16, Math.min(0.95, particle.opacity + twinkle));

            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function resizeAll() {
        if (!isMobileLayout()) {
            fields.forEach((field) => {
                field.particles = [];
                field.ctx.clearRect(0, 0, field.canvas.width, field.canvas.height);
            });
            return;
        }

        fields.forEach(resizeField);

        if (prefersReducedMotion) {
            fields.forEach((field) => renderField(field, 0, false));
        }
    }

    function draw(timestamp) {
        if (!isRunning) return;

        if (timestamp - lastFrame < 26) {
            animationId = window.requestAnimationFrame(draw);
            return;
        }

        lastFrame = timestamp;
        fields.forEach((field) => renderField(field, timestamp, true));
        animationId = window.requestAnimationFrame(draw);
    }

    function start() {
        if (isRunning || prefersReducedMotion || !isMobileLayout()) return;

        isRunning = true;
        animationId = window.requestAnimationFrame(draw);
    }

    function stop() {
        isRunning = false;
        window.cancelAnimationFrame(animationId);
    }

    function refresh() {
        stop();
        resizeAll();
        start();
    }

    function handleVisibilityChange() {
        if (document.hidden) {
            stop();
            return;
        }

        refresh();
    }

    resizeAll();
    start();

    window.addEventListener("resize", refresh, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (typeof mobileQuery?.addEventListener === "function") {
        mobileQuery.addEventListener("change", refresh);
    } else if (typeof mobileQuery?.addListener === "function") {
        mobileQuery.addListener(refresh);
    }
}

function initProgressBars() {
    document.querySelectorAll(".progress-bar").forEach((bar) => {
        const value = bar.previousElementSibling?.textContent?.trim();
        if (value) {
            bar.style.width = value;
        }
    });
}

function initSkillFlipCards() {
    const cards = document.querySelectorAll(".skill-card");
    if (!cards.length) return;

    function setFlipped(card, isFlipped) {
        card.classList.toggle("is-flipped", isFlipped);
        card.setAttribute("aria-pressed", String(isFlipped));
    }

    cards.forEach((card) => {
        card.addEventListener("click", () => {
            setFlipped(card, !card.classList.contains("is-flipped"));
        });

        card.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;

            event.preventDefault();
            setFlipped(card, !card.classList.contains("is-flipped"));
        });
    });
}

function initSectionReveal() {
    const sections = document.querySelectorAll(".section");
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!sections.length) return;

    sections.forEach((section, index) => {
        section.classList.add(index % 2 === 0 ? "fade-left" : "fade-right");
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        sections.forEach((section) => section.classList.add("active"));
        return;
    }

    const observer = new IntersectionObserver((entries, io) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("active");
            io.unobserve(entry.target);
        });
    });

    sections.forEach((section) => observer.observe(section));
}

function initPointerInteractions() {
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const supportsHover = window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches;
    const button = document.querySelector(".cta-btn");

    if (prefersReducedMotion || !supportsHover) return;

    if (button) {
        const resetButtonTransform = () => {
            button.style.transform = "";
        };

        button.addEventListener("mousemove", (event) => {
            const rect = button.getBoundingClientRect();
            const x = event.clientX - rect.left - rect.width / 2;
            const y = event.clientY - rect.top - rect.height / 2;

            button.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        });

        button.addEventListener("mouseleave", resetButtonTransform);
        button.addEventListener("blur", resetButtonTransform);
        button.addEventListener("pointerup", resetButtonTransform);
    }

    document.querySelectorAll(".project-card").forEach((card) => {
        card.addEventListener("mousemove", (event) => {
            const rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const rotateX = ((y / rect.height) - 0.5) * -10;
            const rotateY = ((x / rect.width) - 0.5) * 10;

            card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "rotateX(0) rotateY(0)";
        });
    });
}

function initHeroChevronVisibility() {
    const chevron = document.querySelector(".hero-chevron");
    const hero = document.getElementById("hero");

    if (!chevron || !hero) return;

    const threshold = () => {
        const heroHeight = hero.getBoundingClientRect().height || window.innerHeight;
        return Math.max(72, Math.min(140, heroHeight * 0.12));
    };

    function updateChevronVisibility() {
        chevron.classList.toggle("is-hidden", window.scrollY > threshold());
    }

    updateChevronVisibility();
    window.addEventListener("scroll", updateChevronVisibility, { passive: true });
    window.addEventListener("resize", updateChevronVisibility, { passive: true });
}

function initNavbarAnchorScroll() {
    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"], .logo[href^="#"]');

    if (!navbar || !navLinks.length) return;

    function getNavbarHeight() {
        return navbar.getBoundingClientRect().height || 0;
    }

    function getScrollTarget(section) {
        const sectionTop = window.scrollY + section.getBoundingClientRect().top;
        const navbarHeight = getNavbarHeight();
        return Math.max(0, sectionTop - navbarHeight);
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            const href = link.getAttribute("href");
            if (!href?.startsWith("#")) return;

            const target = document.querySelector(href);
            if (!target) return;

            event.preventDefault();

            window.scrollTo({
                top: getScrollTarget(target),
                behavior: "smooth"
            });

            if (window.history?.pushState) {
                window.history.pushState(null, "", href);
            } else {
                window.location.hash = href;
            }
        });
    });
}

function initMobileNav() {
    const navbar = document.querySelector(".navbar");
    const toggle = document.querySelector(".nav-toggle");
    const navLinks = document.querySelector(".nav-links");
    const navItems = document.querySelectorAll('.nav-links a[href^="#"]');
    const mobileQuery = window.matchMedia?.("(max-width: 900px)");

    if (!navbar || !toggle || !navLinks || !mobileQuery) return;

    function setMenuState(isOpen) {
        navLinks.classList.toggle("is-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    }

    function closeMenu() {
        setMenuState(false);
    }

    toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        setMenuState(!isOpen);
    });

    navItems.forEach((item) => {
        item.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
        if (!mobileQuery.matches) return;
        if (navbar.contains(event.target)) return;
        closeMenu();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    const handleViewportChange = () => {
        if (!mobileQuery.matches) {
            closeMenu();
        }
    };

    if (typeof mobileQuery.addEventListener === "function") {
        mobileQuery.addEventListener("change", handleViewportChange);
    } else if (typeof mobileQuery.addListener === "function") {
        mobileQuery.addListener(handleViewportChange);
    }

    handleViewportChange();
}

function initContactFormMailer() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const status = form.querySelector(".contact-form-status");

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        const recipient = form.dataset.recipient || "pandeyanuj6737@gmail.com";
        const name = String(form.elements.name?.value || "").trim();
        const email = String(form.elements.email?.value || "").trim();
        const message = String(form.elements.message?.value || "").trim();
        const subject = `Portfolio inquiry from ${name || "website visitor"}`;
        const body = [
            `Name: ${name}`,
            `Return Address: ${email}`,
            "",
            "Message:",
            message
        ].join("\n");

        if (status) {
            status.textContent = "Opening your email app to send the message.";
        }

        window.location.href = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
}

initIntroScreen();

onReady(() => {
    initParticleField();
    initAboutImageParticles();
    initContactActionParticles();
    initProgressBars();
    initSkillFlipCards();
    initSectionReveal();
    initPointerInteractions();
    initHeroChevronVisibility();
    initNavbarAnchorScroll();
    initMobileNav();
    initContactFormMailer();
});
