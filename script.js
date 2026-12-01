// Highlight the navigation link for the section currently in view.
// The page works fully without this script; it only adds aria-current to the nav.
document.addEventListener("DOMContentLoaded", function () {
    const links = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
    const sections = links
        .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
        .filter(Boolean);

    if (!sections.length) return;

    function setCurrent(id) {
        links.forEach((link) => {
            if (link.getAttribute("href") === "#" + id) {
                link.setAttribute("aria-current", "true");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function update() {
        const header = document.querySelector(".site-header");
        const offset = (header ? header.offsetHeight : 0) + 24;
        let current = sections[0].id;

        for (const section of sections) {
            if (section.getBoundingClientRect().top - offset <= 0) {
                current = section.id;
            }
        }

        // At the very bottom of the page, the last section is current.
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
            current = sections[sections.length - 1].id;
        }

        setCurrent(current);
    }

    let ticking = false;
    window.addEventListener("scroll", function () {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                update();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener("resize", update);
    update();
});

// Simulator recordings: play together, stay in step, pause on request.
// Viewers who prefer reduced motion see the first frames until they press Play.
document.addEventListener("DOMContentLoaded", function () {
    const videos = Array.from(document.querySelectorAll(".sim-video"));
    const toggle = document.getElementById("sim-toggle");
    if (!videos.length || !toggle) return;

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let playing = false;

    function setLabel() {
        toggle.textContent = playing ? "Pause animations" : "Play animations";
        toggle.setAttribute("aria-pressed", String(!playing));
    }

    function playAll() {
        const t = videos[0].currentTime;
        videos.forEach(function (v) {
            v.currentTime = t;
            const p = v.play();
            if (p && p.catch) p.catch(function () {});
        });
        playing = true;
        setLabel();
    }

    function pauseAll() {
        videos.forEach(function (v) { v.pause(); });
        playing = false;
        setLabel();
    }

    // Keep the followers within a fraction of a frame of the first video.
    videos[0].addEventListener("timeupdate", function () {
        if (!playing) return;
        const t = videos[0].currentTime;
        for (let i = 1; i < videos.length; i++) {
            if (Math.abs(videos[i].currentTime - t) > 0.15) videos[i].currentTime = t;
        }
    });

    toggle.addEventListener("click", function () { playing ? pauseAll() : playAll(); });

    if (reduce) {
        setLabel();
    } else {
        // Start when the section first comes into view, to save data on load.
        const section = document.getElementById("simulator");
        if ("IntersectionObserver" in window && section) {
            videos.forEach(function (v) { v.preload = "metadata"; });
            const io = new IntersectionObserver(function (entries) {
                if (entries.some(function (e) { return e.isIntersecting; })) {
                    io.disconnect();
                    videos.forEach(function (v) { v.preload = "auto"; });
                    playAll();
                }
            }, { rootMargin: "200px" });
            io.observe(section);
            setLabel();
        } else {
            playAll();
        }
    }
});
