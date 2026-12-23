import { useTranslation } from 'react-i18next';

// Compact language picker used in the landing header, auth pages and app shell.
export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  return (
    <select
      className="lang-select focus-ring"
      value={i18n.language}
      onChange={(e) => i18n.changeLanguage(e.target.value)}
      aria-label={t('lang.switch')}
      title={t('lang.switch')}
    >
      <option value="en">{t('lang.en')}</option>
      <option value="hi">{t('lang.hi')}</option>
    </select>
  );
}
