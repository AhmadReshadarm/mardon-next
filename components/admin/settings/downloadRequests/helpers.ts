export const formatDate = (v?: string | Date): string => {
  if (!v) return '—';
  const d = typeof v === 'string' ? new Date(v) : v;
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDuration = (seconds?: number): string => {
  if (!seconds || seconds < 0) return '—';
  if (seconds < 60) return `${seconds} сек`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};
