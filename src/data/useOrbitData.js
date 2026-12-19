import { useQuery } from '@tanstack/react-query';
import { loadOrbitData } from './orbit.js';

// 档案、战线和情报资源都走同一套查询缓存：相同路径只请求一次，
// 失效、重试和并发去重由 TanStack Query 处理。
export function useOrbitData(path) {
  const query = useQuery({
    queryKey: ['orbit-data', path],
    queryFn: () => loadOrbitData(path),
    enabled: Boolean(path),
    staleTime: Infinity,
    gcTime: 30 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false
  });
  return {
    data: query.data,
    error: query.error ?? undefined,
    retry: () => query.refetch()
  };
}
