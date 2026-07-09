import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

function StatusBadge({ status }: { status: 'realizada' | 'pendente' | 'faltou' }) {
  const map = {
    realizada: { bg: 'oklch(0.62 0.14 155 / 0.15)', color: 'var(--success)' },
    pendente:  { bg: 'oklch(0.75 0.15 75 / 0.20)',  color: 'var(--secondary)' },
    faltou:    { bg: 'oklch(0.55 0.22 27 / 0.15)',  color: 'var(--destructive)' },
  };
  const label = { realizada: 'Realizada', pendente: 'Pendente', faltou: 'Faltou' }[status];
  const s = map[status];
  return (
    <span style={{ display: 'inline-flex', borderRadius: 9999, padding: '2px 10px', fontSize: 12, fontWeight: 500, background: s.bg, color: s.color }}>
      {label}
    </span>
  );
}

export default function ClientMeetings() {
  const { slug = '' } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<Transcription[]>([]);
  const [loading, setLoading] = useState(true);

  const clientName = CLIENT_NAMES[slug] ?? slug;

  const load = () => {
    setLoading(true);
    getTranscriptions(slug)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [slug]);

  useEffect(() => {
    if (!data.some((t) => t.status === 'PENDING')) return;
    const iv = setInterval(load, 10000);
    return () => clearInterval(iv);
  }, [data]);

  const sorted = [...data].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <main style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px' }}>

      <p style={{ fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--secondary)', marginBottom: 4 }}>
        {clientName}
      </p>
      <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
        Reuniões processadas
      </h1>
      <p style={{ fontSize: 13, color: 'var(--muted-foreground)', marginBottom: 32 }}>
        Gravações capturadas do SharePoint, transcritas e analisadas automaticamente.
      </p>

      <div className="card-elevated" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', fontSize: 13 }}>
            <thead style={{ background: 'oklch(0.96 0.008 250 / 0.6)' }}>
              <tr>
                {['Data', 'SDR', 'Lead', 'Status', 'Transcrição', 'Bitrix24', 'Nota'].map((h) => (
                  <th key={h} style={{ padding: '10px 24px', textAlign: 'left', fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted-foreground)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} style={{ borderTop: '1px solid var(--border)' }}>
                    <td colSpan={7} style={{ padding: '12px 24px' }}><Skeleton height={16} /></td>
                  </tr>
                ))
                : sorted.length === 0
                ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--muted-foreground)' }}>
                      Nenhuma reunião encontrada para {clientName}
                    </td>
                  </tr>
                )
                : sorted.map((t) => {
                  const st: 'realizada' | 'pendente' | 'faltou' =
                    t.status === 'COMPLETED' ? 'realizada' : t.status === 'ERROR' ? 'faltou' : 'pendente';
                  return (
                    <tr
                      key={t.id}
                      style={{ borderTop: '1px solid var(--border)', cursor: t.status === 'COMPLETED' ? 'pointer' : 'default' }}
                      onClick={() => t.status === 'COMPLETED' && navigate(`/analise/${t.id}`)}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'oklch(0.96 0.008 250 / 0.3)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = ''; }}
                    >
                      <td style={{ padding: '12px 24px', color: 'var(--muted-foreground)' }}>{fmt(t.createdAt)}</td>
                      <td style={{ padding: '12px 24px', fontWeight: 500, color: 'var(--primary)' }}>{t.sdrName ?? '—'}</td>
                      <td style={{ padding: '12px 24px', color: 'var(--foreground)' }}>#{t.leadId}</td>
                      <td style={{ padding: '12px 24px' }}><StatusBadge status={st} /></td>
                      <td style={{ padding: '12px 24px', fontSize: 12 }}>
                        {t.status === 'COMPLETED'
                          ? <span style={{ fontWeight: 500, color: 'var(--success)' }}>Analisada pela IA</span>
                          : <span style={{ color: 'var(--muted-foreground)' }}>Não recebida</span>
                        }
                      </td>
                      <td style={{ padding: '12px 24px', fontSize: 12, color: 'var(--muted-foreground)' }}>
                        {t.status === 'COMPLETED' ? 'Sincronizado' : '—'}
                      </td>
                      <td style={{ padding: '12px 24px', fontWeight: 700, color: t.score != null ? 'var(--primary)' : 'var(--muted-foreground)' }}>
                        {t.score != null ? t.score.toFixed(1) : '—'}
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
