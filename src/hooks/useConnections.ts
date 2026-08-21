import { useEffect } from 'react';
import { useApi } from './useApi';
import { Connection } from '../types/connection';

export function useConnections(role: 'trainer' | 'trainee') {
  const { data: connections, isLoading, error, execute } = useApi<Connection[]>(`/connections?as=${role}`, 'GET');
  
  useEffect(() => {
    execute();
  }, [execute, role]);

  const connectionsList: Connection[] = Array.isArray(connections) 
    ? connections 
    : (connections as any)?.['hydra:member'] || (connections as any)?.member || [];

  return {
    connectionsList,
    isLoading,
    error,
    execute
  };
}
