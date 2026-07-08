import { useEffect, useState } from 'react';
import { Stepper, Paper, Title, Text, Stack, ThemeIcon, Group, Progress } from '@mantine/core';
import {
  IconRobot,
  IconMicrophone,
  IconBrain,
  IconFileSpreadsheet,
  IconCircleCheck,
} from '@tabler/icons-react';
import { getTranscription, getTranscriptions } from '../../api';
import type { Transcription } from '../../types';

const STEPS = [
  { label: 'Bot enviado', description: 'Aguardando entrar na reunião', icon: IconRobot },
  { label: 'Na reunião', description: 'Gravando e transcrevendo voz', icon: IconMicrophone },
  { label: 'Analisando', description: 'Claude AI processando transcrição', icon: IconBrain },
  { label: 'Formatando', description: 'Gerando documento e planilha', icon: IconFileSpreadsheet },
  { label: 'Concluído', description: 'Análise disponível', icon: IconCircleCheck },
];

interface AnalysisProgressProps {
  leadId: string;
  clientId: string;
  transcriptionId?: string;
  onComplete?: (transcription: Transcription) => void;
}

export default function AnalysisProgress({ leadId, clientId, transcriptionId, onComplete }: AnalysisProgressProps) {
  const [active, setActive] = useState(0);
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    // Simulate step progression while polling
    const stepTimer = setInterval(() => {
      setActive((prev) => {
        if (prev < 3) return prev + 1;
        return prev;
      });
    }, 8000);

    // Animate progress bar
    const pctTimer = setInterval(() => {
      setProgressPct((prev) => {
        if (prev < 90) return prev + 2;
        return prev;
      });
    }, 600);

    // Poll for completion — direto por ID se disponível, senão por leadId+clientId
    const pollTimer = setInterval(async () => {
      try {
        let found: Transcription | undefined;
        if (transcriptionId) {
          const t = await getTranscription(transcriptionId);
          const done = t.status === 'COMPLETED' || t.status === 'ERROR'
            || t.analysis?.status === 'COMPLETED' || t.analysis?.status === 'ERROR';
          if (done) found = t;
        } else {
          const list = await getTranscriptions(clientId);
          found = list.find(
            (t) => t.leadId === leadId && (t.status === 'COMPLETED' || t.status === 'ERROR'),
          );
        }
        if (found) {
          clearInterval(stepTimer);
          clearInterval(pctTimer);
          clearInterval(pollTimer);
          setActive(4);
          setProgressPct(100);
          onComplete?.(found);
        }
      } catch (err) {
        console.error('[AnalysisProgress] erro no polling:', err);
      }
    }, 5000);

    return () => {
      clearInterval(stepTimer);
      clearInterval(pctTimer);
      clearInterval(pollTimer);
    };
  }, [leadId, clientId, onComplete]);

  return (
    <Paper p="xl" radius="lg" withBorder>
      <Stack gap="lg">
        <div>
          <Title order={4} c="#1B2B5F">
            Processando análise
          </Title>
          <Text size="sm" c="dimmed" mt={4}>
            Lead ID: {leadId} — atualizando automaticamente...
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
          active={active}
          color="navy"
          size="sm"
          orientation="horizontal"
          styles={{
            stepIcon: { borderWidth: 2 },
            stepLabel: { fontSize: 12 },
            stepDescription: { fontSize: 11 },
          }}
        >
          {STEPS.map((step) => (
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

        {active < 4 && (
          <Group gap="xs">
            <Text size="xs" c="dimmed">
              {STEPS[active]?.description ?? ''}
            </Text>
          </Group>
        )}
      </Stack>
    </Paper>
  );
}
