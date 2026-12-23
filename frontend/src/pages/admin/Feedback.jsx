import { Card, EmptyState, ErrorState, Loading, PageHeader, StatCard, Stars } from '../../components/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../api/client.js';
import { byNewest, fmtDate } from '../../utils/format.js';
import { useTranslation } from 'react-i18next';

export default function AdminFeedback() {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useFetch(() => api.feedback.list());
  if (loading && !data) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const sorted = [...data].sort(byNewest('date'));
  const avg = data.length ? (data.reduce((s, f) => s + f.rating, 0) / data.length).toFixed(1) : '\u2014';

  return (
    <>
      <PageHeader title={t('resident.fbTitle')} subtitle={t('admin.fbSub')} />
      <div className="grid grid-cols-2" style={{ gap: '1rem', marginBottom: '1.5rem', maxWidth: '28rem' }}>
        <StatCard label={t('admin.totalFb')} value={data.length} />
        <StatCard label={t('admin.avgRating')} value={avg} tone="success" />
      </div>
      {sorted.length === 0 ? (
        <EmptyState title={t('resident.noFb')} message={t('admin.fbEmptyMsg')} icon="feedback" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {sorted.map((f) => (
            <Card key={f.id}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p style={{ fontWeight: 500, fontSize: '0.875rem' }}>{f.complaintTitle || f.complaintId}</p>
                <div style={{ display: 'flex' }}><Stars rating={f.rating} /></div>
              </div>
              <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--muted)' }}>{f.residentName || ''} &middot; {fmtDate(f.date)}</p>
              {f.comment && <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>{f.comment}</p>}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
