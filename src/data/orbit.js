import index from 'virtual:orbit-index';

export const { events, theaters, firstMonth, lastMonth } = index;
export const eventById = new Map(events.map(event => [event.id, event]));
export const factionLabels = { allies: '同盟国', axis: '轴心国', comintern: '共产国际', neutral: '中立' };
export const monthNumber = value => Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1;
export const monthAt = value => Math.floor(value / 12) + '-' + String(value % 12 + 1).padStart(2, '0');
export const monthEnd = value => new Date(Date.UTC(Number(value.slice(0, 4)), Number(value.slice(5, 7)), 0)).toISOString().slice(0, 10);
export const intersectsMonth = (event, month) => event.time.slice(0, 7) <= month && event.end.slice(0, 7) >= month;
const requests = new Map();

export function loadOrbitData(path) {
  if (!requests.has(path)) {
    const promise = fetch(import.meta.env.BASE_URL + 'orbit-data/' + path).then(response => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).catch(error => {
      requests.delete(path);
      throw error;
    });
    requests.set(path, promise);
  }
  return requests.get(path);
}
