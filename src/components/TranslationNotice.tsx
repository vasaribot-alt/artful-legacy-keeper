import { Languages } from "lucide-react";
import { getActiveTranslation, setTranslation, translationLanguages } from "@/lib/siteTranslation";

// Shown on every page while a translation is active, so a visitor can always
// return to the original English, also on pages without the public header.
const TranslationNotice = () => {
  const active = getActiveTranslation();
  const language = translationLanguages.find((l) => l.code === active);
  if (!language) return null;

  return (
    <div
      translate="no"
      className="notranslate fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-border bg-background/95 px-3 py-1.5 text-xs text-muted-foreground shadow-sm backdrop-blur-sm"
    >
      <Languages className="h-3.5 w-3.5" />
      <span lang={language.code}>{language.label}</span>
      <button
        type="button"
        onClick={() => setTranslation(null)}
        className="font-medium text-foreground underline underline-offset-2"
      >
        Show original
      </button>
    </div>
  );
};

export default TranslationNotice;
