import { Outlet, useNavigate, useLocation, useParams } from 'react-router-dom';
import { Image } from '@mantine/core';

const CLIENT_NAMES: Record<string, string> = {
  cirion: 'Cirion',
  ascenty: 'Ascenty',
  truechangebr: 'TrueChangeBr',
  yellowipe: 'YellowIpe',
};

const NAV = [
  { label: 'Dashboard',    path: 'dashboard'    },
  { label: 'Reuniões',     path: 'reunioes'     },
  { label: 'Notificações', path: 'notificacoes' },
  { label: 'Integrações',  path: 'integracoes'  },
];

const navBase: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: 6,
  fontSize: 14,
  fontWeight: 500,
  color: 'var(--muted-foreground)',
  textDecoration: 'none',
  transition: 'color 0.15s, background 0.15s',
  cursor: 'pointer',
  border: 'none',
  background: 'transparent',
  fontFamily: 'inherit',
};

const navActive: React.CSSProperties = {
  ...navBase,
  color: 'var(--secondary)',
  background: 'var(--accent)',
};

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ slug?: string }>();
  const slug = params.slug;
  const company = slug ? (CLIENT_NAMES[slug] ?? slug) : undefined;

  const isActive = (path: string) => location.pathname === `/${slug}/${path}`;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--background)' }}>

      {/* ── HEADER ── sticky, backdrop-blur, border-bottom */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          borderBottom: '1px solid var(--border)',
          background: 'oklch(0.985 0.005 90 / 0.85)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '0 24px',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          {/* Logo */}
          <button
            onClick={() => navigate('/')}
            style={{ display: 'flex', alignItems: 'center', gap: 12, border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, flexShrink: 0 }}
          >
            <Image src="/logo.jpg" h={32} w="auto" fit="contain" />
            <span style={{ display: 'none', fontSize: 14, fontWeight: 600, letterSpacing: '0.04em', color: 'var(--primary)', fontFamily: 'inherit' }}
              className="sm-show">
              Sales Sync <span style={{ color: 'var(--secondary)' }}>AI</span>
            </span>
            <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.04em', color: 'var(--primary)' }}>
              Sales Sync <span style={{ color: 'var(--secondary)' }}>AI</span>
            </span>
          </button>

          {/* Nav */}
          {slug ? (
            <nav style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
              {NAV.map((link) => (
                <button
                  key={link.path}
                  onClick={() => navigate(`/${slug}/${link.path}`)}
                  style={isActive(link.path) ? navActive : navBase}
                  onMouseEnter={(e) => {
                    if (!isActive(link.path)) {
                      (e.currentTarget as HTMLElement).style.color = 'var(--foreground)';
                      (e.currentTarget as HTMLElement).style.background = 'var(--muted)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive(link.path)) {
                      (e.currentTarget as HTMLElement).style.color = 'var(--muted-foreground)';
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                    }
                  }}
                >
                  {link.label}
                </button>
              ))}
            </nav>
          ) : (
            <nav style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
              <button
                onClick={() => navigate('/')}
                style={location.pathname === '/' ? navActive : navBase}
              >
                Empresas
              </button>
            </nav>
          )}

          {/* Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            {company && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                borderRadius: 9999,
                border: '1px solid var(--border)',
                background: 'var(--card)',
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--foreground)',
              }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--secondary)', flexShrink: 0 }} />
                {company}
              </div>
            )}
            <button
              onClick={() => navigate('/')}
              style={{
                borderRadius: 6,
                border: '1px solid var(--border)',
                background: 'var(--card)',
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--muted-foreground)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'color 0.15s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = 'var(--foreground)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = 'var(--muted-foreground)'; }}
            >
              Trocar
            </button>
          </div>
        </div>
      </header>

      {/* ── CONTENT ── */}
      <Outlet />
    </div>
  );
}
