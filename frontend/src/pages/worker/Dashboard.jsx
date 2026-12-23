import { ComplaintCard, EmptyState, ErrorState, Loading, PageHeader, StatCard } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../api/client.js';
import { byNewest, isDone } from '../../utils/format.js';
import { useTranslation } from 'react-i18next';

export default function WorkerDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: mine, loading, error, reload } = useFetch(() => api.complaints.list());
  if (loading && !mine) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const stats = {
    assigned: mine.filter((c) => c.status === 'Assigned').length,
    progress: mine.filter((c) => c.status === 'In Progress').length,
    resolved: mine.filter((c) => isDone(c.status)).length,
  };
  const active = mine.filter((c) => c.status !== 'Closed').sort(byNewest('updatedAt'));

  return (
    <>
      <PageHeader title={t('worker.hello', { name: user.name.split(' ')[0] })} subtitle={t('worker.sub')} />
      <div className="grid grid-cols-3" style={{ gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label={t('worker.assigned')} value={stats.assigned} tone="warning" />
        <StatCard label={t('resident.inProgress')} value={stats.progress} />
        <StatCard label={t('resident.resolved')} value={stats.resolved} tone="success" />
      </div>
      <h2 className="font-display font-bold" style={{ marginBottom: '0.75rem' }}>{t('worker.yourTasks')}</h2>
      {active.length === 0 ? (
        <EmptyState title={t('worker.noTasks')} message={t('worker.noTasksMsg')} icon="complaints" />
      ) : (
        <div className="grid sm-2col" style={{ gap: '0.75rem' }}>
          {active.map((c) => <ComplaintCard key={c.id} complaint={c} to={`/worker/complaints/${c.id}`} />)}
        </div>
      )}
    </>
  );
}
