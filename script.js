(function () {
    "use strict";

    document.documentElement.classList.add("js");

    /* ---------- Footer year ---------- */
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    /* ---------- Header background on scroll ---------- */
    var header = document.querySelector(".site-header");
    function onScroll() {
        if (header) header.classList.toggle("scrolled", window.scrollY > 20);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---------- Mobile menu ---------- */
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("site-nav");
    var toggleLabel = toggle ? toggle.querySelector(".sr-only") : null;

    function setMenu(open) {
        if (!toggle || !nav) return;
        toggle.setAttribute("aria-expanded", String(open));
        nav.classList.toggle("open", open);
        document.body.classList.toggle("menu-open", open);
        if (toggleLabel) toggleLabel.textContent = open ? "Close menu" : "Open menu";
    }

    if (toggle && nav) {
        toggle.addEventListener("click", function () {
            setMenu(toggle.getAttribute("aria-expanded") !== "true");
        });

        nav.addEventListener("click", function (e) {
            if (e.target.closest("a")) setMenu(false);
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && nav.classList.contains("open")) {
                setMenu(false);
                toggle.focus();
            }
        });

        // Close the overlay if the window grows past the mobile breakpoint
        var desktop = window.matchMedia("(min-width: 861px)");
        var onBreakpoint = function (e) { if (e.matches) setMenu(false); };
        if (desktop.addEventListener) desktop.addEventListener("change", onBreakpoint);
        else if (desktop.addListener) desktop.addListener(onBreakpoint);
    }

    /* ---------- Scroll reveal ---------- */
    var revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

        revealEls.forEach(function (el, i) {
            el.style.transitionDelay = (el.classList.contains("service") ? (i % 3) * 0.08 : 0) + "s";
            revealObserver.observe(el);
        });
    } else {
        revealEls.forEach(function (el) { el.classList.add("visible"); });
    }

    /* ---------- Active nav link ---------- */
    var navLinks = document.querySelectorAll(".site-nav a");
    var sections = document.querySelectorAll("main section[id]");
    if ("IntersectionObserver" in window && sections.length) {
        var sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var id = entry.target.id;
                navLinks.forEach(function (a) {
                    a.classList.toggle("active", a.getAttribute("href") === "#" + id);
                });
            });
        }, { rootMargin: "-45% 0px -50% 0px" });
        sections.forEach(function (s) { sectionObserver.observe(s); });
    }

    /* ---------- Extra animations ---------- */
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    function updateBar() {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
    }
    updateBar();
    window.addEventListener("scroll", updateBar, { passive: true });

    var sparks = document.querySelector(".sparks");
    if (sparks && !reduce) {
        for (var k = 0; k < 26; k++) {
            var sp = document.createElement("i");
            sp.style.left = (Math.random() * 100) + "%";
            sp.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
            sp.style.animationDuration = (7 + Math.random() * 9) + "s";
            sp.style.animationDelay = (-Math.random() * 14) + "s";
            var sz = (1.5 + Math.random() * 2.5) + "px";
            sp.style.width = sz; sp.style.height = sz;
            sparks.appendChild(sp);
        }
    }

    var hero = document.querySelector(".hero");
    var glow = document.querySelector(".cursor-glow");
    var portrait = document.querySelector(".hero-portrait");
    var finePointer = window.matchMedia("(pointer: fine)").matches;
    if (hero && finePointer && !reduce) {
        hero.addEventListener("mousemove", function (e) {
            var r = hero.getBoundingClientRect();
            var x = e.clientX - r.left, y = e.clientY - r.top;
            if (glow) glow.style.transform = "translate(" + x + "px," + y + "px)";
            if (portrait) {
                var rx = (y / r.height - 0.5) * -8, ry = (x / r.width - 0.5) * 10;
                portrait.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
            }
        });
        hero.addEventListener("mouseleave", function () {
            if (portrait) portrait.style.transform = "";
        });
    }

    /* ---------- Contact form (Netlify Forms, AJAX) ---------- */
    var form = document.querySelector(".contact-form");
    if (!form) return;

    var statusEl = form.querySelector(".form-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    var btnLabel = submitBtn ? submitBtn.querySelector(".btn-label") : null;
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var rules = {
        name: function (v) {
            if (!v) return "Please enter your name.";
            if (v.length < 2) return "Name looks too short.";
            return "";
        },
        email: function (v) {
            if (!v) return "Please enter your email.";
            if (!emailPattern.test(v)) return "Please enter a valid email address.";
            return "";
        },
        message: function (v) {
            if (!v) return "Please write a message.";
            if (v.length < 10) return "Message should be at least 10 characters.";
            return "";
        }
    };

    function validateField(name) {
        var input = form.elements[name];
        if (!input) return true;
        var msg = rules[name](input.value.trim());
        var field = input.closest(".field");
        var errorEl = document.getElementById(name + "-error");
        if (field) field.classList.toggle("invalid", !!msg);
        if (errorEl) errorEl.textContent = msg;
        input.setAttribute("aria-invalid", msg ? "true" : "false");
        if (errorEl) input.setAttribute("aria-describedby", errorEl.id);
        return !msg;
    }

    Object.keys(rules).forEach(function (name) {
        var input = form.elements[name];
        if (!input) return;
        input.addEventListener("blur", function () {
            if (input.value) validateField(name);
        });
        input.addEventListener("input", function () {
            var field = input.closest(".field");
            if (field && field.classList.contains("invalid")) validateField(name);
        });
    });

    function setStatus(text, type) {
        if (!statusEl) return;
        statusEl.textContent = text;
        statusEl.className = "form-status" + (type ? " " + type : "");
    }

    function setSending(sending) {
        if (!submitBtn) return;
        submitBtn.disabled = sending;
        if (btnLabel) btnLabel.textContent = sending ? "Sending…" : "Send message";
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        var firstInvalid = null;
        Object.keys(rules).forEach(function (name) {
            if (!validateField(name) && !firstInvalid) firstInvalid = form.elements[name];
        });
        if (firstInvalid) {
            setStatus("Please fix the highlighted fields.", "error");
            firstInvalid.focus();
            return;
        }

        setSending(true);
        setStatus("", "");

        fetch("/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams(new FormData(form)).toString()
        })
            .then(function (res) {
                if (!res.ok) throw new Error("Request failed with status " + res.status);
                form.reset();
                form.querySelectorAll(".field").forEach(function (f) { f.classList.remove("invalid"); });
                setStatus("Thank you! Your message has been sent.", "success");
            })
            .catch(function () {
                setStatus("Sorry, your message could not be sent. Please try again in a moment.", "error");
            })
            .then(function () {
                setSending(false);
            });
    });
})();
