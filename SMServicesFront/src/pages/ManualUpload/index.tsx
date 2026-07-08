import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Title,
  Text,
  Button,
  Group,
  Card,
  Stack,
  Select,
  Radio,
  Box,
  Alert,
  Divider,
  ThemeIcon,
  Paper,
  Center,
  TextInput,
  Grid,
} from '@mantine/core';
import { Dropzone, type FileWithPath } from '@mantine/dropzone';
import '@mantine/dropzone/styles.css';
import { notifications } from '@mantine/notifications';
import {
  IconUpload,
  IconFile,
  IconX,
  IconHash,
  IconAlertCircle,
  IconFileText,
  IconCheck,
  IconUser,
} from '@tabler/icons-react';
import { uploadTranscription, analyzeTranscription, getClients } from '../../api';
import type { MeetingType, Client } from '../../types';
import AnalysisProgress from '../../components/AnalysisProgress';

export default function ManualUpload() {
  const navigate = useNavigate();
  const [clients, setClients]                   = useState<Client[]>([]);
  const [loading, setLoading]                   = useState(false);
  const [submitted, setSubmitted]               = useState(false);
  const [leadIdTracking, setLeadIdTracking]     = useState('');
  const [clientIdTracking, setClientIdTracking] = useState('');
  const [transcriptionId, setTranscriptionId]   = useState('');

  const [clientId, setClientId] = useState<string | null>(null);
  const [leadId, setLeadId]     = useState('');
  const [sdrName, setSdrName]   = useState('');
  const [type, setType]         = useState<MeetingType>('MEETING');
  const [file, setFile]         = useState<FileWithPath | null>(null);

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

  const clientOptions =
    clients.length > 0
      ? clients.map((c) => ({ value: c.id, label: c.name }))
      : STATIC_CLIENTS;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !leadId || !sdrName || !file) {
      notifications.show({ color: 'orange', message: 'Preencha todos os campos e selecione um arquivo' });
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('clientId', clientId);
    formData.append('leadId', leadId);
    formData.append('type', type);
    formData.append('file', file);

    try {
      const transcription = await uploadTranscription(formData);
      await analyzeTranscription(transcription.id);
      setTranscriptionId(transcription.id);
      setLeadIdTracking(leadId);
      setClientIdTracking(clientId);
      setSubmitted(true);
      notifications.show({
        color: 'green',
        title: 'Upload enviado!',
        message: 'Analisando transcrição com Claude AI...',
      });
    } catch {
      notifications.show({
        color: 'red',
        title: 'Erro',
        message: 'Não foi possível enviar o arquivo. Tente novamente.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnalysisComplete = (transcription: { id: string; status: string }) => {
    console.log('[handleAnalysisComplete]', transcription);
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
        message: 'Ocorreu um erro durante a análise.',
      });
    }
  };

  const reset = () => {
    setSubmitted(false);
    setFile(null);
    setLeadId('');
    setSdrName('');
    setClientId(null);
  };

  return (
    <Stack gap="xl">
      {/* Title */}
      <div>
        <Group gap="sm" mb={4}>
          <ThemeIcon size={36} radius="md" color="grape" variant="light">
            <IconUpload size={20} />
          </ThemeIcon>
          <Title order={2} c="#0F1A3A">
            Upload Manual de Transcrição
          </Title>
        </Group>
        <Text c="dimmed" size="sm">
          Faça upload de uma transcrição em .txt ou .docx para análise pelo Claude AI.
        </Text>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit}>
          <Grid gutter="xl" align="stretch">
            {/* ── Left: form fields ──────────────────────────── */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card radius="md" p="xl" h="100%">
                <Stack gap="md">
                  <TextInput
                    label="Seu nome (SDR responsável)"
                    placeholder="Ex: João Silva"
                    leftSection={<IconUser size={16} />}
                    value={sdrName}
                    onChange={(e) => setSdrName(e.currentTarget.value)}
                    required
                    size="md"
                    description="Identifica quem está submetendo esta transcrição"
                  />

                  <Divider label="Dados da reunião" labelPosition="left" />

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
                      <Stack gap="xs">
                        <Radio value="MEETING"   label="Reunião realizada" />
                        <Radio value="SCHEDULING" label="Agendamento" />
                      </Stack>
                    </Radio.Group>
                  </Box>
                </Stack>
              </Card>
            </Grid.Col>

            {/* ── Right: file + submit ────────────────────────── */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card radius="md" p="xl" h="100%">
                <Stack gap="md" justify="space-between" h="100%">
                  <div>
                    <Text size="sm" fw={500} mb={10}>
                      Arquivo de transcrição
                    </Text>

                    {file ? (
                      <Paper
                        p="md"
                        radius="md"
                        withBorder
                        style={{ borderColor: '#10B981', background: '#F0FDF4' }}
                      >
                        <Group justify="space-between">
                          <Group gap="sm">
                            <ThemeIcon size={32} radius="md" color="green" variant="light">
                              <IconFileText size={16} />
                            </ThemeIcon>
                            <div>
                              <Text size="sm" fw={600} c="green.8">{file.name}</Text>
                              <Text size="xs" c="dimmed">{(file.size / 1024).toFixed(1)} KB</Text>
                            </div>
                          </Group>
                          <Button
                            size="xs"
                            variant="subtle"
                            color="red"
                            radius="md"
                            leftSection={<IconX size={12} />}
                            onClick={() => setFile(null)}
                          >
                            Remover
                          </Button>
                        </Group>
                      </Paper>
                    ) : (
                      <Dropzone
                        onDrop={(files: FileWithPath[]) => setFile(files[0])}
                        accept={[
                          'text/plain',
                          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                        ]}
                        maxFiles={1}
                        radius="md"
                        styles={{
                          root: {
                            border: '2px dashed #CBD5E1',
                            background: '#F8FAFC',
                            transition: 'border-color 0.2s',
                          },
                        }}
                      >
                        <Center py="xl">
                          <Stack align="center" gap="sm">
                            <Dropzone.Accept>
                              <ThemeIcon size={48} radius="xl" color="green" variant="light">
                                <IconCheck size={24} />
                              </ThemeIcon>
                            </Dropzone.Accept>
                            <Dropzone.Reject>
                              <ThemeIcon size={48} radius="xl" color="red" variant="light">
                                <IconX size={24} />
                              </ThemeIcon>
                            </Dropzone.Reject>
                            <Dropzone.Idle>
                              <ThemeIcon size={48} radius="xl" color="gray" variant="light">
                                <IconFile size={24} />
                              </ThemeIcon>
                            </Dropzone.Idle>
                            <Text size="sm" c="dimmed" ta="center">
                              Arraste o arquivo aqui ou clique para selecionar
                            </Text>
                            <Text size="xs" c="dimmed">.txt ou .docx — máx. 10 MB</Text>
                          </Stack>
                        </Center>
                      </Dropzone>
                    )}
                  </div>

                  <Stack gap="md">
                    <Alert icon={<IconAlertCircle size={16} />} color="grape" variant="light" radius="md">
                      A análise será gerada pelo Claude AI. Você pode acompanhar o progresso após o envio.
                    </Alert>

                    <Button
                      type="submit"
                      size="md"
                      color="grape"
                      radius="md"
                      loading={loading}
                      leftSection={<IconUpload size={18} />}
                      fullWidth
                      disabled={!file}
                    >
                      Analisar Transcrição
                    </Button>
                  </Stack>
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>
        </form>
      ) : (
        <Stack gap="md">
          <AnalysisProgress
            leadId={leadIdTracking}
            clientId={clientIdTracking}
            transcriptionId={transcriptionId}
            onComplete={handleAnalysisComplete}
          />

          <Card radius="md" p="md">
            <Stack gap={4}>
              <Group gap="sm">
                <Text size="sm" c="dimmed">SDR:</Text>
                <Text size="sm" fw={600}>{sdrName}</Text>
              </Group>
              <Group gap="sm">
                <Text size="sm" c="dimmed">Arquivo:</Text>
                <Text size="sm" fw={600}>{file?.name}</Text>
              </Group>
            </Stack>
          </Card>

          <Button variant="light" color="gray" radius="md" onClick={reset}>
            Enviar outra transcrição
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
