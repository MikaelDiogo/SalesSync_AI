import { Badge } from '@mantine/core';
import type { AnalysisStatus } from '../../types';

const CONFIG: Record<AnalysisStatus, { color: string; label: string }> = {
  PENDING: { color: 'yellow', label: 'Pendente' },
  PROCESSING: { color: 'blue', label: 'Processando' },
  COMPLETED: { color: 'green', label: 'Concluído' },
  ERROR: { color: 'red', label: 'Erro' },
};

interface StatusBadgeProps {
  status: AnalysisStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { color, label } = CONFIG[status] ?? { color: 'gray', label: status };
  return (
    <Badge color={color} variant="light" size="sm" radius="sm">
      {label}
    </Badge>
  );
}
