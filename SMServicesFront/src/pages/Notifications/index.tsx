import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { notifications as toast } from '@mantine/notifications';

const CLIENT_NAMES: Record<string, string> = {
  cirion: 'Cirion',
  ascenty: 'Ascenty',
  truechangebr: 'TrueChangeBr',
  yellowipe: 'YellowIpe',
};

type AlertType = 'missed' | 'missing_transcript';

interface Alert {
  id: string;
  type: AlertType;
  sdr: string;
  client: string;
  date: string;
  resolved: boolean;
}

const MOCK_ALERTS: Alert[] = [
  { id: '1', type: 'missed',             sdr: 'Rafael Souza',  client: 'Vertex Log',   date: '05/07/2026', resolved: false },
  { id: '2', type: 'missing_transcript', sdr: 'Pedro Vieira',  client: 'PrismaTech',   date: '01/07/2026', resolved: false },
  { id: '3', type: 'missed',             sdr: 'Rafael Souza',  client: 'Grupo Aster',  date: '30/06/2026', resolved: false },
  { id: '4', type: 'missing_transcript', sdr: 'Larissa Nunes', client: 'Vertex Log',   date: '27/06/2026', resolved: false },
  { id: '5', type: 'missed',             sdr: 'Rafael Souza',  client: 'TechNova',     date: '25/06/2026', resolved: false },
];

const TITLE: Record<AlertType, string> = {
  missed:             'Reunião não realizada',
  missing_transcript: 'Transcrição faltando no SharePoint',
};

function alertMessage(a: Alert) {
  if (a.type === 'missed') {
    return (
      <>
        Reunião de <strong style={{ color: 'var(--foreground)' }}>{a.sdr}</strong> com{' '}
        <strong style={{ color: 'var(--foreground)' }}>{a.client}</strong> estava agendada no Bitrix24 e não foi realizada.
      </>
    );
  }
  return (
    <>
      Reunião de <strong style={{ color: 'var(--foreground)' }}>{a.sdr}</strong> com{' '}
      <strong style={{ color: 'var(--foreground)' }}>{a.client}</strong> aconteceu, mas não recebemos o .docx no SharePoint para análise pela IA.
    </>
  );
}

export default function Notifications() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS);

  const clientName = CLIENT_NAMES[slug] ?? slug;
  const active = alerts.filter((a) => !a.resolved);

  const resolve = (id: string) => {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, resolved: true } : a));
    toast.show({ color: 'green', message: 'Alerta marcado como resolvido.' });
  };

  const notifySDR = (a: Alert) => {
    toast.show({ color: 'blue', title: 'SDR notificado', message: `E-mail enviado para ${a.sdr} sobre a reunião com ${a.client}.` });
  };

  const notifyTeams = (a: Alert) => {
    toast.show({ color: 'indigo', title: 'Teams notificado', message: `Mensagem enviada no canal do Teams sobre ${a.client}.` });
  };

  return (
    <main style={{ maxWidth: 896, margin: '0 auto', padding: '40px 24px' }}>

      <p style={{ fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--secondary)', marginBottom: 4 }}>
        {clientName}
      </p>
      <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
        Painel de notificações
      </h1>
      <p style={{ fontSize: 13, color: 'var(--muted-foreground)', marginBottom: 32 }}>
        {active.length > 0
          ? `${active.length} alertas ativos — reuniões agendadas no Bitrix24 sem transcrição correspondente.`
          : 'Tudo em ordem. Nenhuma pendência detectada.'}
      </p>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {alerts.length === 0 && (
          <li className="card-elevated" style={{ padding: 24, fontSize: 13, color: 'var(--muted-foreground)' }}>
            Tudo em ordem. Nenhuma pendência detectada.
          </li>
        )}

        {alerts.map((a) => {
          const missed = a.type === 'missed';
          const borderColor = missed ? 'var(--destructive)' : 'var(--secondary)';
          const iconBg     = missed ? 'oklch(0.55 0.22 27 / 0.15)' : 'var(--accent)';
          const iconColor  = missed ? 'var(--destructive)' : 'var(--secondary)';

          return (
            <li
              key={a.id}
              className="card-elevated"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 16,
                padding: 20,
                borderLeft: `4px solid ${borderColor}`,
                borderRadius: '0 0.75rem 0.75rem 0',
                opacity: a.resolved ? 0.5 : 1,
                transition: 'opacity 0.2s',
              }}
            >
              {/* Icon */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 40, height: 40, borderRadius: '50%',
                background: iconBg, color: iconColor,
                fontSize: 18, fontWeight: 700, flexShrink: 0,
              }}>
                !
              </div>

              {/* Content */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>
                    {TITLE[a.type]}
                  </h3>
                  <span style={{
                    borderRadius: 9999, background: 'var(--muted)',
                    padding: '2px 8px', fontSize: 10, fontWeight: 500,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                    color: 'var(--muted-foreground)',
                  }}>
                    {a.date}
                  </span>
                  {a.resolved && (
                    <span style={{
                      borderRadius: 9999, background: 'oklch(0.62 0.14 155 / 0.15)',
                      padding: '2px 8px', fontSize: 10, fontWeight: 500,
                      color: 'var(--success)',
                    }}>
                      resolvido
                    </span>
                  )}
                </div>

                <p style={{ fontSize: 13, color: 'var(--muted-foreground)', lineHeight: 1.65, marginBottom: 12 }}>
                  {alertMessage(a)}
                </p>

                {!a.resolved && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {/* Notificar SDR */}
                    <button
                      onClick={() => notifySDR(a)}
                      style={{
                        borderRadius: 6, border: '1px solid var(--border)',
                        background: 'var(--card)', padding: '5px 12px',
                        fontSize: 12, fontWeight: 500, color: 'var(--foreground)',
                        cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s',
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--muted)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--card)'; }}
                    >
                      Notificar SDR
                    </button>

                    {/* Notificar no Teams */}
                    <button
                      onClick={() => notifyTeams(a)}
                      style={{
                        borderRadius: 6, border: '1px solid #6264A7',
                        background: '#6264A714', padding: '5px 12px',
                        fontSize: 12, fontWeight: 500, color: '#6264A7',
                        cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s',
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#6264A722'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '#6264A714'; }}
                    >
                      Notificar no Teams
                    </button>

                    {/* Marcar resolvido */}
                    <button
                      onClick={() => resolve(a.id)}
                      style={{
                        borderRadius: 6, border: 'none',
                        background: 'var(--secondary)', padding: '5px 12px',
                        fontSize: 12, fontWeight: 500, color: 'var(--secondary-foreground)',
                        cursor: 'pointer', fontFamily: 'inherit', transition: 'opacity 0.15s',
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = '0.85'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
                    >
                      Marcar resolvido
                    </button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

    </main>
  );
}
