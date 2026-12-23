import Icon from './Icon.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useTranslation } from 'react-i18next';

export default function ThemeToggle() {
  const { t } = useTranslation();
  const { resolved, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme} className="theme-toggle focus-ring" title={t('theme.toggle')} aria-label={t('theme.toggle')}>
      <Icon name={resolved === 'dark' ? 'sun' : 'moon'} size={17} />
    </button>
  );
}
