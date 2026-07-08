import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Title,
  Text,
  Button,
  Group,
  Card,
  Table,
  Stack,
  Skeleton,
  Badge,
  Box,
  ActionIcon,
  Tooltip,
  ThemeIcon,
  SimpleGrid,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconEye,
  IconDownload,
  IconRefresh,
  IconCalendar,
  IconChartBar,
  IconUsers,
} from '@tabler/icons-react';
import { getTranscriptions, exportClient } from '../../api';
import type { Transcription } from '../../types';
import StatusBadge from '../../components/StatusBadge';

const CLIENT_LABELS: Record<string, string> = {
  cirion: 'Cirion',
  ascenty: 'Ascenty',
  truechangebr: 'TrueChangeBr',
  yellowipe: 'YellowIpe',
};
const CLIENT_COLORS: Record<string, string> = {
  cirion: '#1B2B5F',
  ascenty: '#2563EB',
  truechangebr: '#7C3AED',
  yellowipe: '#D97706',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ClientMeetings() {
  const { slug = '' } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const clientName = CLIENT_LABELS[slug] ?? slug;
  const clientColor = CLIENT_COLORS[slug] ?? '#1B2B5F';

  const load = () => {
    setLoading(true);
    getTranscriptions(slug)
      .then(setTranscriptions)
      .catch(() =>
        notifications.show({ color: 'red', message: 'Erro ao carregar reuniões' }),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [slug]);

  // Auto-refresh while there are pending items
  useEffect(() => {
    const hasPending = transcriptions.some((t) => t.status === 'PENDING');
    if (!hasPending) return;
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [transcriptions]);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportClient(slug);
      notifications.show({ color: 'green', message: 'Export iniciado!' });
    } catch {
      notifications.show({ color: 'red', message: 'Erro ao exportar' });
    } finally {
      setExporting(false);
    }
  };

  const completed = transcriptions.filter((t) => t.status === 'COMPLETED');
  const avgScore =
    completed.length && completed.some((t) => t.score != null)
      ? (
          completed.reduce((s, t) => s + (t.score ?? 0), 0) / completed.filter((t) => t.score != null).length
        ).toFixed(1)
      : null;

  const sorted = [...transcriptions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <Stack gap="xl">
      {/* Header */}
      <Group justify="space-between" align="flex-start">
        <div>
          <Group gap="sm" align="center">
            <Box
              style={{ width: 12, height: 12, borderRadius: '50%', background: clientColor }}
            />
            <Title order={2} c="#0F1A3A">
              {clientName}
            </Title>
          </Group>
          <Text c="dimmed" size="sm" mt={2}>
            Reuniões e análises do cliente
          </Text>
        </div>
        <Group gap="sm">
          <Tooltip label="Atualizar">
            <ActionIcon variant="light" onClick={load} color="navy" size="lg">
              <IconRefresh size={16} />
            </ActionIcon>
          </Tooltip>
          <Button
            leftSection={<IconDownload size={16} />}
            variant="light"
            color="green"
            loading={exporting}
            onClick={handleExport}
          >
            Exportar Excel
          </Button>
        </Group>
      </Group>

      {/* Stats */}
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
        <Card radius="lg" p="lg">
          <Group gap="sm" align="flex-start">
            <ThemeIcon size={36} radius="md" color="navy" variant="light">
              <IconCalendar size={18} />
            </ThemeIcon>
            <div>
              <Text size="xs" c="dimmed" fw={600}>
                Total
              </Text>
              {loading ? (
                <Skeleton height={24} width={40} mt={2} />
              ) : (
                <Text size="xl" fw={700} c="#0F1A3A">
                  {transcriptions.length}
                </Text>
              )}
            </div>
          </Group>
        </Card>

        <Card radius="lg" p="lg">
          <Group gap="sm" align="flex-start">
            <ThemeIcon size={36} radius="md" color="green" variant="light">
              <IconChartBar size={18} />
            </ThemeIcon>
            <div>
              <Text size="xs" c="dimmed" fw={600}>
                Concluídas
              </Text>
              {loading ? (
                <Skeleton height={24} width={40} mt={2} />
              ) : (
                <Text size="xl" fw={700} c="green">
                  {completed.length}
                </Text>
              )}
            </div>
          </Group>
        </Card>

        <Card radius="lg" p="lg">
          <Group gap="sm" align="flex-start">
            <ThemeIcon size={36} radius="md" color={clientColor} variant="light">
              <IconUsers size={18} />
            </ThemeIcon>
            <div>
              <Text size="xs" c="dimmed" fw={600}>
                Nota média
              </Text>
              {loading ? (
                <Skeleton height={24} width={40} mt={2} />
              ) : (
                <Text size="xl" fw={700} c={clientColor}>
                  {avgScore ?? '—'}
                </Text>
              )}
            </div>
          </Group>
        </Card>

        <Card radius="lg" p="lg">
          <Group gap="sm" align="flex-start">
            <ThemeIcon size={36} radius="md" color="yellow" variant="light">
              <IconRefresh size={18} />
            </ThemeIcon>
            <div>
              <Text size="xs" c="dimmed" fw={600}>
                Pendentes
              </Text>
              {loading ? (
                <Skeleton height={24} width={40} mt={2} />
              ) : (
                <Text size="xl" fw={700} c="orange">
                  {transcriptions.filter((t) => t.status === 'PENDING').length}
                </Text>
              )}
            </div>
          </Group>
        </Card>
      </SimpleGrid>

      {/* Table */}
      <Card radius="lg" p={0} style={{ overflow: 'hidden' }}>
        <Box
          p="md"
          style={{ borderBottom: '1px solid #E2E8F0', background: 'white' }}
        >
          <Title order={5} c="#0F1A3A">
            Reuniões
          </Title>
        </Box>

        {loading ? (
          <Stack gap={0}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Box key={i} p="md" style={{ borderBottom: '1px solid #F1F5F9' }}>
                <Skeleton height={20} />
              </Box>
            ))}
          </Stack>
        ) : sorted.length === 0 ? (
          <Box p="xl" ta="center">
            <Text c="dimmed" size="sm">
              Nenhuma reunião encontrada para {clientName}
            </Text>
          </Box>
        ) : (
          <Table highlightOnHover>
            <Table.Thead style={{ background: '#F8FAFC' }}>
              <Table.Tr>
                <Table.Th>Lead ID</Table.Th>
                <Table.Th>SDR</Table.Th>
                <Table.Th>Data</Table.Th>
                <Table.Th>Tipo</Table.Th>
                <Table.Th>Nota</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Ações</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {sorted.map((t) => (
                <Table.Tr key={t.id}>
                  <Table.Td>
                    <Text size="sm" ff="monospace" fw={600}>
                      #{t.leadId}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c={t.sdrName ? '#1A2340' : 'dimmed'}>
                      {t.sdrName ?? '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="xs" c="dimmed">
                      {formatDate(t.createdAt)}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      variant="outline"
                      size="xs"
                      color={t.type === 'MEETING' ? 'navy' : 'grape'}
                    >
                      {t.type === 'MEETING' ? 'Realizada' : 'Agendamento'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text
                      size="sm"
                      fw={700}
                      c={t.score != null ? clientColor : 'dimmed'}
                    >
                      {t.score != null ? t.score.toFixed(1) : '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <StatusBadge status={t.status} />
                  </Table.Td>
                  <Table.Td>
                    <Group gap={4}>
                      {t.status === 'COMPLETED' && (
                        <Tooltip label="Ver análise">
                          <ActionIcon
                            variant="light"
                            color="navy"
                            size="sm"
                            onClick={() => navigate(`/analise/${t.id}`)}
                          >
                            <IconEye size={14} />
                          </ActionIcon>
                        </Tooltip>
                      )}
                      {t.status === 'PENDING' && (
                        <Badge color="yellow" variant="dot" size="sm">
                          Processando...
                        </Badge>
                      )}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>
    </Stack>
  );
}
