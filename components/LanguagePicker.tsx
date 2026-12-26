import { LANGUAGES } from "@/lib/languages";
import { LANGS, tr, type Lang } from "@/lib/strings";
import { Icon } from "./ui";

/** Shows the current language and changes it on the same screen. */
export function LanguagePicker({ lang, onPick }: { lang: Lang; onPick: (lang: Lang) => void }) {
  return (
    <label className="link pick">
      <Icon name="globe" />
      <span>{LANGUAGES[lang].name}</span>
      <Icon name="down" />
      <select aria-label={tr(lang, "chl")} value={lang} onChange={(e) => onPick(e.target.value as Lang)}>
        {LANGS.map((l) => <option key={l} value={l} lang={l}>{LANGUAGES[l].name}</option>)}
      </select>
    </label>
  );
}
