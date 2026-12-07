import { useContext } from 'react';
import { ComparadorContext } from './ComparadorContext';

export function useComparador() {
  const contexto = useContext(ComparadorContext);

  if (!contexto) {
    throw new Error('useComparador debe usarse dentro de <ComparadorProvider>');
  }

  return contexto;
}
