import { parse, parseFragment, serialize, serializeOuter } from "parse5";
import { normalizeVideoSearch } from "../../src/lib/videos/search.ts";

const han = /\p{Script=Han}/u;
const searchFields = new Set(["data-search-text", "data-nerve-keywords"]);
const textFields = new Set([
  "alt",
  "title",
  "placeholder",
  "content",
  "aria-label",
  "aria-description",
  "aria-valuetext",
  "aria-roledescription",
  "aria-placeholder",
  "label",
]);

function attribute(node, name) {
  return node.attrs?.find((item) => item.name === name)?.value;
}

function englishPunctuation(text) {
  return text
    .replaceAll("｜", " | ")
    .replaceAll("：", ": ")
    .replaceAll("（", " (")
    .replaceAll("）", ")")
    .replaceAll("／", "/")
    .replaceAll("。", ".")
    .replaceAll("；", "; ")
    .replaceAll("、", ", ")
    .replaceAll("，", ", ")
    .replaceAll("〈", "“")
    .replaceAll("〉", "”");
}

function translated(value, dictionary, missing) {
  const key = value.trim();
  if (!han.test(key)) return englishPunctuation(value);
  const updated = /^內容整理：(\d{4}-\d{2}-\d{2})$/u.exec(key);
  if (updated)
    return value.replace(key, () => "Content updated: " + updated[1]);
  const rollingRange =
    /^近兩年：(\d{4}-\d{2}-\d{2}) 至 (\d{4}-\d{2}-\d{2})（台灣日期）。確切日期不詳者不列入日期區間，依日期排序時放在最後。內容整理日期不是影片上架或每個來源重新查核的日期。$/u.exec(
      key,
    );
  if (rollingRange) {
    return value.replace(
      key,
      () =>
        `Past two years: ${rollingRange[1]} to ${rollingRange[2]} (Taiwan dates). Events without an exact date are excluded from date filters and appear last when sorted by date. The content update date refers to the atlas entry. Video publication and individual source checks may have different dates.`,
    );
  }
  const replacement = dictionary[key];
  if (
    typeof replacement !== "string" ||
    !replacement.trim() ||
    han.test(replacement)
  ) {
    missing.add(key);
    return value;
  }
  return value.replace(key, () => replacement.trim());
}

// Only URLs for a generated public HTML counterpart may change. Shared assets,
// APIs, source documents, and external URLs keep their original spelling.
function englishUrl(value, origin, routes, page) {
  if (!value || value.startsWith("#") || value.startsWith("?")) return value;
  const absolute = /^https?:\/\//i.test(value);
  const url = URL.parse(value, new URL(page, origin));
  if (!url || url.origin !== origin || !routes.has(url.pathname)) return value;
  url.pathname = "/en" + url.pathname;
  if (url.pathname === "/en/contribute/") {
    const source = url.searchParams.get("page");
    if (routes.has(source)) url.searchParams.set("page", "/en" + source);
  }
  return absolute ? url.href : url.pathname + url.search + url.hash;
}

function translateJson(value, translate, rewriteUrl, key = "") {
  if (typeof value === "string") {
    if (key === "inLanguage" && /^zh(?:-|$)/i.test(value)) return "en";
    if (/^(?:https?:\/\/|\/)/i.test(value)) return rewriteUrl(value);
    return translate(value);
  }
  if (Array.isArray(value))
    return value.map((item) => translateJson(item, translate, rewriteUrl, key));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([field, item]) => [
        field,
        translateJson(item, translate, rewriteUrl, field),
      ]),
    );
  return value;
}

function fragment(markup, attributes = {}) {
  const node = parseFragment(markup).childNodes[0];
  for (const [name, value] of Object.entries(attributes))
    node.attrs.push({ name, value });
  return node;
}

function languageLink(path, lang) {
  return fragment(lang === "en" ? "<a>English</a>" : "<a>繁體中文</a>", {
    lang,
    hreflang: lang,
    href: path,
    "data-language-switch": "",
  });
}

/** Add reciprocal locale navigation without reserializing the Chinese source. */
export function renderAtlasPage(
  source,
  { page, routes, origin, dictionary, missing, output = true },
) {
  const document = parse(source, {
    sourceCodeLocationInfo: output,
    scriptingEnabled: false,
  });
  const translate = (value) => translated(value, dictionary, missing);
  const rewriteUrl = (value) => englishUrl(value, origin, routes, page);
  const slots = {};
  let alreadyPaired = false;

  function visit(node) {
    if (node.nodeName === "#text") {
      node.value = translate(node.value);
      return;
    }
    const tag = node.tagName;
    if (tag === "style") return;
    if (tag === "script") {
      if (attribute(node, "type") === "application/ld+json") {
        const data = JSON.parse(node.childNodes.map((n) => n.value).join(""));
        node.childNodes[0].value = JSON.stringify(
          translateJson(data, translate, rewriteUrl),
        ).replaceAll("<", "\\u003c");
      }
      return;
    }
    if (tag === "head") slots.head = node;
    const classes = attribute(node, "class")?.split(/\s+/) ?? [];
    if (classes.includes("site-nav-list")) slots.nav = node;
    if (classes.includes("footer-disclosure")) slots.footer = node;
    const rel = attribute(node, "rel");
    const metaKey = attribute(node, "property") ?? attribute(node, "name");
    const searchAttributes = [];
    for (const attr of node.attrs ?? []) {
      if (attr.name === "lang" && /^zh(?:-|$)/i.test(attr.value))
        attr.value = "en";
      else if (attr.name === "href" && tag === "a")
        attr.value = rewriteUrl(attr.value);
      else if (tag === "link" && rel === "canonical" && attr.name === "href")
        attr.value = new URL("/en" + page, origin).href;
      else if (
        tag === "meta" &&
        attr.name === "content" &&
        ["og:url", "twitter:url"].includes(metaKey)
      )
        attr.value = new URL("/en" + page, origin).href;
      else if (
        tag === "meta" &&
        attr.name === "content" &&
        metaKey === "og:locale"
      )
        attr.value = "en_US";
      else if (
        tag === "meta" &&
        attr.name === "content" &&
        ["og:image", "twitter:image"].includes(metaKey) &&
        attr.value.startsWith(origin + "/social/")
      )
        attr.value = origin + "/en" + attr.value.slice(origin.length);
      else if (
        tag === "meta" &&
        attr.name === "content" &&
        metaKey === "og:image:width"
      )
        attr.value = "1200";
      else if (
        tag === "meta" &&
        attr.name === "content" &&
        metaKey === "og:image:height"
      )
        attr.value = "630";
      else if (searchFields.has(attr.name)) searchAttributes.push(attr);
      else if (
        textFields.has(attr.name) ||
        attr.name.startsWith("data-") ||
        (attr.name === "value" &&
          tag === "input" &&
          ["button", "submit", "reset"].includes(attribute(node, "type")))
      ) {
        // URL-valued metadata and machine identifiers are opaque.
        if (han.test(attr.value) && !/^https?:\/\//i.test(attr.value))
          attr.value = translate(attr.value);
      }
    }
    if (node.childNodes) {
      node.childNodes = node.childNodes.filter((child) => {
        if (attribute(child, "data-atlas-locale") === undefined) return true;
        alreadyPaired = true;
        return false;
      });
      for (const child of node.childNodes) visit(child);
    }
    if (node.content) visit(node.content);
    for (const attr of searchAttributes) {
      const originalKeywords = attr.value;
      const visibleText = [];
      function gatherText(part) {
        if (part.nodeName === "#text") visibleText.push(part.value);
        for (const child of part.childNodes ?? []) gatherText(child);
      }
      gatherText(node);
      const codeKeywords = [
        "data-body",
        "data-sport",
        "data-content-types",
        "data-discovery-slug",
      ]
        .map((name) => attribute(node, name) ?? "")
        .join(" ");
      const translatedIndex = dictionary[attr.value.trim()];
      attr.value = normalizeVideoSearch(
        [
          originalKeywords,
          codeKeywords,
          ...visibleText,
          typeof translatedIndex === "string" && !han.test(translatedIndex)
            ? translatedIndex
            : "",
        ].join(" "),
      );
    }
  }
  visit(document);
  if (!output) return;
  if (!slots.head || !slots.nav || !slots.footer)
    throw new Error("Missing language navigation landmark on " + page);
  const insertions = [];
  function add(slot, zhNode, enNode) {
    enNode.attrs.push({ name: "data-atlas-locale", value: "" });
    enNode.parentNode = slot;
    slot.childNodes.push(enNode);
    if (!alreadyPaired && zhNode) {
      zhNode.attrs.push({ name: "data-atlas-locale", value: "" });
      insertions.push([
        slot.sourceCodeLocation.endTag.startOffset,
        serializeOuter(zhNode),
      ]);
    }
  }
  const enPage = "/en" + page;
  if (page !== "/404.html") {
    for (const [lang, path] of [
      ["zh-Hant", page],
      ["en", enPage],
      ["x-default", page],
    ]) {
      const alternate = () =>
        fragment("<link>", {
          rel: "alternate",
          hreflang: lang,
          href: new URL(path, origin).href,
        });
      add(slots.head, alternate(), alternate());
    }
  }
  const ogAlternate = (content) =>
    fragment("<meta>", { property: "og:locale:alternate", content });
  add(slots.head, ogAlternate("en_US"), ogAlternate("zh_TW"));
  function navigation(lang, path) {
    const item = fragment("<li></li>");
    const link = languageLink(path, lang);
    link.attrs.push({ name: "class", value: "site-nav-link" });
    item.childNodes.push(link);
    return item;
  }
  add(slots.nav, navigation("en", enPage), navigation("zh-Hant", page));
  const zhFooter = fragment("<p></p>");
  zhFooter.childNodes.push(languageLink(enPage, "en"));
  const enFooter = fragment(
    "<p>AI-assisted English translation. For the original wording, see the <a>Traditional Chinese edition</a>.</p>",
  );
  enFooter.childNodes[1].attrs.push(
    { name: "href", value: page },
    { name: "hreflang", value: "zh-Hant" },
    { name: "data-language-switch", value: "" },
  );
  add(slots.footer, zhFooter, enFooter);
  let zh = source;
  // Equal offsets occur in <head>. Reverse additions before the stable sort
  // so that the final source contains the same order as the English head.
  for (const [offset, markup] of insertions
    .reverse()
    .sort((a, b) => b[0] - a[0]))
    zh = zh.slice(0, offset) + markup + zh.slice(offset);
  return { zh, en: serialize(document, { scriptingEnabled: false }) };
}
