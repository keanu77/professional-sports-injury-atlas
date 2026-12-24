/** The prerendered document sets the language before any controls initialize. */
export const isEnglishPage = (): boolean =>
  document.documentElement.lang.toLowerCase().split("-")[0] === "en";

export const uiText = (chinese: string, english: string): string =>
  isEnglishPage() ? english : chinese;

/** Keep the target route while carrying over client-side filters and anchors. */
export function syncLanguageSwitch(): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>(
    "a[data-language-switch]",
  )) {
    const url = new URL(link.href);
    url.search = window.location.search;
    url.hash = window.location.hash;
    link.setAttribute("href", `${url.pathname}${url.search}${url.hash}`);
  }
}
