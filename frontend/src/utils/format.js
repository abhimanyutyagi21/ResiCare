import i18n from '../i18n';
const loc = () => (i18n.language === 'hi' ? 'hi-IN' : 'en-IN');

export function fmtDate(iso) {
  return new Date(iso).toLocaleDateString(loc(), { day: '2-digit', month: 'short', year: 'numeric' });
}
export function fmtDateTime(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString(loc(), { day: '2-digit', month: 'short' }) + ', ' +
    d.toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' })
  );
}
export const byNewest = (field = 'createdAt') => (a, b) => new Date(b[field]) - new Date(a[field]);

export const CATEGORIES = ['Plumbing', 'Electrical', 'Lift', 'Carpentry', 'Cleaning', 'Security', 'Parking', 'Other'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Emergency'];
export const STATUSES = ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
export const SPECIALIZATIONS = ['Electrician', 'Plumber', 'Carpenter', 'Cleaner', 'Lift Technician'];
export const isDone = (status) => status === 'Resolved' || status === 'Closed';
