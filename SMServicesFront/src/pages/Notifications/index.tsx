import { useEffect, useState } from 'react';
import {
  Title,
  Text,
  Stack,
  Card,
  Group,
  Box,
  Badge,
  Button,
  ActionIcon,
  Tooltip,
  Skeleton,
  Divider,
} from '@mantine/core';
import {
  IconBell,
  IconAlertTriangle,
  IconCircleCheck,
  IconFileUpload,
  IconX,
  IconCheck,
  IconChecks,
  IconRefresh,
} from '@tabler/icons-react';
import type { Notification, NotificationType } from '../../types';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../../api';

const NAVY = '#1B2B5F';

const TYPE_CONFIG: Record<NotificationType, { icon: React.ReactNode; color: string; bg: string; label: string }> = {
  SLA_BREACH: { icon: <IconAlertTriangle size={16} />, color: '#DC2626', bg: '#FEF2F2', label: 'SLA Estourado' },
  TRANSCRIPTION_RECEIVED: { icon: <IconFileUpload size={16} />, color: '#2563EB', bg: '#EFF6FF', label: 'Transcrição Recebida' },
  ANALYSIS_COMPLETED: { icon: <IconCircleCheck size={16} />, color: '#059669', bg: '#F0FDF4', label: 'Análise Concluída' },
  ANALYSIS_ERROR: { icon: <IconX size={16} />, color: '#DC2626', bg: '#FEF2F2', label: 'Erro na Análise' },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getNotifications()
      .then(setNotifications)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const unread = notifications.filter((n) => !n.isRead).length;

  const handleMarkOne = async (id: string) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={2} c="#0F1A3A">Notificações</Title>
          <Text c="dimmed" size="sm" mt={2}>
            Alertas de SLA, transcrições recebidas e resultados de análise
          </Text>
        </div>
        <Group gap="sm">
          <Tooltip label="Atualizar">
            <ActionIcon variant="light" color="navy" size="lg" onClick={load}>
              <IconRefresh size={16} />
            </ActionIcon>
          </Tooltip>
          {unread > 0 && (
            <Button leftSection={<IconChecks size={16} />} variant="light" color="navy" onClick={handleMarkAll}>
              Marcar todas como lidas
            </Button>
          )}
        </Group>
      </Group>

      {unread > 0 && (
        <Card radius="lg" p="sm" style={{ background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
          <Group gap="sm">
            <IconBell size={16} color="#2563EB" />
            <Text size="sm" fw={600} c="#1D4ED8">
              {unread} {unread === 1 ? 'notificação não lida' : 'notificações não lidas'}
            </Text>
          </Group>
        </Card>
      )}

      <Card radius="lg" p={0} style={{ overflow: 'hidden' }}>
        {loading ? (
          <Stack gap={0}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Box key={i} p="md" style={{ borderBottom: '1px solid #F1F5F9' }}>
                <Skeleton height={48} />
              </Box>
            ))}
          </Stack>
        ) : notifications.length === 0 ? (
          <Box p="xl" ta="center">
            <IconBell size={36} color="#CBD5E1" />
            <Text c="dimmed" size="sm" mt="sm">Nenhuma notificação ainda</Text>
          </Box>
        ) : (
          <Stack gap={0}>
            {notifications.map((n, i) => {
              const cfg = TYPE_CONFIG[n.type];
              return (
                <Box key={n.id}>
                  <Box
                    p="md"
                    style={{ background: n.isRead ? 'white' : cfg.bg }}
                  >
                    <Group align="flex-start" justify="space-between" wrap="nowrap">
                      <Group align="flex-start" gap={10} wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                        <Box
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: cfg.color + '18',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: cfg.color,
                            flexShrink: 0,
                          }}
                        >
                          {cfg.icon}
                        </Box>
                        <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                          <Group gap={8} wrap="nowrap">
                            <Text size="sm" fw={n.isRead ? 500 : 700} c={NAVY}>
                              {n.title}
                            </Text>
                            <Badge size="xs" color={cfg.color === '#059669' ? 'green' : cfg.color === '#2563EB' ? 'blue' : 'red'} variant="light">
                              {cfg.label}
                            </Badge>
                            {!n.isRead && (
                              <Box
                                style={{ width: 7, height: 7, borderRadius: '50%', background: '#2563EB', flexShrink: 0 }}
                              />
                            )}
                          </Group>
                          <Text size="sm" c="dimmed">{n.message}</Text>
                          <Text size="xs" c="dimmed" mt={2}>{formatDate(n.createdAt)}</Text>
                        </Stack>
                      </Group>
                      {!n.isRead && (
                        <Tooltip label="Marcar como lida">
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            size="sm"
                            onClick={() => handleMarkOne(n.id)}
                            style={{ flexShrink: 0 }}
                          >
                            <IconCheck size={14} />
                          </ActionIcon>
                        </Tooltip>
                      )}
                    </Group>
                  </Box>
                  {i < notifications.length - 1 && <Divider />}
                </Box>
              );
            })}
          </Stack>
        )}
      </Card>
    </Stack>
  );
}
