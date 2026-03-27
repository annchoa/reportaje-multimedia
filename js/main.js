(function () {
    "use strict";

    var body = document.body;
    var nav = document.getElementById("site-nav");
    var menuToggle = document.querySelector(".menu-toggle");
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a"));
    var sectionLinks = navLinks.filter(function (link) {
        return link.getAttribute("href").charAt(0) === "#";
    });
    var sections = sectionLinks
        .map(function (link) {
            return document.querySelector(link.getAttribute("href"));
        })
        .filter(Boolean);
    var themeButtons = Array.prototype.slice.call(document.querySelectorAll("[data-theme-choice]"));
    var audioButtons = Array.prototype.slice.call(document.querySelectorAll(".js-audio-toggle"));
    var audios = Array.prototype.slice.call(document.querySelectorAll("audio"));
    var storageKey = "voces-theme";

    function setCurrentLink() {
        var scrollPosition = window.scrollY + 140;
        var currentId = sections[0] ? sections[0].id : "";

        sections.forEach(function (section) {
            if (section.offsetTop <= scrollPosition) {
                currentId = section.id;
            }
        });

        sectionLinks.forEach(function (link) {
            var isCurrent = link.getAttribute("href") === "#" + currentId;
            link.classList.toggle("is-current", isCurrent);
        });
    }

    function closeMenu() {
        if (!menuToggle || !nav) {
            return;
        }

        menuToggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
    }

    function applyTheme(theme) {
        body.setAttribute("data-theme", theme);

        themeButtons.forEach(function (button) {
            button.classList.toggle("is-active", button.getAttribute("data-theme-choice") === theme);
        });

        try {
            window.localStorage.setItem(storageKey, theme);
        } catch (error) {
            /* Ignore localStorage errors. */
        }
    }

    function pauseOtherAudios(currentAudio) {
        audios.forEach(function (audio) {
            if (audio !== currentAudio) {
                audio.pause();
            }
        });
    }

    function updateAudioButtons() {
        audioButtons.forEach(function (button) {
            var targetId = button.getAttribute("data-audio-target");
            var audio = document.getElementById(targetId);

            if (!audio) {
                return;
            }

            button.textContent = audio.paused ? "Reproducir" : "Pausar";
        });
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", function () {
            var isOpen = nav.classList.toggle("is-open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.forEach(function (link) {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", function (event) {
            if (!nav.classList.contains("is-open")) {
                return;
            }

            if (!nav.contains(event.target) && !menuToggle.contains(event.target)) {
                closeMenu();
            }
        });
    }

    themeButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            applyTheme(button.getAttribute("data-theme-choice"));
        });
    });

    audioButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            var targetId = button.getAttribute("data-audio-target");
            var audio = document.getElementById(targetId);

            if (!audio) {
                return;
            }

            if (audio.paused) {
                pauseOtherAudios(audio);
                audio.play();
            } else {
                audio.pause();
            }
        });
    });

    audios.forEach(function (audio) {
        audio.addEventListener("play", function () {
            pauseOtherAudios(audio);
            updateAudioButtons();
        });

        audio.addEventListener("pause", updateAudioButtons);
        audio.addEventListener("ended", updateAudioButtons);
    });

    window.addEventListener("scroll", setCurrentLink, { passive: true });
    window.addEventListener("load", setCurrentLink);

    try {
        var savedTheme = window.localStorage.getItem(storageKey);

        if (savedTheme) {
            applyTheme(savedTheme);
        } else {
            updateAudioButtons();
        }
    } catch (error) {
        updateAudioButtons();
    }

    if (!body.getAttribute("data-theme")) {
        body.setAttribute("data-theme", "ember");
    }
})();
