import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";

interface LanguageToggleProps {
  language: "en" | "hi";
  onLanguageChange: (language: "en" | "hi") => void;
}

export function LanguageToggle({ language, onLanguageChange }: LanguageToggleProps) {
  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-full p-1 shadow-soft">
        <Languages className="w-4 h-4 text-primary ml-3" />
        <Button
          variant={language === "en" ? "default" : "ghost"}
          size="sm"
          onClick={() => onLanguageChange("en")}
          className="rounded-full h-8 px-3"
        >
          EN
        </Button>
        <Button
          variant={language === "hi" ? "default" : "ghost"}
          size="sm"
          onClick={() => onLanguageChange("hi")}
          className="rounded-full h-8 px-3"
        >
          हिं
        </Button>
      </div>
    </div>
  );
}