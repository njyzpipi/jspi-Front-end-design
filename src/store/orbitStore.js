import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 只把用户偏好放进持久化存储；可分享的筛选条件仍由 URL 承载。
export const useOrbitStore = create(persist(
  set => ({
    graphMode: 'network',
    setGraphMode: graphMode => set({ graphMode })
  }),
  {
    name: 'orbit.intel-ui',
    partialize: state => ({ graphMode: state.graphMode })
  }
));
