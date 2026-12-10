// marked extension: pipe tables without the |---|---| divider row.
// GFM only treats a block as a table when its second line is a divider, so
//   | ![](a.png) | ![](b.png) |
//   | caption a  | caption b  |
// would otherwise render as a paragraph of literal pipes. Every row of such a
// block becomes a body row (there is no header). Tables that do have a divider
// row are left to marked's own table parser.
(function () {
    const ROW = /^ {0,3}\|.*\|[ \t]*$/;
    const DIVIDER = /^ {0,3}\|?(?:[ \t]*:?-+:?[ \t]*\|)+[ \t]*:?-*:?[ \t]*$/;

    function splitCells(line) {
        const inner = line.trim().replace(/^\|/, "").replace(/\|$/, "");
        return inner.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
    }

    marked.use({
        extensions: [
            {
                name: "dividerlessTable",
                level: "block",
                start(src) {
                    const m = src.match(/(?:^|\n) {0,3}\|/);
                    return m ? m.index + (m[0][0] === "\n" ? 1 : 0) : undefined;
                },
                tokenizer(src) {
                    const lines = [];
                    let raw = "";
                    for (const line of src.split("\n")) {
                        if (!ROW.test(line)) break;
                        lines.push(line);
                        raw += line + "\n";
                    }
                    if (!lines.length) return;
                    if (lines.length > 1 && DIVIDER.test(lines[1])) return; // a real GFM table
                    if (!src.startsWith(raw)) raw = raw.slice(0, -1); // last line had no newline
                    return {
                        type: "dividerlessTable",
                        raw,
                        rows: lines.map((line) =>
                            splitCells(line).map((text) => this.lexer.inlineTokens(text)),
                        ),
                    };
                },
                renderer(token) {
                    const body = token.rows
                        .map(
                            (cells) =>
                                "<tr>" +
                                cells.map((c) => `<td>${this.parser.parseInline(c)}</td>`).join("") +
                                "</tr>\n",
                        )
                        .join("");
                    return `<table>\n<tbody>\n${body}</tbody>\n</table>\n`;
                },
            },
        ],
    });
})();
