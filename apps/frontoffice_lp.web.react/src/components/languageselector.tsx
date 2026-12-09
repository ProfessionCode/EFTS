import type { SetLocaleFn } from "../paraglide/runtime";

interface IParaGlideLocaleProps {
  getLocale: () => string;
  locales: readonly string[];
  setLocale: SetLocaleFn;
}

const LanguageSelector = ({ getLocale, locales, setLocale }: IParaGlideLocaleProps) => {
  return (
    <div className="language-selector">
        <select 
            className="form-select" 
            aria-label="Default select example"
            value={getLocale()}
            onChange={(e) => setLocale(e.target.value as Parameters<SetLocaleFn>[0])}
        >
            {locales.map((locale) => (
                <option key={locale} value={locale}>
                    {locale.toUpperCase()}
                </option>
            ))}
        </select>
    </div>
)};

export default LanguageSelector;