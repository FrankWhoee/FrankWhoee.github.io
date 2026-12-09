// Floating "typewriter" text that drifts over the gracie background video.
// startDrift(container, markdownText, { avoid: [elements to keep text off] })
(function () {
    const MAX_ON_SCREEN = 15;
    const PLACE_ATTEMPTS = 40;
    const PADDING = 2;

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function splitIntoLines(doc) {
        const out = [];
        const endChars = ["\n", ".", "–", ":", "?", "!"];
        let curr = "";
        for (const line of doc.split("\n")) {
            const words = line.split(" ");
            for (let j = 0; j < words.length; j++) {
                if (curr.length > 40 || endChars.includes(curr.charAt(curr.length - 2))) {
                    out.push(curr);
                    curr = "";
                    continue;
                }
                curr += words[j] + " ";
            }
            if (curr !== "") {
                out.push(curr);
                curr = "";
            }
        }
        return out.filter((t) => t.trim() !== "");
    }

    window.startDrift = function (container, doc, opts) {
        opts = opts || {};
        const avoidEls = opts.avoid || [];
        const lines = shuffle(splitIntoLines(doc));
        const paragraphs = [];
        let nextText = 0;
        let visible = true;

        function obstacles() {
            const c = container.getBoundingClientRect();
            return avoidEls.map((el) => {
                const r = el.getBoundingClientRect();
                return { left: r.left - c.left, top: r.top - c.top, width: r.width, height: r.height };
            });
        }

        function overlapping(top, left, width, height, others) {
            for (const p of others) {
                if (
                    !(
                        left + width + PADDING < p.left ||
                        left - PADDING > p.left + p.width ||
                        top + height + PADDING < p.top ||
                        top - PADDING > p.top + p.height
                    )
                ) {
                    return true;
                }
            }
            return false;
        }

        function placeText(text) {
            const p = document.createElement("p");
            p.className = "drift-line";
            p.textContent = text;
            p.dataset.fulltext = text;
            p.dataset.tick = 0;
            container.appendChild(p);
            const width = p.offsetWidth;
            const height = p.offsetHeight;
            p.textContent = "";

            const maxLeft = Math.max(0, container.clientWidth - width);
            const maxTop = Math.max(0, container.clientHeight - height);
            const others = paragraphs.concat(obstacles());

            // Give up after a few tries instead of looping forever: on small
            // screens there often isn't room for every line.
            for (let attempt = 0; attempt < PLACE_ATTEMPTS; attempt++) {
                const left = Math.floor(Math.random() * maxLeft);
                const top = Math.floor(Math.random() * maxTop);
                if (!overlapping(top, left, width, height, others)) {
                    p.style.left = left + "px";
                    p.style.top = top + "px";
                    paragraphs.push({ el: p, width, height, left, top });
                    return;
                }
            }
            p.remove();
        }

        function placeNext() {
            placeText(lines[nextText]);
            nextText = (nextText + 1) % lines.length;
        }

        function tick() {
            if (!visible) return;
            for (let i = paragraphs.length - 1; i >= 0; i--) {
                if (Math.random() < 0.1) continue;
                const p = paragraphs[i].el;
                const full = p.dataset.fulltext;
                const len = full.length;
                const t = parseInt(p.dataset.tick, 10);
                p.dataset.tick = t + 1;
                if (t <= len) {
                    p.textContent = full.slice(0, t);
                } else if (t <= len * 2) {
                    const n = t - len;
                    p.innerHTML = "";
                    const hidden = document.createElement("span");
                    hidden.style.color = "transparent";
                    hidden.textContent = full.slice(0, n);
                    p.append(hidden, full.slice(n));
                    p.dataset.tick = t + Math.floor(Math.random() * 3);
                } else {
                    p.remove();
                    paragraphs.splice(i, 1);
                }
            }
            while (paragraphs.length < target) {
                const before = paragraphs.length;
                placeNext();
                if (paragraphs.length === before) break; // no room right now
            }
        }

        // Pause the effect while it's scrolled off screen.
        if ("IntersectionObserver" in window) {
            new IntersectionObserver((entries) => {
                visible = entries[0].isIntersecting;
            }).observe(container);
        }

        // Ramp up to MAX_ON_SCREEN gradually, like the original.
        let target = 0;
        (function grow() {
            if (target >= MAX_ON_SCREEN) return;
            target++;
            setTimeout(grow, Math.floor(Math.random() * 1000));
        })();

        setInterval(tick, 100);
    };
})();
