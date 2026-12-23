import { useState } from 'react';
import { ComplaintCard, EmptyState, ErrorState, Loading, PageHeader } from '../../components/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../api/client.js';
import { byNewest } from '../../utils/format.js';
import { useTranslation } from 'react-i18next';

const FILTERS = ['All', 'Assigned', 'In Progress', 'Resolved', 'Closed'];

export default function AssignedComplaints() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState('All');
  const { data, loading, error, reload } = useFetch(() => api.complaints.list());
  const items = (data || []).filter((c) => filter === 'All' || c.status === filter).sort(byNewest('updatedAt'));

  return (
    <>
      <PageHeader title={t('nav.assignedComplaints')} subtitle={t('worker.assignedSub')} />
      <div className="filter-pills">
        {FILTERS.map((s) => <button key={s} type="button" className={`pill${s === filter ? ' active' : ''}`} onClick={() => setFilter(s)}>{s === 'All' ? t('common.all') : t(`status.${s}`)}</button>)}
      </div>
      {loading && !data ? <Loading /> : error ? <ErrorState error={error} onRetry={reload} /> : items.length === 0 ? (
        <EmptyState title={t('worker.noTasks')} message={t('worker.noTasksMsg')} icon="complaints" />
      ) : (
        <div className="grid sm-2col" style={{ gap: '0.75rem' }}>
          {items.map((c) => <ComplaintCard key={c.id} complaint={c} to={`/worker/complaints/${c.id}`} />)}
        </div>
      )}
    </>
  );
}
