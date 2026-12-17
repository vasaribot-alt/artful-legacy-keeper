import { Check, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getActiveTranslation, setTranslation, translationLanguages } from "@/lib/siteTranslation";

const PublicTranslateMenu = () => {
  const active = getActiveTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="notranslate gap-1.5 px-2 text-muted-foreground hover:text-foreground"
          translate="no"
          aria-label="Translate this page"
          title="Translate this page"
        >
          <Languages className="h-4 w-4" />
          <span>Translate</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} translate="no" className="notranslate max-h-[70vh] overflow-y-auto">
        <DropdownMenuLabel>Translate this page</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer justify-between gap-6" onSelect={() => setTranslation(null)}>
          <span>English</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            Original {!active && <Check className="h-3 w-3" />}
          </span>
        </DropdownMenuItem>
        {translationLanguages.map(({ code, label, english }) => (
          <DropdownMenuItem
            key={code}
            className="cursor-pointer justify-between gap-6"
            aria-label={`Translate this page into ${english}`}
            onSelect={() => setTranslation(code)}
          >
            <span lang={code}>{label}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              {english} {active === code && <Check className="h-3 w-3" />}
            </span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <p className="max-w-56 px-2 py-1.5 text-xs leading-relaxed text-muted-foreground">
          Automatic translation by Google Translate.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default PublicTranslateMenu;
