import { useParams } from 'react-router-dom';

const CLIENT_NAMES: Record<string, string> = {
  cirion: 'Cirion',
  ascenty: 'Ascenty',
  truechangebr: 'TrueChangeBr',
  yellowipe: 'YellowIpe',
};

export default function Integrations() {
  const { slug = '' } = useParams<{ slug: string }>();
  const clientName = CLIENT_NAMES[slug] ?? slug;

  const items = [
    {
      name: 'Microsoft SharePoint',
      desc: `Pasta ${clientName} — arquivos de gravação e .docx dos SDRs`,
      status: 'conectado',
      meta: 'Última sincronização: há 12 min',
    },
    {
      name: 'Claude AI (Anthropic)',
      desc: 'Análise automática do prompt de qualificação configurado no backend',
      status: 'ativo',
      meta: 'Modelo: claude-sonnet-4-6 · prompt v3',
    },
    {
      name: 'Bitrix24',
      desc: 'Insights gravados no CRM e reuniões agendadas comparadas',
      status: 'conectado',
      meta: 'Pipeline: Vendas · Estágio: Qualificação',
    },
  ];

  return (
    <main style={{ maxWidth: 896, margin: '0 auto', padding: '40px 24px' }}>

      <p style={{ fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--secondary)', marginBottom: 4 }}>
        {clientName}
      </p>
      <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
        Integrações
      </h1>
      <p style={{ fontSize: 13, color: 'var(--muted-foreground)', marginBottom: 32 }}>
        Fluxo: SharePoint → Transcrição .docx → Claude → Bitrix24 → Dashboard.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((it) => (
          <div
            key={it.name}
            className="card-elevated"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 20, gap: 16 }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>{it.name}</h3>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  borderRadius: 9999,
                  background: 'oklch(0.62 0.14 155 / 0.15)',
                  padding: '2px 8px',
                  fontSize: 10,
                  fontWeight: 500,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--success)',
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)' }} />
                  {it.status}
                </span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--muted-foreground)', marginBottom: 2 }}>{it.desc}</p>
              <p style={{ fontSize: 12, color: 'var(--muted-foreground)', opacity: 0.7 }}>{it.meta}</p>
            </div>
            <button
              style={{
                flexShrink: 0,
                borderRadius: 6,
                border: '1px solid var(--border)',
                background: 'var(--card)',
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--foreground)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--muted)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--card)'; }}
            >
              Configurar
            </button>
          </div>
        ))}
      </div>

    </main>
  );
}
