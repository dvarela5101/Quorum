import { useState, useEffect, useCallback } from 'react';
import type { Tarea } from './tipos-api';

export type EstadoCarga = 'cargando' | 'listo' | 'error';

export function useTareas(adminId: string) {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');

  const cargar = useCallback(async () => {
    setEstado('cargando');
    try {
      const resp = await fetch(`/tareas/${adminId}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const datos = await resp.json() as Tarea[];
      setTareas(datos);
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  }, [adminId]);

  useEffect(() => {
    void cargar();
    // Refresca cada 15 segundos para mostrar nuevas tareas
    const intervalo = setInterval(() => { void cargar(); }, 15_000);
    return () => clearInterval(intervalo);
  }, [cargar]);

  return { tareas, estado, recargar: cargar };
}
