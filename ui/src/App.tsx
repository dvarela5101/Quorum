import { useState } from 'react';
import { useTareas } from './useTareas';
import { TarjetaTarea } from './components/TarjetaTarea';
import type { Tarea } from './tipos-api';

// ID del administrador — en producción vendrá de la sesión autenticada
const ADMIN_ID = 'gloria';

// Orden de los estados en el tablero: primero los que necesitan acción
const ORDEN_ESTADOS: Record<string, number> = {
  Reportada: 0,
  Asignada: 1,
  Programada: 2,
  Hecha: 3,
  Cerrada: 4,
};

function ordenarTareas(tareas: Tarea[]): Tarea[] {
  return [...tareas].sort((a, b) => {
    // Primero las que tienen motivos en rojo
    const rojoA = a.motivosRojo.length > 0 ? -1 : 0;
    const rojoB = b.motivosRojo.length > 0 ? -1 : 0;
    if (rojoA !== rojoB) return rojoA - rojoB;
    return (ORDEN_ESTADOS[a.estado] ?? 9) - (ORDEN_ESTADOS[b.estado] ?? 9);
  });
}

export default function App() {
  const { tareas, estado, recargar } = useTareas(ADMIN_ID);
  const [filtroCerradas, setFiltroCerradas] = useState(false);

  const activas = tareas.filter((t) => t.estado !== 'Cerrada');
  const cerradas = tareas.filter((t) => t.estado === 'Cerrada');
  const visibles = ordenarTareas(filtroCerradas ? tareas : activas);

  return (
    <main style={{
      maxWidth: 720,
      margin: '0 auto',
      padding: '24px 16px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* Cabecera */}
      <header style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: '#1a1a1a' }}>
            🏢 Quorum
          </h1>
          <button
            onClick={() => { void recargar(); }}
            style={{
              background: 'none',
              border: '2px solid #ccc',
              borderRadius: 10,
              padding: '8px 16px',
              fontSize: 16,
              cursor: 'pointer',
              minHeight: 44,
            }}
          >
            🔄 Actualizar
          </button>
        </div>

        {/* Resumen */}
        {estado === 'listo' && (
          <div style={{
            marginTop: 16,
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
          }}>
            <Pastilla
              label={`${activas.length} por atender`}
              color={activas.length > 0 ? '#e88a00' : '#38a169'}
            />
            {cerradas.length > 0 && (
              <Pastilla label={`${cerradas.length} cerradas`} color="#888" />
            )}
          </div>
        )}
      </header>

      {/* Estados */}
      {estado === 'cargando' && (
        <p style={{ fontSize: 20, color: '#555', textAlign: 'center', marginTop: 48 }}>
          Cargando tareas...
        </p>
      )}

      {estado === 'error' && (
        <div style={{
          background: '#fff5f5',
          border: '2px solid #e53e3e',
          borderRadius: 12,
          padding: 20,
          textAlign: 'center',
        }}>
          <p style={{ fontSize: 20, color: '#c00', margin: '0 0 12px' }}>
            ⚠️ No se pudieron cargar las tareas
          </p>
          <button onClick={() => { void recargar(); }} style={{
            background: '#1a56db',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            padding: '12px 24px',
            fontSize: 17,
            cursor: 'pointer',
            minHeight: 48,
          }}>
            Volver a intentar
          </button>
        </div>
      )}

      {/* Lista de tareas */}
      {estado === 'listo' && visibles.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: 60 }}>
          <p style={{ fontSize: 48, margin: '0 0 12px' }}>✅</p>
          <p style={{ fontSize: 22, color: '#38a169', fontWeight: 600 }}>
            Todo al día
          </p>
          <p style={{ fontSize: 17, color: '#666' }}>
            No hay tareas pendientes en este momento.
          </p>
        </div>
      )}

      {estado === 'listo' && visibles.map((tarea) => (
        <TarjetaTarea
          key={tarea.id}
          tarea={tarea}
          onAsignada={recargar}
        />
      ))}

      {/* Mostrar / ocultar cerradas */}
      {estado === 'listo' && cerradas.length > 0 && (
        <button
          onClick={() => setFiltroCerradas(!filtroCerradas)}
          style={{
            background: 'none',
            border: 'none',
            color: '#888',
            fontSize: 16,
            cursor: 'pointer',
            marginTop: 8,
            padding: '8px 0',
            textDecoration: 'underline',
          }}
        >
          {filtroCerradas
            ? 'Ocultar tareas cerradas'
            : `Ver ${cerradas.length} tarea${cerradas.length > 1 ? 's' : ''} cerrada${cerradas.length > 1 ? 's' : ''}`}
        </button>
      )}
    </main>
  );
}

function Pastilla({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      background: color + '22',
      border: `2px solid ${color}`,
      color,
      borderRadius: 20,
      padding: '4px 14px',
      fontSize: 15,
      fontWeight: 600,
    }}>
      {label}
    </span>
  );
}
