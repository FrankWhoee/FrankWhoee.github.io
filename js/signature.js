// Draw the #signature path once it's mostly on screen (see #signature in
// css/essay.css). Without IntersectionObserver, draw it straight away.
(function () {
    const sig = document.getElementById("signature");
    if (!sig) return;
    if (!("IntersectionObserver" in window)) {
        sig.classList.add("is-visible");
        return;
    }
    new IntersectionObserver(
        (entries, obs) => {
            // Check every entry: a jump straight to the signature (e.g. scroll
            // restored on reload) can batch a stale "not visible" one first.
            if (entries.some((e) => e.isIntersecting)) {
                sig.classList.add("is-visible");
                obs.disconnect(); // draw it once, not every time it re-enters
            }
        },
        { threshold: 0.6 },
    ).observe(sig);
})();
