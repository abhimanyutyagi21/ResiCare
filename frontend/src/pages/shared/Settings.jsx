import { Button, Card, PageHeader, Select } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import LanguageSwitcher from '../../components/LanguageSwitcher.jsx';
import { useTranslation } from 'react-i18next';

const rowStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0', fontSize: '0.875rem' };

export default function Settings() {
  const { t } = useTranslation();
  const { user, updateProfile, logout } = useAuth();
  const { pref, setTheme } = useTheme();
  const toast = useToast();
  const notif = user.settings || { email: true, sms: false };

  async function toggle(key) {
    try { await updateProfile({ settings: { ...notif, [key]: !notif[key] } }); toast(t('common.preferenceSaved')); }
    catch (err) { toast(err.message, 'error'); }
  }

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div style={{ maxWidth: '32rem', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <Card>
          <h3 className="font-display font-bold text-sm" style={{ marginBottom: '1rem' }}>{t('settings.notifications')}</h3>
          <label style={rowStyle}>{t('settings.emailNotif')}<input type="checkbox" checked={!!notif.email} onChange={() => toggle('email')} /></label>
          <label style={rowStyle}>{t('settings.smsNotif')}<input type="checkbox" checked={!!notif.sms} onChange={() => toggle('sms')} /></label>
        </Card>
        <Card>
          <h3 className="font-display font-bold text-sm" style={{ marginBottom: '1rem' }}>{t('settings.appearance')}</h3>
          <Select value={pref} onChange={(e) => { setTheme(e.target.value); toast(t('common.preferenceSaved')); }}>
            <option value="light">{t('theme.light')}</option><option value="dark">{t('theme.dark')}</option><option value="system">{t('theme.system')}</option>
          </Select>
        </Card>
        <Card>
          <h3 className="font-display font-bold text-sm" style={{ marginBottom: '1rem' }}>{t('settings.language')}</h3>
          <LanguageSwitcher />
        </Card>
        <Button variant="danger" icon="logout" onClick={logout} style={{ alignSelf: 'flex-start' }}>{t('common.logout')}</Button>
      </div>
    </>
  );
}
