import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Title,
  Text,
  Button,
  Group,
  Card,
  Stack,
  TextInput,
  Select,
  Radio,
  Box,
  Alert,
  Divider,
  ThemeIcon,
  Grid,
  Table,
  Badge,
  ScrollArea,
  Skeleton,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconRobot,
  IconLink,
  IconHash,
  IconAlertCircle,
  IconUser,
  IconEye,
} from '@tabler/icons-react';
import { sendBot, getClients, getTranscriptions } from '../../api';
import type { MeetingType, Client, Transcription } from '../../types';
import BotProgress from '../../components/BotProgress';
import StatusBadge from '../../components/StatusBadge';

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
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function SendBot() {
  const navigate = useNavigate();
  const [clients, setClients]                   = useState<Client[]>([]);
  const [transcriptions, setTranscriptions]     = useState<Transcription[]>([]);
  const [loadingHistory, setLoadingHistory]     = useState(true);
  const [loading, setLoading]                   = useState(false);
  const [submitted, setSubmitted]               = useState(false);
  const [leadIdTracking, setLeadIdTracking]     = useState('');
  const [clientIdTracking, setClientIdTracking] = useState('');

  const [meetingUrl, setMeetingLink] = useState('');
  const [clientId, setClientId]       = useState<string | null>(null);
  const [leadId, setLeadId]           = useState('');
  const [sdrName, setSdrName]         = useState('');
  const [type, setType]               = useState<MeetingType>('MEETING');

  const STATIC_CLIENTS = [
    { value: 'cirion',       label: 'Cirion' },
    { value: 'ascenty',      label: 'Ascenty' },
    { value: 'truechangebr', label: 'TrueChangeBr' },
    { value: 'yellowipe',    label: 'YellowIpe' },
  ];

  useEffect(() => {
    getClients()
      .then(setClients)
      .catch(() => setClients([]));
  }, []);

  const loadHistory = () => {
    setLoadingHistory(true);
    getTranscriptions()
      .then(setTranscriptions)
      .catch(() => setTranscriptions([]))
      .finally(() => setLoadingHistory(false));
  };

  useEffect(() => {
    loadHistory();
  }, [submitted]);

  const clientOptions =
    clients.length > 0
      ? clients.map((c) => ({ value: c.id, label: c.name }))
      : STATIC_CLIENTS;

  const recentBots = [...transcriptions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 20);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingUrl || !clientId || !leadId || !sdrName) {
      notifications.show({ color: 'orange', message: 'Preencha todos os campos' });
      return;
    }

    setLoading(true);
    try {
      await sendBot({ meetingUrl, clientId, leadId, sdrName, type });
      setLeadIdTracking(leadId);
      setClientIdTracking(clientId);
      setSubmitted(true);
      notifications.show({
        color: 'green',
        title: 'Bot enviado!',
        message: 'O bot está entrando na reunião...',
      });
    } catch {
      notifications.show({
        color: 'red',
        title: 'Erro',
        message: 'Não foi possível enviar o bot. Verifique o link e tente novamente.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnalysisComplete = (transcription: { id: string; status: string }) => {
    if (transcription.status === 'COMPLETED') {
      notifications.show({
        color: 'green',
        title: 'Análise concluída!',
        message: 'Redirecionando para o resultado...',
      });
      setTimeout(() => navigate(`/analise/${transcription.id}`), 1500);
    } else {
      notifications.show({
        color: 'red',
        title: 'Erro na análise',
        message: 'Ocorreu um erro durante a análise da reunião.',
      });
    }
  };

  const reset = () => {
    setSubmitted(false);
    setMeetingLink('');
    setLeadId('');
    setSdrName('');
    setClientId(null);
  };

  return (
    <Stack gap="xl">
      {/* ── Title ──────────────────────────────────────────────── */}
      <div>
        <Group gap="sm" mb={4}>
          <ThemeIcon size={36} radius="md" color="navy" variant="light">
            <IconRobot size={20} />
          </ThemeIcon>
          <Title order={2} c="#0F1A3A">
            Enviar Bot para Reunião
          </Title>
        </Group>
        <Text c="dimmed" size="sm">
          O bot entrará na reunião automaticamente, gravará e gerará a análise ao final.
        </Text>
      </div>

      {/* ── Upload form (2 columns) ─────────────────────────────── */}
      {!submitted ? (
        <form onSubmit={handleSubmit}>
          <Grid gutter="xl" align="stretch">
            {/* Left: identificação + link */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card radius="md" p="xl">
                <Stack gap="md">
                  <TextInput
                    label="Seu nome (SDR responsável)"
                    placeholder="Ex: João Silva"
                    leftSection={<IconUser size={16} />}
                    value={sdrName}
                    onChange={(e) => setSdrName(e.currentTarget.value)}
                    required
                    size="md"
                    description="Identifica quem está submetendo esta reunião"
                  />

                  <Divider label="Dados da reunião" labelPosition="left" />

                  <TextInput
                    label="Link da reunião"
                    placeholder="https://teams.microsoft.com/... ou https://meet.google.com/..."
                    leftSection={<IconLink size={16} />}
                    value={meetingUrl}
                    onChange={(e) => setMeetingLink(e.currentTarget.value)}
                    required
                    size="md"
                  />
                </Stack>
              </Card>
            </Grid.Col>

            {/* Right: cliente + lead + tipo + submit */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card radius="md" p="xl">
                <Stack gap="md">
                  <Select
                      label="Cliente"
                      placeholder="Selecione o cliente"
                      data={clientOptions}
                      value={clientId}
                      onChange={setClientId}
                      required
                      size="md"
                      searchable
                    />

                    <TextInput
                      label="Lead ID"
                      placeholder="Ex: 12345"
                      leftSection={<IconHash size={16} />}
                      value={leadId}
                      onChange={(e) => setLeadId(e.currentTarget.value)}
                      required
                      size="md"
                      description="Número do deal no Bitrix"
                    />

                    <Box>
                      <Text size="sm" fw={500} mb={8}>
                        Tipo de reunião
                      </Text>
                      <Radio.Group value={type} onChange={(v) => setType(v as MeetingType)}>
                        <Group gap="xl">
                          <Radio value="MEETING"   label="Reunião realizada" />
                          <Radio value="SCHEDULING" label="Agendamento" />
                        </Group>
                      </Radio.Group>
                    </Box>

                    <Alert icon={<IconAlertCircle size={16} />} color="blue" variant="light" radius="md">
                      O bot precisará de permissão para entrar na reunião. Aceite a entrada quando aparecer no lobby.
                    </Alert>

                    <Button
                      type="submit"
                      size="md"
                      color="navy"
                      radius="md"
                      loading={loading}
                      leftSection={<IconRobot size={18} />}
                      fullWidth
                    >
                      Enviar Bot
                    </Button>
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>
        </form>
      ) : (
        <Stack gap="md">
          <BotProgress
            leadId={leadIdTracking}
            clientId={clientIdTracking}
            meetingUrl={meetingUrl}
            sdrName={sdrName}
            onComplete={handleAnalysisComplete}
          />

          <Button variant="light" color="gray" radius="md" onClick={reset}>
            Enviar outro bot
          </Button>
        </Stack>
      )}

      {/* ── Envios recentes (largura total) ────────────────────── */}
      <Card radius="lg" p={0} style={{ overflow: 'hidden' }}>
        <Box p="md" style={{ borderBottom: '1px solid #E2E8F0', background: 'white' }}>
          <Group justify="space-between">
            <Title order={5} c="#0F1A3A">Envios recentes</Title>
            <Text size="xs" c="dimmed">{recentBots.length} registros</Text>
          </Group>
        </Box>

        {loadingHistory ? (
          <Stack gap={0}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Box key={i} p="md" style={{ borderBottom: '1px solid #F1F5F9' }}>
                <Skeleton height={18} />
              </Box>
            ))}
          </Stack>
        ) : recentBots.length === 0 ? (
          <Box p="xl" ta="center">
            <IconRobot size={32} color="#CBD5E1" />
            <Text c="dimmed" size="sm" mt="sm">
              Nenhum bot enviado ainda
            </Text>
          </Box>
        ) : (
          <ScrollArea h={400}>
            <Table highlightOnHover>
              <Table.Thead style={{ background: '#F8FAFC' }}>
                <Table.Tr>
                  <Table.Th>Cliente</Table.Th>
                  <Table.Th>Lead / SDR</Table.Th>
                  <Table.Th>Tipo</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Data</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {recentBots.map((t) => (
                  <Table.Tr key={t.id}>
                    <Table.Td>
                      <Text
                        size="xs"
                        fw={600}
                        c={CLIENT_COLORS[t.client?.slug ?? t.clientId] ?? '#1B2B5F'}
                      >
                        {t.client?.name ?? t.clientId}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="xs" ff="monospace" fw={600}>#{t.leadId}</Text>
                      {t.sdrName && (
                        <Text size="xs" c="dimmed">{t.sdrName}</Text>
                      )}
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        variant="light"
                        size="xs"
                        color={t.type === 'MEETING' ? 'blue' : 'grape'}
                      >
                        {t.type === 'MEETING' ? 'Realizada' : 'Agend.'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <StatusBadge status={t.status} />
                    </Table.Td>
                    <Table.Td>
                      <Text size="xs" c="dimmed">{formatDate(t.createdAt)}</Text>
                    </Table.Td>
                    <Table.Td>
                      {t.status === 'COMPLETED' && (
                        <IconEye
                          size={14}
                          color="#1B2B5F"
                          style={{ cursor: 'pointer' }}
                          onClick={() => navigate(`/analise/${t.id}`)}
                        />
                      )}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        )}
      </Card>
    </Stack>
  );
}
