import { useContext } from 'react';
import { EdenContext } from '@/contexts/EdenContext';

export function useEden() {
  const context = useContext(EdenContext);
  if (!context) throw new Error('useEden must be used within EdenProvider');
  return context;
}
