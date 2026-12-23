/* eslint-disable @typescript-eslint/no-explicit-any -- RPC/query-hook test doubles */
import { describe, it, expect, vi } from 'vitest';
const { rpc, result } = vi.hoisted(() => {
 const result = { data: { rows: [{ id: 'older-than-5000' }], total: 7948 }, error: null as unknown };
 return { rpc: vi.fn(() => Promise.resolve(result)), result };
});
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
vi.mock('@tanstack/react-query', () => ({ useQuery: (opts: any) => opts, keepPreviousData: (x: any) => x }));
import { useEventosJMLPage, useQueuePage } from '@/hooks/useOrigoData';

describe('JML server pagination', () => {
 it('queries beyond 5000, exact global count and all filters on server', async () => {
  const options: any = useEventosJMLPage({ page: 241, pageSize: 25, search: 'Pessoa antiga', tipo: 'mover', origem: 'manual', since: '2026-01-01T00:00:00Z' });
  const data = await options.queryFn();
  expect(rpc).toHaveBeenCalledWith('eventos_jml_search_page', {
   p_page: 241, p_page_size: 25, p_search: 'Pessoa antiga', p_tipo: 'mover', p_origem: 'manual', p_since: '2026-01-01T00:00:00Z',
  });
  expect(data.total).toBe(7948);
 });
 it('queue drilldown applies both statuses and processed timestamp, never creation timestamp', async () => {
  const options: any = useQueuePage({ page: 1, pageSize: 25, status: ['pending','processing'], processedFrom: '2026-09-10T21:00:00Z' });
  await options.queryFn();
  expect(rpc).toHaveBeenCalledWith('iam_queue_search_page', expect.objectContaining({
   p_page: 1, p_page_size: 25, p_status: ['pending','processing'], p_processed_from: '2026-09-10T21:00:00Z',
  }));
  expect(options.queryKey[1].processedFrom).toBe('2026-09-10T21:00:00Z');
 });
 it('propagates failures rather than returning zero', async () => {
  result.error = new Error('offline');
  await expect((useEventosJMLPage({page: 1, pageSize: 25}) as any).queryFn()).rejects.toThrow('offline');
  result.error = null;
 });
});
