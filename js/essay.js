// Essay pages: essays/<name>.html shows the Markdown that Paper publishes
// (File → Publish to Site) as essays/<name>.md.js (window.essayMarkdown = "…").
// It's loaded with a <script> tag, which also works when the page is opened
// straight from disk (file://), where browsers block fetch().
// Image paths in the text are relative to Paper's documents folder (images/…),
// so they're pointed at the site's images/ folder. The text also feeds the
// drifting words in the hero (js/drift.js).
(function () {
    const content = document.getElementById("content");
    const name = location.pathname.split("/").pop().replace(/\.html?$/, "");

    function fail() {
        content.textContent = "Couldn't load this essay (" + name + ".md.js).";
    }

    const s = document.createElement("script");
    s.src = name + ".md.js";
    s.onerror = fail;
    s.onload = () => {
        if (typeof window.essayMarkdown !== "string") return fail();
        const doc = window.essayMarkdown.replace(/(\]\(|src=["'])images\//g, "$1../images/");
        content.innerHTML = marked.parse(doc);
        startDrift(document.getElementById("gracie"), doc, {
            avoid: [document.getElementById("title")],
        });
        showNext(window.essayNext);
        document.dispatchEvent(new Event("essayloaded"));
    };

    // Keep reading card: {name, title, cover?} from a "next:" marker in Paper.
    function showNext(next) {
        const box = document.getElementById("keep-reading");
        if (!box || !next || !next.name) return;
        const card = box.querySelector(".essay-card");
        card.querySelector("h1").textContent = next.title || next.name;
        card.querySelector("a").href = next.name + ".html";
        if (next.cover) card.style.setProperty("--cover", 'url("' + next.cover + '")');
        box.hidden = false;
    }
    document.head.appendChild(s);
})();


function waitForElm(selector) {
    return new Promise(resolve => {
        if (document.querySelector(selector)) {
            return resolve(document.querySelector(selector));
        }

        const observer = new MutationObserver(mutations => {
            if (document.querySelector(selector)) {
                observer.disconnect();
                resolve(document.querySelector(selector));
            }
        });

        // If you get "parameter 1 is not of type 'Node'" error, see https://stackoverflow.com/a/77855838/492336
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    });
}