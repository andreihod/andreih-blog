// Syntax highlighting that follows the site's light/dark theme through CSS
// variables, plus a transformer that frames each block with a header row
// (file name or language, and a copy button).

/** @type {import("shiki").ThemeRegistrationRaw} */
export const codeTheme = {
  name: "andreih",
  type: "light",
  colors: {
    "editor.foreground": "var(--code-fg)",
    "editor.background": "var(--code-bg)",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "var(--code-comment)", fontStyle: "italic" },
    },
    {
      scope: ["string", "string.quoted", "constant.character.escape", "markup.inline.raw"],
      settings: { foreground: "var(--code-string)" },
    },
    {
      scope: [
        "keyword.control",
        "keyword.other",
        "storage.type",
        "storage.modifier",
        "entity.name.section",
        "entity.other.attribute-name.table",
        "support.type.property-name.table",
      ],
      settings: { foreground: "var(--code-keyword)" },
    },
  ],
};

const el = (tagName, properties, children) => ({ type: "element", tagName, properties, children });
const text = (value) => ({ type: "text", value });

/** @returns {import("shiki").ShikiTransformer} */
export function codeFrame() {
  return {
    name: "andreih:code-frame",
    root(root) {
      const pre = root.children.find((node) => node.type === "element" && node.tagName === "pre");
      if (!pre) return;
      const meta = this.options.meta?.__raw ?? "";
      const label = /title="([^"]+)"/.exec(meta)?.[1] ?? this.options.lang ?? "";
      root.children = [
        el("figure", { className: ["code"] }, [
          el("figcaption", { className: ["code-head"] }, [
            el("span", {}, [text(label)]),
            el("button", { type: "button", className: ["code-copy"], "data-copy": "" }, [text("copy")]),
          ]),
          pre,
        ]),
      ];
    },
  };
}
