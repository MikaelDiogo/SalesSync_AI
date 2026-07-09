import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@mantine/core';
import { getTranscriptions } from '../../api';
import type { Transcription } from '../../types';

const CLIENTS = [
  { slug: 'cirion',       name: 'Cirion',       desc: 'Infraestrutura de TI',  accent: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' },
  { slug: 'ascenty',      name: 'Ascenty',      desc: 'Data Centers',           accent: 'linear-gradient(90deg, var(--secondary) 0%, var(--primary) 100%)' },
  { slug: 'truechangebr', name: 'TrueChangeBr', desc: 'Consultoria',            accent: 'linear-gradient(90deg, var(--primary) 30%, var(--secondary) 100%)' },
  { slug: 'yellowipe',    name: 'YellowIpe',    desc: 'Tecnologia',             accent: 'linear-gradient(90deg, var(--secondary) 30%, var(--primary) 100%)' },
];

const FEATURES = [
  { t: 'SharePoint → IA',   d: 'Gravações e transcrições .docx captadas do SharePoint são analisadas automaticamente pela Claude.' },
  { t: 'Bitrix24',           d: 'Insights principais gravados no Bitrix24 e cruzados com as reuniões agendadas no CRM.' },
  { t: 'Alertas',            d: 'Reuniões agendadas sem transcrição no dia geram notificações em tempo real.' },
];

function calcTotal(items: Transcription[]) {
  return items.length;
}

export default function ClientSelect() {
  const navigate = useNavigate();
  const [all, setAll] = useState<Transcription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTranscriptions()
      .then(setAll)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <main style={{ maxWidth: 1152, margin: '0 auto', padding: '64px 24px 96px' }}>

      {/* Hero */}
      <div style={{ marginBottom: 48, maxWidth: 640 }}>
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          borderRadius: 9999,
          border: '1px solid var(--border)',
          background: 'var(--card)',
          padding: '4px 12px',
          fontSize: 11,
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--secondary)',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--secondary)' }} />
          Selecione a empresa
        </span>

        <h1 style={{ marginTop: 16, fontSize: 40, fontWeight: 700, color: 'var(--primary)', lineHeight: 1.15 }}>
          Bem-vindo ao{' '}
          <span style={{ color: 'var(--secondary)' }}>Sales Sync AI</span>
        </h1>
        <p style={{ marginTop: 16, fontSize: 15, color: 'var(--muted-foreground)', lineHeight: 1.65 }}>
          Escolha uma das 4 empresas para acessar o painel de análise de reuniões, transcrições
          processadas pela IA e comparativo automático com o Bitrix24.
        </p>
      </div>

      {/* Company cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16, marginBottom: 64 }}>
        {CLIENTS.map((c) => {
          const items = all.filter((t) => t.client?.slug === c.slug || t.clientId === c.slug);
          const total = calcTotal(items);
          return (
            <button
              key={c.slug}
              onClick={() => navigate(`/${c.slug}/dashboard`)}
              className="card-elevated"
              style={{
                position: 'relative',
                overflow: 'hidden',
                padding: 20,
                transition: 'transform 0.15s, box-shadow 0.15s',
                cursor: 'pointer',
                border: 'none',
                textAlign: 'left',
                fontFamily: 'inherit',
                display: 'block',
                width: '100%',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = 'translateY(-4px)';
                el.style.boxShadow = '0 1px 2px oklch(0.2 0.05 265 / 0.06), 0 16px 32px -12px oklch(0.2 0.05 265 / 0.14)';
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = '';
                el.style.boxShadow = '';
              }}
            >
              {/* Top accent bar */}
              <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 4, background: c.accent }} />

              {/* Logo initials */}
              <div
                className="brand-gradient"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'var(--primary-foreground)',
                  marginTop: 4,
                }}
              >
                {c.name.slice(0, 2).toUpperCase()}
              </div>

              <h3 style={{ marginTop: 16, fontSize: 15, fontWeight: 600, color: 'var(--primary)', fontFamily: "'Sora', sans-serif" }}>
                {c.name}
              </h3>
              <p style={{ marginTop: 4, fontSize: 13, color: 'var(--muted-foreground)' }}>{c.desc}</p>

              {loading ? (
                <Skeleton height={10} width="50%" mt={12} mb={12} />
              ) : total > 0 ? (
                <p style={{ marginTop: 8, fontSize: 12, color: 'var(--muted-foreground)' }}>
                  <strong style={{ color: 'var(--foreground)' }}>{total}</strong> {total === 1 ? 'análise' : 'análises'}
                </p>
              ) : (
                <p style={{ marginTop: 8, fontSize: 12, color: 'var(--muted-foreground)' }}>Sem análises ainda</p>
              )}

              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                marginTop: 16,
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--secondary)',
                opacity: 0,
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
              >
                Acessar painel →
              </span>
            </button>
          );
        })}
      </div>

      {/* Features */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {FEATURES.map((f) => (
          <div key={f.t} className="card-elevated" style={{ padding: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)', fontFamily: "'Sora', sans-serif" }}>{f.t}</h4>
            <p style={{ marginTop: 8, fontSize: 13, color: 'var(--muted-foreground)', lineHeight: 1.6 }}>{f.d}</p>
          </div>
        ))}
      </section>

    </main>
  );
}
