import { useState } from 'react';
import { AnnouncementCard, Button, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Select, Textarea } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../api/client.js';
import { byNewest } from '../../utils/format.js';
import { useTranslation } from 'react-i18next';

const CATEGORIES = ['General', 'Maintenance', 'Emergency', 'Security', 'Events'];
const PRIORITIES = ['Normal', 'Important', 'Emergency'];
const blank = { title: '', description: '', category: 'General', priority: 'Normal' };

export default function Announcements() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => api.announcements.list());
  const [editing, setEditing] = useState(null);   // null | { id?: string, ...fields }
  const [deleteId, setDeleteId] = useState(null);
  const [busy, setBusy] = useState(false);

  const items = [...(data || [])].sort(byNewest());

  async function save(e) {
    e.preventDefault();
    const { id, ...body } = editing;
    if (!body.title.trim() || !body.description.trim()) return;
    setBusy(true);
    try {
      if (id) { await api.announcements.update(id, body); toast(t('ann.updated')); }
      else { await api.announcements.create(body); toast(t('ann.published')); }
      setEditing(null);
      reload();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  }

  async function confirmDelete() {
    setBusy(true);
    try { await api.announcements.remove(deleteId); toast(t('ann.deleted')); setDeleteId(null); reload(); }
    catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader title={t('ann.title')} subtitle={isAdmin ? t('ann.subAdmin') : t('ann.subOther')}
        action={isAdmin && <Button icon="plus" onClick={() => setEditing({ ...blank })}>{t('ann.publish')}</Button>} />

      {loading && !data ? <Loading /> : error ? <ErrorState error={error} onRetry={reload} /> : items.length === 0 ? (
        <EmptyState title={t('ann.caughtUp')} message={t('ann.caughtUpMsg')} icon="announcement" />
      ) : (
        <div className="grid sm-2col" style={{ gap: '1rem' }}>
          {items.map((a) => (
            <AnnouncementCard key={a.id} announcement={a} actions={isAdmin && (
              <>
                <Button size="sm" variant="secondary" onClick={() => setEditing({ id: a.id, title: a.title, description: a.description, category: a.category, priority: a.priority })}>{t('common.edit')}</Button>
                <Button size="sm" variant="danger" onClick={() => setDeleteId(a.id)}>{t('common.delete')}</Button>
              </>
            )} />
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing.id ? t('ann.editTitle') : t('ann.publish')} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <Field label={t('common.title')}><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
            <Field label={t('common.description')}><Textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2" style={{ gap: 12 }}>
              <Field label={t('common.category')}><Select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c} value={c}>{t(`annCategory.${c}`)}</option>)}</Select></Field>
              <Field label={t('common.priority')}><Select value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: e.target.value })}>{PRIORITIES.map((c) => <option key={c} value={c}>{t(`annPriority.${c}`)}</option>)}</Select></Field>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <Button variant="secondary" onClick={() => setEditing(null)}>{t('common.cancel')}</Button>
              <Button type="submit" disabled={busy}>{t('common.save')}</Button>
            </div>
          </form>
        </Modal>
      )}

      {deleteId && (
        <Modal title={t('ann.deleteTitle')} maxWidth="26rem" onClose={() => setDeleteId(null)}
          footer={<><Button variant="secondary" onClick={() => setDeleteId(null)}>{t('common.cancel')}</Button><Button variant="danger" disabled={busy} onClick={confirmDelete}>{t('common.delete')}</Button></>}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('ann.deleteMsg')}</p>
        </Modal>
      )}
    </>
  );
}
