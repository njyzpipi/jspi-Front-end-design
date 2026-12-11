import MiniSearch from 'minisearch';
import { events } from './orbit.js';

// 中文没有空格，直接按词切分会让“斯大林格勒”只有一个 token。
// 这里同时索引单字和双字组合，英文与数字保持整词，查询时再交给 MiniSearch 排序。
function tokenize(text) {
  const value = String(text ?? '').toLowerCase();
  const tokens = value.match(/[a-z0-9]+/g) ?? [];
  for (const run of value.match(/[㐀-鿿]+/g) ?? []) {
    for (const character of run) tokens.push(character);
    for (let index = 0; index < run.length - 1; index += 1) tokens.push(run.slice(index, index + 2));
  }
  return tokens;
}

const index = new MiniSearch({
  idField: 'id',
  fields: ['title', 'titleEn', 'place', 'search', 'region'],
  storeFields: ['id'],
  tokenize,
  searchOptions: {
    boost: { title: 4, titleEn: 2.5, place: 2, search: 1, region: 0.8 },
    prefix: true,
    fuzzy: 0.2,
    combineWith: 'AND'
  }
});

index.addAll(events.map(event => ({
  id: event.id,
  title: event.title,
  titleEn: event.titleEn ?? '',
  place: event.place ?? '',
  search: event.search ?? '',
  region: event.regionId ?? ''
})));

export function searchEventIds(query) {
  const value = String(query ?? '').trim();
  if (!value) return [];
  return index.search(value).map(result => result.id);
}
