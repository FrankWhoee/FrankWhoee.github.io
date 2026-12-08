// IDENTITY stage: the ball, small circle and paragraph drift up at a fifth of
// the scroll speed until the paragraph is centred, then hold still for a bit
// before the page moves on (see .identity-stage in style.css). CSS can't know
// the paragraph's height, so the numbers are measured here:
//  - travel: how far the track moves to centre the paragraph; the drift takes
//    5x that much scrolling (at least half a screen).
//  - hold: extra scrolling with the paragraph locked in the middle.
//  - each fade (small circle, paragraph) plays while that element rises from
//    the bottom of the screen to ~70% of the way up.
(function () {
    const stage = document.querySelector(".identity-stage");
    if (!stage || !CSS.supports("animation-timeline: view()")) return;
    const pin = stage.querySelector(".identity-pin");
    const track = stage.querySelector(".identity-track");
    const text = stage.querySelector(".identity-text");
    const fades = stage.querySelectorAll(".identity-dot, .identity-text");

    const SLOWDOWN = 5;
    const HOLD = 0.75; // screens

    function measure() {
        const view = pin.clientHeight; // 100svh
        // offsetTop is untransformed and relative to the (sticky) pin.
        const top = (el) => el.offsetTop - track.offsetTop;
        const travel = Math.max(0, top(text) + text.offsetHeight / 2 - view / 2);
        const drift = Math.max(SLOWDOWN * travel, view / 2);
        const hold = HOLD * view;
        stage.style.height = view + drift + hold + "px";

        // Progress over the stage is 0-100%; the drift owns the first part.
        const share = (drift / (drift + hold)) * 100;
        track.style.setProperty("--travel", travel + "px");
        track.style.animationRange = `contain 0% contain ${share.toFixed(2)}%`;

        for (const el of fades) {
            const y = top(el);
            const at = (screen) =>
                travel ? Math.min(1, Math.max(0, (y - screen * view) / travel)) * share : 0;
            const from = at(0.95);
            const to = Math.max(at(0.7), Math.min(share, from + 15));
            el.style.animationRange = `contain ${from.toFixed(2)}% contain ${to.toFixed(2)}%`;
        }
    }

    measure();
    window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener("load", measure, { once: true });
})();
