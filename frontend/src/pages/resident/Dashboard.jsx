import { Link } from 'react-router-dom';
import { AnnouncementCard, Button, ComplaintCard, EmptyState, ErrorState, Loading, PageHeader, StatCard } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../api/client.js';
import { byNewest, isDone } from '../../utils/format.js';
import { useTranslation } from 'react-i18next';

export default function ResidentDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const complaints = useFetch(() => api.complaints.list());
  const announcements = useFetch(() => api.announcements.list());

  if (complaints.loading && !complaints.data) return <Loading />;
  if (complaints.error) return <ErrorState error={complaints.error} onRetry={complaints.reload} />;

  const mine = complaints.data;
  const stats = {
    active: mine.filter((c) => !isDone(c.status)).length,
    pending: mine.filter((c) => c.status === 'Pending').length,
    progress: mine.filter((c) => c.status === 'In Progress').length,
    resolved: mine.filter((c) => isDone(c.status)).length,
  };
  const recent = [...mine].sort(byNewest()).slice(0, 4);
  const recentAnn = [...(announcements.data || [])].sort(byNewest()).slice(0, 2);

  return (
    <>
      <PageHeader
        title={t('resident.greeting', { name: user.name.split(' ')[0] })}
        subtitle={t('resident.dashSub')}
        action={<Button icon="plus" to="/resident/complaints/new">{t('common.reportIssue')}</Button>}
      />
      <div className="grid stat-grid" style={{ gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label={t('resident.active')} value={stats.active} />
        <StatCard label={t('resident.pending')} value={stats.pending} tone="warning" />
        <StatCard label={t('resident.inProgress')} value={stats.progress} />
        <StatCard label={t('resident.resolved')} value={stats.resolved} tone="success" />
      </div>
      <div className="dash-grid">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h2 className="font-display font-bold">{t('resident.recent')}</h2>
            <Link to="/resident/complaints" style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--primary)' }}>{t('common.viewAll')}</Link>
          </div>
          {recent.length === 0 ? (
            <EmptyState title={t('resident.noComplaints')} message={t('resident.noComplaintsMsg')} actionLabel={t('common.reportIssue')} actionTo="/resident/complaints/new" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recent.map((c) => <ComplaintCard key={c.id} complaint={c} to={`/resident/complaints/${c.id}`} />)}
            </div>
          )}
        </div>
        <div>
          <h2 className="font-display font-bold" style={{ marginBottom: '0.75rem' }}>{t('nav.announcements')}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recentAnn.map((a) => <AnnouncementCard key={a.id} announcement={a} />)}
            <Button variant="secondary" to="/resident/announcements" style={{ width: '100%' }}>{t('resident.viewAllAnn')}</Button>
          </div>
        </div>
      </div>
    </>
  );
}
