// Loading and playback for <video data-lazy>.
//  - Safari/WebKit gets the HEVC-with-alpha mp4: it can play the VP9 webm but
//    drops its alpha channel, which shows black around the window shapes.
//  - Videos start downloading well before they scroll into view (2.5 screens
//    ahead), and once the page has loaded the rest are fetched one at a time
//    in page order, so they're ready by the time anyone scrolls to them.
//  - Only videos near the viewport play; the rest pause.
(function () {
    const videos = Array.from(document.querySelectorAll("video[data-lazy]"));

    if (/Apple/.test(navigator.vendor)) {
        for (const v of videos) {
            const mp4 = v.querySelector('source[type^="video/mp4"]');
            if (mp4 && mp4 !== v.firstElementChild) v.prepend(mp4);
        }
    }

    function load(v) {
        if (v.dataset.loading) return;
        v.dataset.loading = "1";
        v.preload = "auto";
        v.load();
    }

    function play(v) {
        // iOS requires the muted *property*, not just the attribute.
        v.muted = true;
        const p = v.play();
        if (p && p.catch) p.catch(() => {}); // e.g. iOS Low Power Mode blocks autoplay
    }

    if (!("IntersectionObserver" in window)) {
        videos.forEach((v) => {
            load(v);
            play(v);
        });
        return;
    }

    const loader = new IntersectionObserver(
        (entries) => {
            for (const e of entries) {
                if (e.isIntersecting) {
                    load(e.target);
                    loader.unobserve(e.target);
                }
            }
        },
        { rootMargin: "250% 0px" },
    );

    const player = new IntersectionObserver(
        (entries) => {
            for (const e of entries) {
                const v = e.target;
                if (e.isIntersecting) {
                    load(v);
                    play(v);
                } else if (!v.paused) {
                    v.pause();
                }
            }
        },
        { rootMargin: "100px 0px" },
    );

    videos.forEach((v) => {
        loader.observe(v);
        player.observe(v);
    });

    // Warm up everything else in page order once the page itself has loaded.
    // Skip videos hidden at this screen size, and respect Data Saver.
    const saveData = navigator.connection && navigator.connection.saveData;
    function warmUp() {
        if (saveData) return;
        const queue = videos.filter((v) => v.offsetParent !== null);
        (function next() {
            const v = queue.shift();
            if (!v) return;
            if (v.dataset.loading && v.readyState >= 3) return next();
            load(v);
            let done = false;
            const go = () => {
                if (done) return;
                done = true;
                next();
            };
            if (v.readyState >= 3) return go();
            v.addEventListener("canplaythrough", go, { once: true });
            v.addEventListener("error", go, { once: true });
            setTimeout(go, 8000); // don't let one slow video stall the queue
        })();
    }
    if (document.readyState === "complete") warmUp();
    else window.addEventListener("load", warmUp, { once: true });
})();
