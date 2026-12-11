// 时间轴播放节奏：播放时把疆域淡化和战线动画拉长到接近整月间隔，
// 手动拖动时保持短促过渡，避免界面响应变慢。
export const PLAYBACK_INTERVAL = 850;

export function playbackInterval(state) {
  return PLAYBACK_INTERVAL / Math.max(0.25, state?.speed || 1);
}

export function transitionDuration(state, idle) {
  if (!state?.playing) return idle;
  return Math.max(180, Math.min(1800, playbackInterval(state) * 0.94));
}

export function nextSnapshotDate(snapshotDate) {
  const year = Number(snapshotDate.slice(0, 4));
  const month = Number(snapshotDate.slice(4, 6));
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const lastDay = new Date(Date.UTC(nextYear, nextMonth, 0)).getUTCDate();
  return `${nextYear}${String(nextMonth).padStart(2, '0')}${String(lastDay).padStart(2, '0')}`;
}
