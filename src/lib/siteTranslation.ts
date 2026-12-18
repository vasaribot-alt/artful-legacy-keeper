// In-page translation for visitors. Google's proxy copy of the site
// (translate.goog) cannot load our scripts, so the page is translated in place:
// the visitor's choice is kept in the `googtrans` cookie Google's widget reads,
// and the widget script is loaded only when a language has been chosen.

export const translationLanguages = [
  { code: "nl", label: "Nederlands", english: "Dutch" },
  { code: "no", label: "Norsk", english: "Norwegian" },
  { code: "sv", label: "Svenska", english: "Swedish" },
  { code: "da", label: "Dansk", english: "Danish" },
  { code: "fi", label: "Suomi", english: "Finnish" },
  { code: "is", label: "Íslenska", english: "Icelandic" },
  { code: "es", label: "Español", english: "Spanish" },
  { code: "ca", label: "Català", english: "Catalan" },
  { code: "fr", label: "Français", english: "French" },
  { code: "de", label: "Deutsch", english: "German" },
  { code: "it", label: "Italiano", english: "Italian" },
  { code: "pl", label: "Polski", english: "Polish" },
  { code: "ar", label: "العربية", english: "Arabic" },
] as const;

const COOKIE = "googtrans";
const isSupported = (code: string | null | undefined): code is string =>
  !!code && translationLanguages.some((l) => l.code === code);

const cookieDomains = () => {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains: (string | null)[] = [null];
  if (parts.length >= 2) domains.push(`.${parts.slice(-2).join(".")}`);
  if (parts.length > 2) domains.push(`.${host}`);
  return domains;
};

const writeCookie = (value: string | null) => {
  for (const domain of cookieDomains()) {
    const scope = `path=/${domain ? `; domain=${domain}` : ""}`;
    // Always clear first so a stale value on another scope cannot win.
    document.cookie = `${COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; ${scope}`;
    if (value && domain === null) document.cookie = `${COOKIE}=${value}; ${scope}`;
  }
};

export const getActiveTranslation = (): string | null => {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/[a-z-]+\/([a-zA-Z-]+)/);
  return isSupported(match?.[1]) ? match![1] : null;
};

/** Choose a language (or null for the original English) and reload the page. */
export const setTranslation = (code: string | null) => {
  writeCookie(isSupported(code) ? `/en/${code}` : null);
  const url = new URL(window.location.href);
  url.searchParams.delete("lang");
  window.location.replace(url.toString());
};

// Google rewrites text nodes, which makes React's own DOM updates throw.
// Tolerate those moved nodes while a translation is active.
const tolerateTranslatedNodes = () => {
  const { removeChild, insertBefore } = Node.prototype;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child) as T;
  };
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insertBefore.call(this, node, ref) as T;
  };
};

// Google translates the page it finds on load but misses pages swapped in
// afterwards, so while a translation is active every page change is a full load.
const loadEachPageFresh = () => {
  document.addEventListener(
    "click",
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      window.location.assign(url.toString());
    },
    true,
  );
  // Page changes made by the app itself (after a form, a redirect).
  for (const method of ["pushState", "replaceState"] as const) {
    const original = history[method];
    history[method] = function (this: History, ...args: Parameters<History["pushState"]>) {
      const before = window.location.pathname;
      original.apply(this, args);
      if (window.location.pathname !== before) window.location.reload();
    };
  }
};

/** Run once at startup, before React renders. */
export const initSiteTranslation = () => {
  // A link such as /?lang=es opens the site already translated.
  const requested = new URLSearchParams(window.location.search).get("lang");
  if (requested === "en") writeCookie(null);
  else if (isSupported(requested)) writeCookie(`/en/${requested}`);

  if (!getActiveTranslation()) return;
  tolerateTranslatedNodes();
  loadEachPageFresh();

  const holder = document.createElement("div");
  holder.id = "google_translate_element";
  holder.style.display = "none";
  document.body.appendChild(holder);

  const w = window as unknown as Record<string, any>;
  w.googleTranslateElementInit = () => {
    new w.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, holder.id);
  };
  const script = document.createElement("script");
  script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  document.head.appendChild(script);
};
