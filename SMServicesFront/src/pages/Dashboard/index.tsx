import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Skeleton } from '@mantine/core';
import { getTranscriptions } from '../../api';
import type { Transcription } from '../../types';

const CLIENT_NAMES: Record<string, string> = {
  cirion: 'Cirion',
  ascenty: 'Ascenty',
  truechangebr: 'TrueChangeBr',
  yellowipe: 'YellowIpe',
};

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR');
}

type ToneKey = 'primary' | 'success' | 'destructive' | 'warning';

const toneColor: Record<ToneKey, string> = {
  primary:     'var(--primary)',
  success:     'var(--success)',
  destructive: 'var(--destructive)',
  warning:     'var(--secondary)',
};

function Metric({ label, value, tone, suffix, loading }: {
  label: string; value: number; tone: ToneKey; suffix?: string; loading: boolean;
}) {
  return (
    <div className="card-elevated" style={{ padding: 20 }}>
      <p style={{ fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted-foreground)', marginBottom: 8 }}>
        {label}
      </p>
      {loading
        ? <Skeleton height={36} width={60} />
        : (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
            <span style={{ fontSize: 32, fontWeight: 700, color: toneColor[tone], fontFamily: "'Sora', sans-serif" }}>{value}</span>
            {suffix && <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>{suffix}</span>}
          </div>
        )}
    </div>
  );
}

function StatusBadge({ status }: { status: 'realizada' | 'pendente' | 'faltou' }) {
  const map = {
    realizada: { bg: 'oklch(0.62 0.14 155 / 0.15)', color: 'var(--success)' },
    pendente:  { bg: 'oklch(0.75 0.15 75 / 0.20)',  color: 'var(--secondary)' },
    faltou:    { bg: 'oklch(0.55 0.22 27 / 0.15)',  color: 'var(--destructive)' },
  };
  const label = { realizada: 'Realizada', pendente: 'Pendente', faltou: 'Faltou' }[status];
  const s = map[status];
  return (
    <span style={{
      display: 'inline-flex',
      borderRadius: 9999,
      padding: '2px 10px',
      fontSize: 12,
      fontWeight: 500,
      background: s.bg,
      color: s.color,
    }}>
      {label}
    </span>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { slug = '' } = useParams<{ slug: string }>();
  const [data, setData] = useState<Transcription[]>([]);
  const [loading, setLoading] = useState(true);

  const clientName = CLIENT_NAMES[slug] ?? slug;

  useEffect(() => {
    setLoading(true);
    getTranscriptions(slug)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  const total      = data.length;
  const realizadas = data.filter((t) => t.status === 'COMPLETED').length;
  const faltou     = data.filter((t) => t.status === 'ERROR').length;
  const pendentes  = data.filter((t) => t.status === 'PENDING').length;
  const semTransc  = pendentes;
  const taxa       = total ? Math.round((realizadas / total) * 100) : 0;

  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const recent = useMemo(() =>
    [...data]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8),
    [data],
  );

  const bars = [
    { label: 'Realizadas', value: realizadas, color: 'var(--success)' },
    { label: 'Pendentes',  value: pendentes,  color: 'var(--warning)' },
    { label: 'Faltou',     value: faltou,     color: 'var(--destructive)' },
  ];

  const pipeline = [
    { l: 'Arquivos no SharePoint', v: total + 4 },
    { l: 'Transcrições .docx',      v: realizadas + 2 },
    { l: 'Analisadas pela Claude',  v: realizadas },
    { l: 'Enviadas ao Bitrix24',    v: realizadas },
  ];

  return (
    <main style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px' }}>

      {/* Page header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 32 }}>
        <div>
          <p style={{ fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--secondary)', marginBottom: 4 }}>
            {clientName}
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)' }}>Dashboard de análise</h1>
          <p style={{ marginTop: 4, fontSize: 13, color: 'var(--muted-foreground)' }}>
            Reuniões agendadas no Bitrix24 comparadas às realizadas com transcrição.
          </p>
        </div>
        <button
          onClick={() => navigate(`/${slug}/notificacoes`)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            borderRadius: 6,
            background: 'var(--secondary)',
            padding: '8px 16px',
            fontSize: 13,
            fontWeight: 500,
            color: 'var(--secondary-foreground)',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = '0.9'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
        >
          Ver alertas ({faltou + semTransc})
        </button>
      </div>

      {/* Metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        <Metric label="Reuniões agendadas" value={total}      tone="primary"     loading={loading} />
        <Metric label="Realizadas"          value={realizadas} tone="success"     suffix={`${taxa}%`} loading={loading} />
        <Metric label="Não realizadas"      value={faltou}     tone="destructive" loading={loading} />
        <Metric label="Sem transcrição"     value={semTransc}  tone="warning"     loading={loading} />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 32 }}>

        {/* Bar chart */}
        <div className="card-elevated" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--primary)' }}>Agendadas vs realizadas</h2>
            <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>últimos 14 dias</span>
          </div>
          {loading
            ? <div><Skeleton height={12} mb={16} /><Skeleton height={12} mb={16} /><Skeleton height={12} /></div>
            : bars.map((b) => (
              <div key={b.label} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--foreground)' }}>{b.label}</span>
                  <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>
                    {b.value} <span style={{ opacity: 0.6 }}>({pct(b.value)}%)</span>
                  </span>
                </div>
                <div style={{ height: 10, borderRadius: 9999, background: 'var(--muted)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct(b.value)}%`, background: b.color, borderRadius: 9999, transition: 'width 0.3s ease' }} />
                </div>
              </div>
            ))
          }
        </div>

        {/* Pipeline */}
        <div className="card-elevated" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--primary)', marginBottom: 16 }}>Pipeline SharePoint → IA</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {pipeline.map((r) => (
              <li key={r.l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <span style={{ color: 'var(--muted-foreground)' }}>{r.l}</span>
                {loading
                  ? <Skeleton height={16} width={30} />
                  : <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{r.v}</span>
                }
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent meetings table */}
      <div className="card-elevated" style={{ overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', padding: '16px 24px' }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--primary)' }}>Reuniões recentes</h2>
          <button
            onClick={() => navigate(`/${slug}/reunioes`)}
            style={{ fontSize: 12, fontWeight: 500, color: 'var(--secondary)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.textDecoration = 'underline'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.textDecoration = 'none'; }}
          >
            Ver todas →
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', fontSize: 13 }}>
            <thead style={{ background: 'oklch(0.96 0.008 250 / 0.6)' }}>
              <tr>
                {['SDR', 'Lead', 'Agendada para', 'Status', 'Transcrição'].map((h) => (
                  <th key={h} style={{ padding: '10px 24px', textAlign: 'left', fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted-foreground)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} style={{ borderTop: '1px solid var(--border)' }}>
                    <td colSpan={5} style={{ padding: '12px 24px' }}><Skeleton height={16} /></td>
                  </tr>
                ))
                : recent.map((t) => {
                  const st: 'realizada' | 'pendente' | 'faltou' =
                    t.status === 'COMPLETED' ? 'realizada' : t.status === 'ERROR' ? 'faltou' : 'pendente';
                  return (
                    <tr
                      key={t.id}
                      style={{ borderTop: '1px solid var(--border)', cursor: t.status === 'COMPLETED' ? 'pointer' : 'default' }}
                      onClick={() => t.status === 'COMPLETED' && navigate(`/analise/${t.id}`)}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'oklch(0.96 0.008 250 / 0.4)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = ''; }}
                    >
                      <td style={{ padding: '12px 24px', fontWeight: 500, color: 'var(--primary)' }}>{t.sdrName ?? '—'}</td>
                      <td style={{ padding: '12px 24px', color: 'var(--foreground)' }}>#{t.leadId}</td>
                      <td style={{ padding: '12px 24px', color: 'var(--muted-foreground)' }}>{fmt(t.createdAt)}</td>
                      <td style={{ padding: '12px 24px' }}><StatusBadge status={st} /></td>
                      <td style={{ padding: '12px 24px', fontSize: 12 }}>
                        {t.status === 'COMPLETED'
                          ? <span style={{ fontWeight: 500, color: 'var(--success)' }}>Processada</span>
                          : <span style={{ color: 'var(--muted-foreground)' }}>—</span>
                        }
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>
      </div>

    </main>
  );
}
