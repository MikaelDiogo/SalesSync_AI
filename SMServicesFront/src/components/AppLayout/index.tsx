import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Group,
  Image,
  Text,
  HoverCard,
  UnstyledButton,
  Stack,
  Divider,
  ThemeIcon,
} from '@mantine/core';
import {
  IconLayoutDashboard,
  IconUsers,
  IconRobot,
  IconUpload,
  IconChevronRight,
  IconBuildingSkyscraper,
} from '@tabler/icons-react';

const NAVY = '#1B2B5F';
const NAVY_LIGHT = 'rgba(27,43,95,0.08)';

const CLIENTS = [
  { label: 'Cirion',       slug: 'cirion',       color: '#1B2B5F' },
  { label: 'Ascenty',      slug: 'ascenty',      color: '#2563EB' },
  { label: 'TrueChangeBr', slug: 'truechangebr', color: '#7C3AED' },
  { label: 'YellowIpe',    slug: 'yellowipe',    color: '#D97706' },
];

interface NavItemProps {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick?: () => void;
}

function NavItem({ label, icon, active, onClick }: NavItemProps) {
  return (
    <UnstyledButton
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        padding: '5px 14px',
        borderRadius: 8,
        color: active ? 'white' : 'rgba(255,255,255,0.65)',
        background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
        transition: 'background 0.15s, color 0.15s',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        if (!active)
          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.08)';
      }}
      onMouseLeave={(e) => {
        if (!active)
          (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
      }}
    >
      {icon}
      <Text size="xs" fw={active ? 600 : 400}>
        {label}
      </Text>
    </UnstyledButton>
  );
}

interface HoverPopupProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  icon: React.ReactNode;
}

function HoverPopup({ title, description, children, icon }: HoverPopupProps) {
  return (
    <Stack gap={0} p={0}>
      <Group gap={8} px="sm" pt="sm" pb={children ? 'xs' : 'sm'}>
        <ThemeIcon size={28} radius="md" color="navy" variant="light">
          {icon}
        </ThemeIcon>
        <div>
          <Text size="sm" fw={700} c={NAVY}>
            {title}
          </Text>
          {description && (
            <Text size="xs" c="dimmed">
              {description}
            </Text>
          )}
        </div>
      </Group>
      {children && (
        <>
          <Divider />
          <Stack gap={0} py={4}>
            {children}
          </Stack>
        </>
      )}
    </Stack>
  );
}

function ClientPopupItem({
  label,
  color,
  onClick,
}: {
  label: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <UnstyledButton
      onClick={onClick}
      px="sm"
      py={6}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        borderRadius: 6,
        transition: 'background 0.1s',
      }}
      onMouseEnter={(e) =>
        ((e.currentTarget as HTMLButtonElement).style.background = NAVY_LIGHT)
      }
      onMouseLeave={(e) =>
        ((e.currentTarget as HTMLButtonElement).style.background = 'transparent')
      }
    >
      <Box
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: color,
          flexShrink: 0,
        }}
      />
      <Text size="sm" fw={500} c="#1A2340">
        {label}
      </Text>
      <IconChevronRight size={12} color="#9CA3AF" style={{ marginLeft: 'auto' }} />
    </UnstyledButton>
  );
}

export default function AppLayout() {
  const navigate  = useNavigate();
  const location  = useLocation();

  const isActive       = (path: string) => location.pathname === path;
  const isClientActive = ()             => location.pathname.startsWith('/cliente');

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>

      {/* ── Header ──────────────────────────────────────────────── */}
      <Box
        style={{
          background: 'white',
          boxShadow: '0 2px 16px rgba(27,43,95,0.10)',
          flexShrink: 0,
          zIndex: 100,
        }}
      >
        {/* Top thin navy bar with copyright */}
        <Box
          style={{
            height: 22,
            background: NAVY,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 24,
          }}
        >
          <Text size="xs" style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: '0.03em' }}>
            © SM Services 2026
          </Text>
        </Box>

        {/* Logo strip */}
        <Box px="xl" py={6} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Box
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              border: `1px solid rgba(27,43,95,0.12)`,
              borderRadius: 8,
              padding: '3px 10px',
            }}
          >
            <Image src="/logo.jpg" h={24} w="auto" fit="contain" />
          </Box>
          <Text size="sm" fw={700} c={NAVY} style={{ letterSpacing: '0.04em' }}>
            Sales Sync AI
          </Text>
        </Box>

        {/* Second thin navy bar */}
        <Box style={{ height: 3, background: NAVY }} />

        {/* Nav items bar */}
        <Box
          style={{
            background: NAVY,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '4px 16px',
            gap: 8,
          }}
        >
          {/* Dashboard */}
          <HoverCard width={220} shadow="xl" withArrow position="bottom" openDelay={50} closeDelay={120} radius="md">
            <HoverCard.Target>
              <span>
                <NavItem
                  label="Dashboard"
                  icon={<IconLayoutDashboard size={16} />}
                  active={isActive('/')}
                  onClick={() => navigate('/')}
                />
              </span>
            </HoverCard.Target>
            <HoverCard.Dropdown p={0}>
              <HoverPopup title="Dashboard" description="Visão geral e últimas análises" icon={<IconLayoutDashboard size={15} />} />
            </HoverCard.Dropdown>
          </HoverCard>

          {/* Clientes */}
          <HoverCard width={200} shadow="xl" withArrow position="bottom" openDelay={50} closeDelay={200} radius="md">
            <HoverCard.Target>
              <span>
                <NavItem label="Clientes" icon={<IconUsers size={16} />} active={isClientActive()} />
              </span>
            </HoverCard.Target>
            <HoverCard.Dropdown p={0}>
              <HoverPopup title="Clientes" description="Selecione um cliente" icon={<IconBuildingSkyscraper size={15} />}>
                {CLIENTS.map((c) => (
                  <ClientPopupItem
                    key={c.slug}
                    label={c.label}
                    color={c.color}
                    onClick={() => navigate(`/cliente/${c.slug}`)}
                  />
                ))}
              </HoverPopup>
            </HoverCard.Dropdown>
          </HoverCard>

          {/* Enviar Bot */}
          <HoverCard width={230} shadow="xl" withArrow position="bottom" openDelay={50} closeDelay={120} radius="md">
            <HoverCard.Target>
              <span>
                <NavItem
                  label="Enviar Bot"
                  icon={<IconRobot size={16} />}
                  active={isActive('/bot/novo')}
                  onClick={() => navigate('/bot/novo')}
                />
              </span>
            </HoverCard.Target>
            <HoverCard.Dropdown p={0}>
              <HoverPopup title="Enviar Bot" description="Bot entra e grava a reunião automaticamente" icon={<IconRobot size={15} />} />
            </HoverCard.Dropdown>
          </HoverCard>

          {/* Upload Manual */}
          <HoverCard width={230} shadow="xl" withArrow position="bottom" openDelay={50} closeDelay={120} radius="md">
            <HoverCard.Target>
              <span>
                <NavItem
                  label="Upload Manual"
                  icon={<IconUpload size={16} />}
                  active={isActive('/upload')}
                  onClick={() => navigate('/upload')}
                />
              </span>
            </HoverCard.Target>
            <HoverCard.Dropdown p={0}>
              <HoverPopup title="Upload Manual" description="Envie uma transcrição em .txt ou .docx" icon={<IconUpload size={15} />} />
            </HoverCard.Dropdown>
          </HoverCard>
        </Box>
      </Box>

      {/* ── Main scrollable content ──────────────────────────────── */}
      <Box
        style={{
          flex: 1,
          overflowY: 'auto',
          background: '#fff',
        }}
      >
        <Box p="xl" maw={1200} mx="auto">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
