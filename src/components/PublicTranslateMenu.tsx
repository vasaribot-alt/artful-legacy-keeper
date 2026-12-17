import { Languages } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PUBLIC_SITE_ORIGIN = "https://globalartistregistry.org";

const languages = [
  { code: "no", label: "Norsk", english: "Norwegian" },
  { code: "sv", label: "Svenska", english: "Swedish" },
  { code: "da", label: "Dansk", english: "Danish" },
  { code: "fi", label: "Suomi", english: "Finnish" },
  { code: "is", label: "Íslenska", english: "Icelandic" },
  { code: "es", label: "Español", english: "Spanish" },
  { code: "fr", label: "Français", english: "French" },
  { code: "de", label: "Deutsch", english: "German" },
  { code: "it", label: "Italiano", english: "Italian" },
  { code: "pl", label: "Polski", english: "Polish" },
  { code: "ar", label: "العربية", english: "Arabic" },
];

const PublicTranslateMenu = () => {
  const { pathname, search, hash } = useLocation();
  const pageUrl = new URL(`${pathname}${search}${hash}`, PUBLIC_SITE_ORIGIN).toString();

  const translationUrl = (languageCode: string) => {
    const url = new URL("https://translate.google.com/translate");
    url.searchParams.set("sl", "en");
    url.searchParams.set("tl", languageCode);
    url.searchParams.set("u", pageUrl);
    return url.toString();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 px-2 text-muted-foreground hover:text-foreground"
          aria-label="Translate this page"
          title="Translate this page"
        >
          <Languages className="h-4 w-4" />
          <span>Translate</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="max-h-[70vh] overflow-y-auto">
        <DropdownMenuLabel>Translate this page</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {languages.map(({ code, label, english }) => (
          <DropdownMenuItem key={code} asChild className="cursor-pointer">
            <a
              href={translationUrl(code)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label={`Translate this page into ${english}`}
              className="flex items-center justify-between gap-6"
            >
              <span lang={code}>{label}</span>
              <span className="text-xs text-muted-foreground">{english}</span>
            </a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <p className="max-w-56 px-2 py-1.5 text-xs leading-relaxed text-muted-foreground">
          Opens Google Translate in a new tab.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default PublicTranslateMenu;
