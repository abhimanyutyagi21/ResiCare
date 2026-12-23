import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { Button, Card, Field, Input, PageHeader, Select, Textarea } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api } from '../../api/client.js';
import { CATEGORIES, PRIORITIES } from '../../utils/format.js';
import { resizeImage } from '../../utils/media.js';
import { useTranslation } from 'react-i18next';

const MAX_FILES = 6;
const MAX_VIDEO_MB = 25;

export default function NewComplaint() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [form, setForm] = useState({ title: '', category: CATEGORIES[0], priority: PRIORITIES[0], description: '', tower: user.tower || '', floor: '', flat: user.flat || '' });
  const [attachments, setAttachments] = useState([]); // [{ file, type, preview }]
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // Free object URLs when the component unmounts.
  useEffect(() => () => attachments.forEach((a) => URL.revokeObjectURL(a.preview)), []); // eslint-disable-line

  async function onPickFiles(e) {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    const next = [];
    for (const file of picked) {
      if (attachments.length + next.length >= MAX_FILES) { toast(t('newComplaint.maxFiles', { max: MAX_FILES }), 'info'); break; }
      const isVideo = file.type.startsWith('video/');
      if (isVideo && file.size > MAX_VIDEO_MB * 1024 * 1024) { toast(t('newComplaint.maxVideo', { mb: MAX_VIDEO_MB }), 'error'); continue; }
      const processed = isVideo ? file : await resizeImage(file);
      next.push({ file: processed, type: isVideo ? 'video' : 'image', preview: URL.createObjectURL(processed) });
    }
    if (next.length) {
      setAttachments((a) => [...a, ...next]);
      setErrors((er) => ({ ...er, attachments: undefined }));
    }
  }

  function removeAttachment(i) {
    setAttachments((list) => {
      URL.revokeObjectURL(list[i].preview);
      return list.filter((_, idx) => idx !== i);
    });
  }

  async function onSubmit(e) {
    e.preventDefault();
    const er = {};
    if (!form.title.trim()) er.title = t('newComplaint.errTitle');
    if (!form.description.trim()) er.description = t('newComplaint.errDesc');
    if (!form.tower.trim() || !form.flat.trim()) er.location = t('newComplaint.errLocation');
    if (!attachments.length) er.attachments = t('newComplaint.errProof');
    setErrors(er);
    if (Object.keys(er).length) return;

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v.trim ? v.trim() : v));
    attachments.forEach((a) => fd.append('attachments', a.file));

    setBusy(true);
    try {
      const c = await api.complaints.create(fd);
      toast(t('newComplaint.success', { id: c.id }));
      navigate(`/resident/complaints/${c.id}`);
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title={t('newComplaint.title')} subtitle={t('newComplaint.subtitle')} />
      <Card style={{ maxWidth: '42rem', margin: '0 auto' }}>
        <form onSubmit={onSubmit} noValidate>
          <Field label={t('newComplaint.issueTitle')} error={errors.title}><Input value={form.title} onChange={set('title')} placeholder={t('newComplaint.titlePlaceholder')} /></Field>
          <div className="grid sm-2col" style={{ gap: '1rem' }}>
            <Field label={t('common.category')}><Select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c} value={c}>{t(`category.${c}`)}</option>)}</Select></Field>
            <Field label={t('common.priority')}><Select value={form.priority} onChange={set('priority')}>{PRIORITIES.map((p) => <option key={p} value={p}>{t(`priority.${p}`)}</option>)}</Select></Field>
          </div>
          <Field label={t('common.description')} error={errors.description}><Textarea rows={4} value={form.description} onChange={set('description')} placeholder={t('newComplaint.descPlaceholder')} /></Field>
          <Field label={t('newComplaint.location')} error={errors.location}>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              <Input placeholder={t('common.tower')} value={form.tower} onChange={set('tower')} />
              <Input placeholder={t('common.floor')} value={form.floor} onChange={set('floor')} />
              <Input placeholder={t('common.flat')} value={form.flat} onChange={set('flat')} />
            </div>
          </Field>
          <Field label={t('newComplaint.proof')} error={errors.attachments}>
            <label className="upload-box">
              <Icon name="image" size={17} /> {t('newComplaint.upload')}
              <input ref={fileInput} type="file" accept="image/*,video/*" multiple className="hidden" onChange={onPickFiles} />
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.75rem' }}>
              {attachments.map((a, i) => (
                <div key={a.preview} style={{ position: 'relative', width: 88, height: 88 }}>
                  {a.type === 'video'
                    ? <video src={a.preview} style={thumb} />
                    : <img src={a.preview} alt="" style={thumb} />}
                  <button type="button" onClick={() => removeAttachment(i)} aria-label={t('ui.removeFile')}
                    style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: 9999, background: 'var(--error)', color: '#fff', fontSize: '0.7rem', lineHeight: 1, cursor: 'pointer' }}>&times;</button>
                </div>
              ))}
            </div>
          </Field>

          {errors.form && <p className="field-error" style={{ fontSize: '0.875rem', marginBottom: '1rem', color: 'var(--error)' }}>{errors.form}</p>}
          <div style={{ display: 'flex', gap: 12, marginTop: '0.5rem' }}>
            <Button type="submit" disabled={busy}>{busy ? t('newComplaint.busy') : t('newComplaint.submit')}</Button>
            <Button variant="secondary" to="/resident/dashboard">{t('common.cancel')}</Button>
          </div>
        </form>
      </Card>
    </>
  );
}
const thumb = { width: '100%', height: '100%', objectFit: 'cover', borderRadius: '0.6rem', border: '1px solid var(--border)' };
