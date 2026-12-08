// IDENTITY stage: the ball, small circle and paragraph drift up at a fifth of
// the scroll speed (see .identity-stage in style.css). CSS can't know the
// paragraph's height, so measure it here:
//  --travel  how far the track moves so it ends with the paragraph fully on
//            screen; the stage is 5x that long.
//  each fade (small circle, paragraph) is timed to play while that element
//  rises from the bottom of the screen to ~70% of the way up.
(function () {
    const stage = document.querySelector(".identity-stage");
    if (!stage || !CSS.supports("animation-timeline: view()")) return;
    const pin = stage.querySelector(".identity-pin");
    const track = stage.querySelector(".identity-track");
    const fades = stage.querySelectorAll(".identity-dot, .identity-text");

    function measure() {
        const view = pin.clientHeight; // 100svh
        const travel = Math.max(0, track.offsetHeight - view);
        stage.style.setProperty("--travel", travel + "px");
        for (const el of fades) {
            // Untransformed offset of the element within the track.
            const y = el.offsetTop - track.offsetTop;
            const pct = (atScreen) =>
                travel ? Math.min(100, Math.max(0, ((y - atScreen * view) / travel) * 100)) : 0;
            let from = pct(0.95);
            let to = pct(0.7);
            if (to - from < 15) to = Math.min(100, from + 15);
            el.style.animationRange = `contain ${from.toFixed(1)}% contain ${to.toFixed(1)}%`;
        }
    }

    measure();
    window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener("load", measure, { once: true });
})();
