import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Title,
  Text,
  Button,
  Group,
  Card,
  Stack,
  Skeleton,
  Badge,
  Box,
  Grid,
  Divider,
  Collapse,
  ScrollArea,
  SimpleGrid,
  ThemeIcon,
  RingProgress,
  Center,
  Menu,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconArrowLeft,
  IconFileText,
  IconChevronDown,
  IconChevronUp,
  IconBrain,
  IconUser,
  IconUsers,
  IconTarget,
  IconClipboardList,
  IconStar,
  IconCalendarEvent,
  IconBuildingSkyscraper,
  IconDownload,
  IconFileSpreadsheet,
  IconFileCv,
  IconFileTypePdf,
} from '@tabler/icons-react';
import { getTranscription, exportAnalysis } from '../../api';
import type { Transcription } from '../../types';
import StatusBadge from '../../components/StatusBadge';

const FIELD_MAP: Record<string, { label: string; icon: typeof IconBrain; color: string }> = {
  resumo: { label: 'Resumo', icon: IconClipboardList, color: '#1B2B5F' },
  nota: { label: 'Nota da Reunião', icon: IconStar, color: '#D97706' },
  bant: { label: 'Critério BANT', icon: IconTarget, color: '#2563EB' },
  meddicc: { label: 'Análise MEDDICC Light', icon: IconBrain, color: '#7C3AED' },
  atuacao_sdr: { label: 'Atuação do SDR', icon: IconUser, color: '#059669' },
  sdr: { label: 'Atuação do SDR', icon: IconUser, color: '#059669' },
  atuacao_executivo: { label: 'Atuação do Executivo', icon: IconUser, color: '#DC2626' },
  executivo: { label: 'Atuação do Executivo', icon: IconUser, color: '#DC2626' },
  empresa: { label: 'Empresa e Participantes', icon: IconBuildingSkyscraper, color: '#0891B2' },
  participantes: { label: 'Participantes', icon: IconUsers, color: '#0891B2' },
  proximos_passos: { label: 'Próximos Passos', icon: IconCalendarEvent, color: '#7C3AED' },
  proximos: { label: 'Próximos Passos', icon: IconCalendarEvent, color: '#7C3AED' },
  atuacao_executivo_proximas: {
    label: 'Exec. nas Próximas Atividades',
    icon: IconCalendarEvent,
    color: '#DC2626',
  },
};

function normalizeKey(key: string) {
  return key.toLowerCase().replace(/\s+/g, '_').replace(/-/g, '_');
}

function findFieldMeta(key: string) {
  const normalized = normalizeKey(key);
  for (const [pattern, meta] of Object.entries(FIELD_MAP)) {
    if (normalized.includes(pattern)) return meta;
  }
  return null;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function ScoreRing({ score }: { score: number }) {
  const pct = Math.min(Math.max((score / 10) * 100, 0), 100);
  const color = pct >= 70 ? 'green' : pct >= 40 ? 'yellow' : 'red';
  return (
    <RingProgress
      size={80}
      thickness={8}
      sections={[{ value: pct, color }]}
      label={
        <Center>
          <Text size="sm" fw={700} c={color}>
            {score.toFixed(1)}
          </Text>
        </Center>
      }
    />
  );
}

export default function AnalysisDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [transcription, setTranscription] = useState<Transcription | null>(null);
  const [loading, setLoading] = useState(true);
  const [transcriptionOpen, { toggle: toggleTranscription }] = useDisclosure(false);
  const [exporting, setExporting] = useState(false);

  const handleExport = async (format: 'xlsx' | 'csv' | 'pdf') => {
    const analysisId = transcription?.analysis?.id;
    if (!analysisId) return;
    setExporting(true);
    try {
      await exportAnalysis(analysisId, format);
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    getTranscription(id)
      .then(setTranscription)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Stack gap="lg">
        <Skeleton height={40} width={300} />
        <SimpleGrid cols={2} spacing="md">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} height={180} radius="lg" />
          ))}
        </SimpleGrid>
      </Stack>
    );
  }

  if (!transcription) {
    return (
      <Box ta="center" py="xl">
        <Text c="dimmed">Análise não encontrada</Text>
        <Button mt="md" variant="light" onClick={() => navigate(-1)}>
          Voltar
        </Button>
      </Box>
    );
  }

  const result = transcription.result ?? transcription.analysis?.result ?? {};
  const score  = transcription.score ?? transcription.analysis?.score;
  const resultEntries = Object.entries(result);

  return (
    <Stack gap="xl">
      {/* Header */}
      <Group justify="space-between" align="flex-start">
        <div>
          <Button
            leftSection={<IconArrowLeft size={14} />}
            variant="subtle"
            color="gray"
            size="xs"
            onClick={() => navigate(-1)}
            mb={8}
          >
            Voltar
          </Button>
          <Title order={2} c="#0F1A3A">
            Análise da Reunião
          </Title>
          <Text c="dimmed" size="sm" mt={2}>
            Lead #{transcription.leadId} — {transcription.client?.name ?? transcription.clientId}
          </Text>
        </div>
        <Group gap="sm">
          <StatusBadge status={transcription.status} />
          {transcription.analysis?.id && transcription.status === 'COMPLETED' && (
            <Menu shadow="md" width={180} position="bottom-end">
              <Menu.Target>
                <Button
                  leftSection={<IconDownload size={14} />}
                  variant="light"
                  color="navy"
                  size="sm"
                  loading={exporting}
                >
                  Exportar
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Formato</Menu.Label>
                <Menu.Item
                  leftSection={<IconFileSpreadsheet size={14} />}
                  onClick={() => handleExport('xlsx')}
                >
                  Excel (.xlsx)
                </Menu.Item>
                <Menu.Item
                  leftSection={<IconFileCv size={14} />}
                  onClick={() => handleExport('csv')}
                >
                  CSV (.csv)
                </Menu.Item>
                <Menu.Item
                  leftSection={<IconFileTypePdf size={14} />}
                  onClick={() => handleExport('pdf')}
                >
                  PDF (.pdf)
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          )}
        </Group>
      </Group>

      {/* Meeting info */}
      <Card radius="lg" p="lg">
        <Grid>
          <Grid.Col span={{ base: 12, sm: 6, md: 'auto' }}>
            <Stack gap={2}>
              <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                Cliente
              </Text>
              <Text fw={600} c="#1B2B5F">
                {transcription.client?.name ?? transcription.clientId}
              </Text>
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, md: 'auto' }}>
            <Stack gap={2}>
              <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                Lead ID
              </Text>
              <Text fw={600} ff="monospace">
                #{transcription.leadId}
              </Text>
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, md: 'auto' }}>
            <Stack gap={2}>
              <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                SDR
              </Text>
              <Text fw={600}>
                {transcription.sdrName ?? '—'}
              </Text>
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, md: 'auto' }}>
            <Stack gap={2}>
              <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                Data
              </Text>
              <Text fw={600} size="sm">
                {formatDate(transcription.createdAt)}
              </Text>
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, md: 'auto' }}>
            <Stack gap={2}>
              <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                Tipo
              </Text>
              <Badge
                variant="light"
                color={transcription.type === 'MEETING' ? 'navy' : 'grape'}
              >
                {transcription.type === 'MEETING' ? 'Realizada' : 'Agendamento'}
              </Badge>
            </Stack>
          </Grid.Col>
        </Grid>

        {score != null && (
          <>
            <Divider my="md" />
            <Group align="center" gap="lg">
              <ScoreRing score={score!} />
              <div>
                <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                  Nota Final da Reunião
                </Text>
                <Text size="lg" fw={700} c="#1B2B5F">
                  {score!.toFixed(1)} / 10
                </Text>
              </div>
            </Group>
          </>
        )}
      </Card>

      {/* Analysis result cards */}
      {resultEntries.length > 0 ? (
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          {resultEntries.map(([key, value]) => {
            const meta = findFieldMeta(key);
            const Icon = meta?.icon ?? IconClipboardList;
            const color = meta?.color ?? '#1B2B5F';
            const label = meta?.label ?? key;
            const content = typeof value === 'string' ? value : JSON.stringify(value, null, 2);

            return (
              <Card key={key} radius="lg" p="lg" style={{ borderLeft: `4px solid ${color}` }}>
                <Group gap="sm" mb="sm">
                  <ThemeIcon size={28} radius="md" color={color} variant="light">
                    <Icon size={15} />
                  </ThemeIcon>
                  <Text fw={700} size="sm" c="#0F1A3A">
                    {label}
                  </Text>
                </Group>
                <Text
                  size="sm"
                  c="dimmed"
                  style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}
                >
                  {content || '—'}
                </Text>
              </Card>
            );
          })}
        </SimpleGrid>
      ) : (
        transcription.status === 'COMPLETED' && (
          <Card radius="lg" p="xl" ta="center">
            <Text c="dimmed" size="sm">
              Resultado da análise não disponível
            </Text>
          </Card>
        )
      )}

      {/* Transcription */}
      {transcription.transcription && (
        <Card radius="lg" p={0} style={{ overflow: 'hidden' }}>
          <Box
            p="md"
            onClick={toggleTranscription}
            style={{ cursor: 'pointer', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}
          >
            <Group justify="space-between">
              <Group gap="sm">
                <ThemeIcon size={28} radius="md" color="gray" variant="light">
                  <IconFileText size={15} />
                </ThemeIcon>
                <Title order={5} c="#0F1A3A">
                  Transcrição completa
                </Title>
              </Group>
              {transcriptionOpen ? (
                <IconChevronUp size={16} color="#64748B" />
              ) : (
                <IconChevronDown size={16} color="#64748B" />
              )}
            </Group>
          </Box>
          <Collapse in={transcriptionOpen}>
            <ScrollArea h={400} p="md">
              <Text
                size="sm"
                style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: '#374151' }}
              >
                {transcription.transcription}
              </Text>
            </ScrollArea>
          </Collapse>
        </Card>
      )}
    </Stack>
  );
}
