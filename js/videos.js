// Lazy-load and play <video data-lazy> only while they're near the viewport.
// Nothing downloads until a video is about to scroll into view, and videos
// that scroll away are paused so phones aren't decoding a dozen streams.
(function () {
    const videos = document.querySelectorAll("video[data-lazy]");

    function play(v) {
        // iOS requires the muted *property*, not just the attribute.
        v.muted = true;
        const p = v.play();
        if (p && p.catch) p.catch(() => {}); // e.g. iOS Low Power Mode blocks autoplay
    }

    if (!("IntersectionObserver" in window)) {
        videos.forEach((v) => {
            v.preload = "auto";
            play(v);
        });
        return;
    }

    const io = new IntersectionObserver(
        (entries) => {
            for (const e of entries) {
                const v = e.target;
                if (e.isIntersecting) {
                    if (v.preload !== "auto") {
                        v.preload = "auto";
                        v.load();
                    }
                    play(v);
                } else if (!v.paused) {
                    v.pause();
                }
            }
        },
        { rootMargin: "300px 0px" },
    );

    videos.forEach((v) => io.observe(v));
})();
