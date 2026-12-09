import type { SetLocaleFn } from "../paraglide/runtime";

interface IParaGlideLocaleProps {
  getLocale: () => string;
  locales: readonly Parameters<SetLocaleFn>[0][];
  setLocale: SetLocaleFn;
  label: string;
}

const LanguageSelector = ({ getLocale, locales, setLocale, label }: IParaGlideLocaleProps) => {
  return (
    <div className="language-selector">
      <label className="visually-hidden" htmlFor="language-select">{label}</label>
      <select
        className="language-selector__select"
        id="language-select"
        value={getLocale()}
        onChange={(event) => {
          const nextLocale = locales.find((locale) => locale === event.currentTarget.value);
          if (nextLocale) setLocale(nextLocale);
        }}
      >
        {locales.map((locale) => (
          <option key={locale} value={locale}>
            {locale.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;