import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ActionIcon,
  Indicator,
  Popover,
  Stack,
  Text,
  Group,
  Box,
  ScrollArea,
  Button,
  Divider,
} from '@mantine/core';
import { IconBell, IconAlertTriangle, IconCircleCheck, IconFileUpload, IconX } from '@tabler/icons-react';
import type { Notification } from '../../types';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../../api';

const NAVY = '#1B2B5F';

const TYPE_CONFIG = {
  SLA_BREACH: { icon: <IconAlertTriangle size={14} />, color: '#DC2626', bg: '#FEF2F2' },
  TRANSCRIPTION_RECEIVED: { icon: <IconFileUpload size={14} />, color: '#2563EB', bg: '#EFF6FF' },
  ANALYSIS_COMPLETED: { icon: <IconCircleCheck size={14} />, color: '#059669', bg: '#F0FDF4' },
  ANALYSIS_ERROR: { icon: <IconX size={14} />, color: '#DC2626', bg: '#FEF2F2' },
};

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `há ${diffMin}min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `há ${diffH}h`;
  return d.toLocaleDateString('pt-BR');
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [opened, setOpened] = useState(false);
  const navigate = useNavigate();

  const unread = notifications.filter((n) => !n.isRead).length;

  const load = () => {
    getNotifications().then(setNotifications).catch(() => {});
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleMarkOne = async (id: string) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      width={340}
      position="bottom-end"
      shadow="xl"
      radius="md"
      withArrow
    >
      <Popover.Target>
        <Indicator
          disabled={unread === 0}
          label={unread > 9 ? '9+' : unread}
          size={16}
          color="red"
          offset={4}
        >
          <ActionIcon
            variant="subtle"
            color="white"
            size="md"
            onClick={() => setOpened((o) => !o)}
            style={{ color: 'rgba(255,255,255,0.8)' }}
          >
            <IconBell size={18} />
          </ActionIcon>
        </Indicator>
      </Popover.Target>

      <Popover.Dropdown p={0}>
        <Box p="sm" style={{ borderBottom: '1px solid #E2E8F0' }}>
          <Group justify="space-between">
            <Text size="sm" fw={700} c={NAVY}>
              Notificações {unread > 0 && <Text span c="red" size="xs">({unread} não lidas)</Text>}
            </Text>
            <Group gap={6}>
              {unread > 0 && (
                <Button size="compact-xs" variant="subtle" color="gray" onClick={handleMarkAll}>
                  Marcar todas como lidas
                </Button>
              )}
              <Button
                size="compact-xs"
                variant="subtle"
                color="navy"
                onClick={() => { setOpened(false); navigate('/notificacoes'); }}
              >
                Ver todas
              </Button>
            </Group>
          </Group>
        </Box>

        <ScrollArea h={320}>
          {notifications.length === 0 ? (
            <Box p="xl" ta="center">
              <IconBell size={28} color="#CBD5E1" />
              <Text size="sm" c="dimmed" mt="xs">Nenhuma notificação</Text>
            </Box>
          ) : (
            <Stack gap={0}>
              {notifications.slice(0, 10).map((n, i) => {
                const cfg = TYPE_CONFIG[n.type];
                return (
                  <Box key={n.id}>
                    <Box
                      p="sm"
                      style={{
                        background: n.isRead ? 'white' : cfg.bg,
                        cursor: 'pointer',
                        transition: 'background 0.1s',
                      }}
                      onClick={() => handleMarkOne(n.id)}
                    >
                      <Group align="flex-start" gap={8} wrap="nowrap">
                        <Box
                          style={{
                            color: cfg.color,
                            flexShrink: 0,
                            marginTop: 2,
                          }}
                        >
                          {cfg.icon}
                        </Box>
                        <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                          <Group justify="space-between" wrap="nowrap">
                            <Text size="xs" fw={n.isRead ? 500 : 700} c={NAVY} truncate>
                              {n.title}
                            </Text>
                            <Text size="xs" c="dimmed" style={{ flexShrink: 0 }}>
                              {formatTime(n.createdAt)}
                            </Text>
                          </Group>
                          <Text size="xs" c="dimmed" lineClamp={2}>
                            {n.message}
                          </Text>
                        </Stack>
                      </Group>
                    </Box>
                    {i < notifications.slice(0, 10).length - 1 && <Divider />}
                  </Box>
                );
              })}
            </Stack>
          )}
        </ScrollArea>
      </Popover.Dropdown>
    </Popover>
  );
}
