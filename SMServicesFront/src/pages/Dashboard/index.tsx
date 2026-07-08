import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Title,
  Text,
  Button,
  Group,
  SimpleGrid,
  Card,
  Table,
  Stack,
  Skeleton,
  Badge,
  Box,
  ThemeIcon,
  ActionIcon,
  Tooltip,
  Grid,
  Progress,
  Divider,
} from '@mantine/core';
import {
  IconRobot,
  IconChartBar,
  IconRefresh,
  IconEye,
  IconTrendingUp,
  IconCalendar,
  IconCircleCheck,
  IconStar,
} from '@tabler/icons-react';
import { getTranscriptions } from '../../api';
import type { Transcription } from '../../types';
import StatusBadge from '../../components/StatusBadge';

const CLIENTS = ['cirion', 'ascenty', 'truechangebr', 'yellowipe'];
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

function avgScoreOf(items: Transcription[]): string | null {
  const done = items.filter((t) => t.status === 'COMPLETED' && t.score != null);
  if (!done.length) return null;
  return (done.reduce((s, t) => s + (t.score ?? 0), 0) / done.length).toFixed(1);
}

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  bg: string;
  loading?: boolean;
}

function StatCard({ label, value, sub, icon, bg, loading }: StatCardProps) {
  return (
    <Card radius="lg" p="lg" style={{ background: bg, color: 'white', border: 'none' }}>
      <Stack gap={4}>
        <ThemeIcon size={36} radius="md" color="rgba(255,255,255,0.2)" variant="filled">
          {icon}
        </ThemeIcon>
        <Text size="xs" mt={8} style={{ color: 'rgba(255,255,255,0.7)' }}>
          {label}
        </Text>
        {loading ? (
          <Skeleton height={32} width={60} />
        ) : (
          <Group align="baseline" gap={4}>
            <Text size="xl" fw={700} style={{ color: 'white' }}>
              {value}
            </Text>
            {sub && (
              <Text size="xs" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {sub}
              </Text>
            )}
          </Group>
        )}
      </Stack>
    </Card>
  );
}

export default function Dashboard() {
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    getTranscriptions()
      .then(setTranscriptions)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  const agendadas = transcriptions.filter((t) => t.type === 'SCHEDULING');
  const realizadas = transcriptions.filter((t) => t.type === 'MEETING');
  const pending    = transcriptions.filter((t) => t.status === 'PENDING').length;
  const completed  = transcriptions.filter((t) => t.status === 'COMPLETED').length;
  const errors     = transcriptions.filter((t) => t.status === 'ERROR').length;
  const total      = transcriptions.length;

  const pctAgendadas  = total ? Math.round((agendadas.length / total) * 100)  : 0;
  const pctRealizadas = total ? Math.round((realizadas.length / total) * 100) : 0;
  const pctCompleted  = total ? Math.round((completed / total) * 100)         : 0;

  const scoreGeral      = avgScoreOf(transcriptions);
  const scoreAgendadas  = avgScoreOf(agendadas);
  const scoreRealizadas = avgScoreOf(realizadas);

  const clientStats = CLIENTS.map((slug) => {
    const items = transcriptions.filter((t) => t.clientId === slug || t.client?.slug === slug);
    const ag    = items.filter((t) => t.type === 'SCHEDULING');
    const re    = items.filter((t) => t.type === 'MEETING');
    return {
      slug,
      label: CLIENT_LABELS[slug],
      color: CLIENT_COLORS[slug],
      total: items.length,
      agendadas: ag.length,
      realizadas: re.length,
      score: avgScoreOf(items),
    };
  });

  const recent = [...transcriptions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);

  return (
    <Stack gap="lg">
      {/* Header */}
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={2} c="#0F1A3A">
            Dashboard
          </Title>
          <Text c="dimmed" size="sm" mt={2}>
            Métricas de reuniões agendadas e realizadas
          </Text>
        </div>
        <Group gap="sm">
          <Tooltip label="Atualizar">
            <ActionIcon variant="light" onClick={load} color="navy" size="lg">
              <IconRefresh size={16} />
            </ActionIcon>
          </Tooltip>
          <Button leftSection={<IconRobot size={16} />} onClick={() => navigate('/bot/novo')} color="navy">
            Enviar Bot
          </Button>
        </Group>
      </Group>

      {/* Stat cards */}
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
        <StatCard
          label="Total de Reuniões"
          value={total}
          icon={<IconChartBar size={20} />}
          bg="#1B2B5F"
          loading={loading}
        />
        <StatCard
          label="Agendamentos"
          value={agendadas.length}
          icon={<IconCalendar size={20} />}
          bg="#7C3AED"
          loading={loading}
        />
        <StatCard
          label="Realizadas"
          value={realizadas.length}
          icon={<IconCircleCheck size={20} />}
          bg="#059669"
          loading={loading}
        />
        <StatCard
          label="Score Médio Geral"
          value={scoreGeral ?? '—'}
          sub={scoreGeral ? '/ 10' : undefined}
          icon={<IconStar size={20} />}
          bg="#8B1A2C"
          loading={loading}
        />
      </SimpleGrid>

      {/* Middle section: comparison + client stats */}
      <Grid gutter="md">
        {/* Comparison card */}
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Card radius="lg" p="lg" h="100%">
            <Title order={5} c="#0F1A3A" mb="md">
              Comparativo de Reuniões
            </Title>

            <Stack gap="md">
              {/* Agendamentos bar */}
              <div>
                <Group justify="space-between" mb={6}>
                  <Group gap={6}>
                    <Box style={{ width: 10, height: 10, borderRadius: '50%', background: '#7C3AED' }} />
                    <Text size="sm" fw={500}>Agendamentos</Text>
                  </Group>
                  <Text size="sm" fw={700} c="#7C3AED">
                    {loading ? '—' : `${agendadas.length} (${pctAgendadas}%)`}
                  </Text>
                </Group>
                <Progress value={pctAgendadas} color="violet" radius="xl" size="md" />
              </div>

              {/* Realizadas bar */}
              <div>
                <Group justify="space-between" mb={6}>
                  <Group gap={6}>
                    <Box style={{ width: 10, height: 10, borderRadius: '50%', background: '#059669' }} />
                    <Text size="sm" fw={500}>Realizadas</Text>
                  </Group>
                  <Text size="sm" fw={700} c="#059669">
                    {loading ? '—' : `${realizadas.length} (${pctRealizadas}%)`}
                  </Text>
                </Group>
                <Progress value={pctRealizadas} color="green" radius="xl" size="md" />
              </div>

              <Divider />

              {/* Score comparison */}
              <SimpleGrid cols={2}>
                <div>
                  <Text size="xs" c="dimmed" mb={2}>Score — Agendamentos</Text>
                  {loading ? (
                    <Skeleton height={28} width={48} />
                  ) : (
                    <Text size="lg" fw={700} c="#7C3AED">{scoreAgendadas ?? '—'}</Text>
                  )}
                </div>
                <div>
                  <Text size="xs" c="dimmed" mb={2}>Score — Realizadas</Text>
                  {loading ? (
                    <Skeleton height={28} width={48} />
                  ) : (
                    <Text size="lg" fw={700} c="#059669">{scoreRealizadas ?? '—'}</Text>
                  )}
                </div>
              </SimpleGrid>

              <Divider />

              {/* Status breakdown */}
              <SimpleGrid cols={3}>
                <div>
                  <Text size="xs" c="dimmed">Concluídas</Text>
                  {loading ? (
                    <Skeleton height={24} width={36} />
                  ) : (
                    <Group gap={4} align="baseline">
                      <Text size="lg" fw={700} c="green.7">{completed}</Text>
                      <Text size="xs" c="dimmed">{pctCompleted}%</Text>
                    </Group>
                  )}
                </div>
                <div>
                  <Text size="xs" c="dimmed">Em andamento</Text>
                  {loading ? (
                    <Skeleton height={24} width={36} />
                  ) : (
                    <Text size="lg" fw={700} c="yellow.7">{pending}</Text>
                  )}
                </div>
                <div>
                  <Text size="xs" c="dimmed">Com erro</Text>
                  {loading ? (
                    <Skeleton height={24} width={36} />
                  ) : (
                    <Text size="lg" fw={700} c="red">{errors}</Text>
                  )}
                </div>
              </SimpleGrid>
            </Stack>
          </Card>
        </Grid.Col>

        {/* Client performance table */}
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Card radius="lg" p={0} style={{ overflow: 'hidden' }} h="100%">
            <Box p="md" style={{ borderBottom: '1px solid #E2E8F0', background: 'white' }}>
              <Title order={5} c="#0F1A3A">Desempenho por Cliente</Title>
            </Box>
            {loading ? (
              <Stack gap={0}>
                {[1, 2, 3, 4].map((i) => (
                  <Box key={i} p="md" style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <Skeleton height={20} />
                  </Box>
                ))}
              </Stack>
            ) : (
              <Table highlightOnHover>
                <Table.Thead style={{ background: '#F8FAFC' }}>
                  <Table.Tr>
                    <Table.Th>Cliente</Table.Th>
                    <Table.Th ta="center">Total</Table.Th>
                    <Table.Th ta="center">Agendados</Table.Th>
                    <Table.Th ta="center">Realizados</Table.Th>
                    <Table.Th ta="center">Score Médio</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {clientStats.map((c) => (
                    <Table.Tr
                      key={c.slug}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/cliente/${c.slug}`)}
                    >
                      <Table.Td>
                        <Group gap={8}>
                          <Box
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: '50%',
                              background: c.color,
                              flexShrink: 0,
                            }}
                          />
                          <Text size="sm" fw={600}>{c.label}</Text>
                        </Group>
                      </Table.Td>
                      <Table.Td ta="center">
                        <Text size="sm" fw={500}>{c.total || '—'}</Text>
                      </Table.Td>
                      <Table.Td ta="center">
                        <Badge color="violet" variant="light" size="sm">{c.agendadas}</Badge>
                      </Table.Td>
                      <Table.Td ta="center">
                        <Badge color="green" variant="light" size="sm">{c.realizadas}</Badge>
                      </Table.Td>
                      <Table.Td ta="center">
                        <Text size="sm" fw={700} c={c.score ? c.color : 'dimmed'}>
                          {c.score ?? '—'}
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </Card>
        </Grid.Col>
      </Grid>

      {/* Pending alert */}
      {pending > 0 && (
        <Card
          radius="lg"
          p="md"
          style={{ background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)', border: '1px solid #F59E0B' }}
        >
          <Group gap="sm">
            <IconTrendingUp size={18} color="#92400E" />
            <Text size="sm" fw={600} c="#92400E">
              {pending} {pending === 1 ? 'análise em andamento' : 'análises em andamento'} — atualizando automaticamente a cada 30s
            </Text>
            <Badge color="yellow" variant="filled" size="sm" ml="auto">
              {pending} PENDING
            </Badge>
          </Group>
        </Card>
      )}

      {/* Recent analyses */}
      <Card radius="lg" p={0} style={{ overflow: 'hidden' }}>
        <Box p="md" style={{ borderBottom: '1px solid #E2E8F0', background: 'white' }}>
          <Title order={5} c="#0F1A3A">Últimas análises</Title>
        </Box>

        {loading ? (
          <Stack gap={0}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Box key={i} p="md" style={{ borderBottom: '1px solid #F1F5F9' }}>
                <Skeleton height={20} />
              </Box>
            ))}
          </Stack>
        ) : recent.length === 0 ? (
          <Box p="xl" ta="center">
            <Text c="dimmed" size="sm">Nenhuma análise encontrada</Text>
          </Box>
        ) : (
          <Table highlightOnHover>
            <Table.Thead style={{ background: '#F8FAFC' }}>
              <Table.Tr>
                <Table.Th>Cliente</Table.Th>
                <Table.Th>Lead ID</Table.Th>
                <Table.Th>SDR</Table.Th>
                <Table.Th>Tipo</Table.Th>
                <Table.Th>Nota</Table.Th>
                <Table.Th>Data</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {recent.map((t) => (
                <Table.Tr key={t.id}>
                  <Table.Td>
                    <Text fw={600} size="sm" c={CLIENT_COLORS[t.client?.slug ?? t.clientId] ?? '#1B2B5F'}>
                      {t.client?.name ?? t.clientId}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" ff="monospace">#{t.leadId}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c={t.sdrName ? '#1A2340' : 'dimmed'}>{t.sdrName ?? '—'}</Text>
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
                    <Text size="sm" fw={600} c={t.score ? '#1B2B5F' : 'dimmed'}>
                      {t.score != null ? t.score.toFixed(1) : '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="xs" c="dimmed">{formatDate(t.createdAt)}</Text>
                  </Table.Td>
                  <Table.Td>
                    <StatusBadge status={t.status} />
                  </Table.Td>
                  <Table.Td>
                    {t.status === 'COMPLETED' && (
                      <Tooltip label="Ver análise">
                        <ActionIcon
                          variant="subtle"
                          color="navy"
                          size="sm"
                          onClick={() => navigate(`/analise/${t.id}`)}
                        >
                          <IconEye size={14} />
                        </ActionIcon>
                      </Tooltip>
                    )}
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
