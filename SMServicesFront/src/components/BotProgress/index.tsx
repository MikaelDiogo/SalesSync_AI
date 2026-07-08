import { useEffect, useState } from 'react';
import {
  Paper, Title, Text, Stack, ThemeIcon, Group, Progress,
  Stepper, Badge, Card, Divider, Loader,
} from '@mantine/core';
import {
  IconMicrophone, IconBrain, IconFileSpreadsheet,
  IconCircleCheck, IconWifi,
} from '@tabler/icons-react';
import { getTranscription, getTranscriptions } from '../../api';
import type { Transcription } from '../../types';

interface BotProgressProps {
  leadId: string;
  clientId: string;
  meetingUrl: string;
  sdrName: string;
  onComplete?: (transcription: Transcription) => void;
}

const ANALYSIS_STEPS = [
  { label: 'Transcrição capturada', description: 'Reunião encerrada, dados recebidos', icon: IconMicrophone },
  { label: 'Analisando com Claude', description: 'IA processando a transcrição', icon: IconBrain },
  { label: 'Gerando resultado', description: 'Formatando documento e planilha', icon: IconFileSpreadsheet },
  { label: 'Concluído', description: 'Análise disponível', icon: IconCircleCheck },
];

export default function BotProgress({ leadId, clientId, meetingUrl, sdrName, onComplete }: BotProgressProps) {
  const [phase, setPhase] = useState<1 | 2>(1);
  const [transcriptionId, setTranscriptionId] = useState<string | null>(null);
  const [analysisActive, setAnalysisActive] = useState(0);
  const [progressPct, setProgressPct] = useState(0);

  // Fase 1: poll a cada 15s até a transcrição aparecer no banco (meeting ended → webhook → DB)
  useEffect(() => {
    if (phase !== 1) return;
    const timer = setInterval(async () => {
      try {
        const list = await getTranscriptions(clientId);
        const found = list.find((t) => t.leadId === leadId);
        if (found) {
          setTranscriptionId(found.id);
          setPhase(2);
        }
      } catch { /* silent */ }
    }, 15000);
    return () => clearInterval(timer);
  }, [phase, leadId, clientId]);

  // Fase 2: anima steps + poll a cada 5s até análise completar
  useEffect(() => {
    if (phase !== 2 || !transcriptionId) return;

    const stepTimer = setInterval(() => {
      setAnalysisActive((prev) => (prev < 2 ? prev + 1 : prev));
    }, 6000);

    const pctTimer = setInterval(() => {
      setProgressPct((prev) => (prev < 90 ? prev + 3 : prev));
    }, 500);

    const pollTimer = setInterval(async () => {
      try {
        const t = await getTranscription(transcriptionId);
        const done =
          t.status === 'COMPLETED' || t.status === 'ERROR' ||
          t.analysis?.status === 'COMPLETED' || t.analysis?.status === 'ERROR';
        if (done) {
          clearInterval(stepTimer);
          clearInterval(pctTimer);
          clearInterval(pollTimer);
          setAnalysisActive(3);
          setProgressPct(100);
          onComplete?.(t);
        }
      } catch { /* silent */ }
    }, 5000);

    return () => {
      clearInterval(stepTimer);
      clearInterval(pctTimer);
      clearInterval(pollTimer);
    };
  }, [phase, transcriptionId, onComplete]);

  if (phase === 1) {
    return (
      <Paper p="xl" radius="lg" withBorder>
        <Stack gap="lg">
          <Group justify="space-between" align="flex-start">
            <div>
              <Title order={4} c="#1B2B5F">Bot na reunião</Title>
              <Text size="sm" c="dimmed" mt={4}>
                Lead #{leadId} — aguardando encerramento da reunião
              </Text>
            </div>
            <Badge size="lg" color="green" leftSection={<Loader size={10} color="green" />}>
              AO VIVO
            </Badge>
          </Group>

          <Card radius="md" p="lg" bg="#F0FDF4" style={{ border: '1px solid #86EFAC' }}>
            <Stack gap="md">
              <Group gap="sm" align="flex-start">
                <ThemeIcon size={44} radius="xl" color="green" variant="light">
                  <IconWifi size={24} />
                </ThemeIcon>
                <Stack gap={2}>
                  <Text size="sm" fw={600} c="green.8">Gravando e transcrevendo em tempo real</Text>
                  <Text size="xs" c="dimmed" style={{ wordBreak: 'break-all', maxWidth: 400 }}>
                    {meetingUrl}
                  </Text>
                </Stack>
              </Group>

              <Divider color="green.2" />

              <Group gap="xl">
                <div>
                  <Text size="xs" c="dimmed">SDR responsável</Text>
                  <Text size="sm" fw={600}>{sdrName}</Text>
                </div>
                <div>
                  <Text size="xs" c="dimmed">Lead ID</Text>
                  <Text size="sm" fw={600} ff="monospace">#{leadId}</Text>
                </div>
              </Group>
            </Stack>
          </Card>

          <Text size="xs" c="dimmed" ta="center">
            Quando a reunião encerrar, a análise iniciará automaticamente nesta página.
          </Text>
        </Stack>
      </Paper>
    );
  }

  return (
    <Paper p="xl" radius="lg" withBorder>
      <Stack gap="lg">
        <div>
          <Title order={4} c="#1B2B5F">Processando análise</Title>
          <Text size="sm" c="dimmed" mt={4}>
            Lead #{leadId} — reunião encerrada, analisando com Claude AI...
          </Text>
        </div>

        <Progress
          value={progressPct}
          animated={progressPct < 100}
          color={progressPct === 100 ? 'green' : 'navy'}
          size="md"
          radius="xl"
        />

        <Stepper
          active={analysisActive}
          color="navy"
          size="sm"
          styles={{
            stepIcon: { borderWidth: 2 },
            stepLabel: { fontSize: 12 },
            stepDescription: { fontSize: 11 },
          }}
        >
          {ANALYSIS_STEPS.map((step) => (
            <Stepper.Step
              key={step.label}
              label={step.label}
              description={step.description}
              icon={
                <ThemeIcon size={22} radius="xl" variant="transparent">
                  <step.icon size={14} />
                </ThemeIcon>
              }
            />
          ))}
        </Stepper>

        {analysisActive < 3 && (
          <Text size="xs" c="dimmed">
            {ANALYSIS_STEPS[analysisActive]?.description ?? ''}
          </Text>
        )}
      </Stack>
    </Paper>
  );
}
