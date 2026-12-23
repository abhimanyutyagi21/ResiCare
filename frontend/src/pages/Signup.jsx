import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout.jsx';
import PasswordInput from './PasswordInput.jsx';
import { Button, Field, Input, Select } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { SPECIALIZATIONS } from '../utils/format.js';
import { useTranslation } from 'react-i18next';

const empty = { name: '', email: '', phone: '', role: 'resident', tower: '', flat: '', specialization: SPECIALIZATIONS[0], inviteCode: '', password: '', confirm: '' };

export default function Signup() {
  const { t } = useTranslation();
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={`/${user.role}/dashboard`} replace />;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = t('auth.signup.errName');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = t('auth.signup.errEmail');
    if (!/^\d{7,15}$/.test(form.phone.trim())) e.phone = t('auth.signup.errPhone');
    if (form.password.length < 6) e.password = t('auth.signup.errPassword');
    if (form.confirm !== form.password) e.confirm = t('auth.signup.errConfirm');
    if (form.role === 'admin' && !form.inviteCode.trim()) e.inviteCode = t('auth.signup.errInvite');
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    const data = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password, role: form.role };
    if (form.role === 'resident') { data.tower = form.tower.trim(); data.flat = form.flat.trim(); }
    if (form.role === 'worker') data.specialization = form.specialization;
    if (form.role === 'admin') data.inviteCode = form.inviteCode.trim();
    setBusy(true);
    try {
      await signup(data);
      toast(t('auth.signup.created'));
      navigate('/login');
    } catch (err) {
      setErrors({ [err.fields?.email ? 'email' : err.fields?.inviteCode ? 'inviteCode' : 'form']: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700 }}>{t('auth.signup.title')}</h1>
      <p style={{ fontSize: '0.875rem', marginTop: '0.4rem', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>{t('auth.signup.subtitle')}</p>

      <form onSubmit={onSubmit} noValidate>
        <Field label={t('common.fullName')} error={errors.name}><Input value={form.name} onChange={set('name')} placeholder={t('auth.signup.namePlaceholder')} /></Field>
        <Field label={t('common.email')} error={errors.email}><Input type="email" value={form.email} onChange={set('email')} placeholder={t('auth.login.emailPlaceholder')} autoComplete="email" /></Field>
        <Field label={t('common.phone')} error={errors.phone}><Input value={form.phone} onChange={set('phone')} placeholder={t('auth.signup.phonePlaceholder')} inputMode="numeric" /></Field>
        <Field label={t('common.role')}>
          <Select value={form.role} onChange={set('role')}>
            <option value="resident">{t('role.resident')}</option><option value="admin">{t('role.admin')}</option><option value="worker">{t('role.worker')}</option>
          </Select>
        </Field>

        {form.role === 'resident' && (
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label={t('common.tower')}><Input value={form.tower} onChange={set('tower')} placeholder="A" /></Field>
            <Field label={t('auth.signup.flatNumber')}><Input value={form.flat} onChange={set('flat')} placeholder="304" /></Field>
          </div>
        )}
        {form.role === 'worker' && (
          <Field label={t('common.specialization')}>
            <Select value={form.specialization} onChange={set('specialization')}>{SPECIALIZATIONS.map((s) => <option key={s} value={s}>{t(`spec.${s}`)}</option>)}</Select>
          </Field>
        )}
        {form.role === 'admin' && (
          <Field label={t('auth.signup.inviteCode')} error={errors.inviteCode} hint={t('auth.signup.inviteHint')}>
            <Input value={form.inviteCode} onChange={set('inviteCode')} />
          </Field>
        )}

        <Field label={t('common.password')} error={errors.password}><PasswordInput value={form.password} onChange={set('password')} placeholder={t('auth.signup.passwordPlaceholder')} autoComplete="new-password" /></Field>
        <Field label={t('auth.signup.confirm')} error={errors.confirm}><Input type="password" value={form.confirm} onChange={set('confirm')} placeholder={t('auth.signup.confirmPlaceholder')} autoComplete="new-password" /></Field>

        {errors.form && <div style={{ fontSize: '0.875rem', marginBottom: '1rem', padding: '0.6rem 0.9rem', borderRadius: '0.65rem', background: 'var(--error-bg)', color: 'var(--error)' }}>{errors.form}</div>}

        <Button type="submit" size="lg" disabled={busy} style={{ width: '100%', marginTop: '0.25rem' }}>{busy ? t('auth.signup.busy') : t('auth.signup.submit')}</Button>
        <p style={{ fontSize: '0.875rem', textAlign: 'center', marginTop: '1.25rem', color: 'var(--text-secondary)' }}>
          {t('auth.signup.haveAccount')} <Link to="/login" style={{ fontWeight: 500, color: 'var(--primary)' }}>{t('auth.signup.loginLink')}</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
