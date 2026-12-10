interface MensajeRevisar {
  telefono: string;
  texto: string;
  conjuntoId: string;
}

interface Props {
  mensajes: MensajeRevisar[];
}

export function BandejaRevisar({ mensajes }: Props) {
  if (mensajes.length === 0) return null;

  return (
    <section style={{ marginTop: 24 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: '#555', marginBottom: 12 }}>
        📋 Bandeja Revisar ({mensajes.length})
      </h2>
      {mensajes.map((m, i) => (
        <div key={i} style={{
          background: '#f7f7f7',
          border: '2px solid #ccc',
          borderRadius: 12,
          padding: '14px 18px',
          marginBottom: 10,
        }}>
          <p style={{ fontSize: 18, margin: '0 0 6px', color: '#333' }}>"{m.texto}"</p>
          <p style={{ fontSize: 15, margin: 0, color: '#666' }}>
            Número: {m.telefono} · Conjunto: {m.conjuntoId}
          </p>
        </div>
      ))}
    </section>
  );
}
