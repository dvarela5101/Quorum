import { useState } from 'react';
import type { Tarea } from '../tipos-api';
import { colorEstado, iconoCategoria, etiquetaCategoria, etiquetaEstado } from '../utils';

interface Props {
  tarea: Tarea;
  onAsignada: () => void;
}

export function TarjetaTarea({ tarea, onAsignada }: Props) {
  const [asignando, setAsignando] = useState(false);
  const [nombreProveedor, setNombreProveedor] = useState('');
  const [telefonoProveedor, setTelefonoProveedor] = useState('');
  const [error, setError] = useState('');
  const [expandida, setExpandida] = useState(false);

  const { fondo, texto, borde } = colorEstado(tarea);
  const primerReporte = tarea.reportes[0];

  async function asignar() {
    if (!nombreProveedor.trim() || !telefonoProveedor.trim()) {
      setError('Ingresa nombre y teléfono del proveedor');
      return;
    }
    // TODO: llamar endpoint de asignar cuando esté disponible
    // Por ahora cierra el formulario optimistamente
    setAsignando(false);
    setError('');
    onAsignada();
  }

  return (
    <article
      style={{
        background: fondo,
        border: `2px solid ${borde}`,
        borderRadius: 16,
        padding: '20px 24px',
        marginBottom: 16,
      }}
    >
      {/* Cabecera */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 24 }}>{iconoCategoria(tarea.categoria)}</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: texto }}>
              {etiquetaCategoria(tarea.categoria)} · {tarea.zona}
            </span>
          </div>
          <p style={{ fontSize: 20, margin: '0 0 6px', color: '#1a1a1a' }}>
            {tarea.descripcion}
          </p>
          {primerReporte && (
            <p style={{ fontSize: 16, margin: 0, color: '#555' }}>
              Reportado por <strong>{primerReporte.reportante.nombre}</strong>
              {tarea.reportes.length > 1 && ` y ${tarea.reportes.length - 1} más`}
            </p>
          )}
        </div>

        {/* Insignia de estado */}
        <span style={{
          background: borde,
          color: '#fff',
          borderRadius: 20,
          padding: '4px 14px',
          fontSize: 15,
          fontWeight: 600,
          whiteSpace: 'nowrap',
        }}>
          {etiquetaEstado(tarea.estado)}
        </span>
      </div>

      {/* Proveedor asignado */}
      {tarea.proveedor && (
        <div style={{ marginTop: 12, padding: '10px 14px', background: '#fff', borderRadius: 10 }}>
          <span style={{ fontSize: 16, color: '#333' }}>
            🔧 Asignado a <strong>{tarea.proveedor.nombre}</strong>
            {tarea.fechaVisita && ` · visita el ${tarea.fechaVisita}`}
          </span>
        </div>
      )}

      {/* Motivos en rojo */}
      {tarea.motivosRojo.length > 0 && (
        <div style={{ marginTop: 10, padding: '8px 14px', background: '#fff0f0', borderRadius: 10 }}>
          <span style={{ fontSize: 16, color: '#c00' }}>
            ⚠️ {tarea.motivosRojo.join(' · ')}
          </span>
        </div>
      )}

      {/* Botones de acción */}
      <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          onClick={() => setExpandida(!expandida)}
          style={estiloBotonSecundario}
        >
          {expandida ? 'Ocultar detalle' : 'Ver detalle'}
        </button>

        {(tarea.estado === 'Reportada' || tarea.estado === 'Asignada') && !asignando && (
          <button
            onClick={() => setAsignando(true)}
            style={estiloBotonPrimario}
          >
            {tarea.proveedor ? '🔄 Reasignar' : '👷 Asignar proveedor'}
          </button>
        )}
      </div>

      {/* Detalle expandido */}
      {expandida && (
        <div style={{ marginTop: 14, borderTop: '1px solid #ddd', paddingTop: 14 }}>
          <p style={{ fontSize: 16, color: '#333', margin: '0 0 8px' }}>
            <strong>Reportes ({tarea.reportes.length})</strong>
          </p>
          {tarea.reportes.map((r, i) => (
            <div key={i} style={{ fontSize: 15, color: '#444', marginBottom: 6 }}>
              • <strong>{r.reportante.nombre}</strong> ({r.reportante.telefono}): {r.descripcion}
            </div>
          ))}
        </div>
      )}

      {/* Formulario de asignación */}
      {asignando && (
        <div style={{ marginTop: 14, borderTop: '1px solid #ddd', paddingTop: 14 }}>
          <p style={{ fontSize: 17, fontWeight: 600, margin: '0 0 12px' }}>
            👷 ¿A quién le asignas este arreglo?
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="text"
              placeholder="Nombre del proveedor"
              value={nombreProveedor}
              onChange={(e) => setNombreProveedor(e.target.value)}
              style={estiloInput}
            />
            <input
              type="tel"
              placeholder="Teléfono (ej. 3157778899)"
              value={telefonoProveedor}
              onChange={(e) => setTelefonoProveedor(e.target.value)}
              style={estiloInput}
            />
            {error && <p style={{ color: '#c00', fontSize: 15, margin: 0 }}>{error}</p>}
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={asignar} style={estiloBotonPrimario}>
                ✅ Confirmar
              </button>
              <button onClick={() => { setAsignando(false); setError(''); }} style={estiloBotonSecundario}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

// ---------------------------------------------------------------------------
// Estilos base (pantallas-para-mayores: botones ≥48px, texto ≥18px)
// ---------------------------------------------------------------------------

const estiloBotonPrimario: React.CSSProperties = {
  background: '#1a56db',
  color: '#fff',
  border: 'none',
  borderRadius: 12,
  padding: '12px 22px',
  fontSize: 17,
  fontWeight: 600,
  cursor: 'pointer',
  minHeight: 48,
};

const estiloBotonSecundario: React.CSSProperties = {
  background: '#fff',
  color: '#333',
  border: '2px solid #ccc',
  borderRadius: 12,
  padding: '12px 22px',
  fontSize: 17,
  fontWeight: 600,
  cursor: 'pointer',
  minHeight: 48,
};

const estiloInput: React.CSSProperties = {
  fontSize: 18,
  padding: '12px 16px',
  borderRadius: 10,
  border: '2px solid #ccc',
  width: '100%',
  boxSizing: 'border-box',
  minHeight: 52,
};
