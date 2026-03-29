import { cn } from '@/lib/utils'

type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'in_progress' | 'no_show'
type OrderStatus = 'awaiting_payment' | 'paid' | 'preparing' | 'ready' | 'delivered' | 'cancelled'
type GeneralStatus = 'ativo' | 'inativo' | 'concluído' | 'em andamento' | 'aguardando'

type StatusType = AppointmentStatus | OrderStatus | GeneralStatus

const statusStyles: Record<string, string> = {
  pending: 'bg-muted text-muted-foreground',
  confirmed: 'bg-primary/20 text-primary',
  completed: 'bg-success/20 text-success',
  cancelled: 'bg-destructive/10 text-destructive',
  in_progress: 'bg-primary/20 text-primary',
  no_show: 'bg-destructive/10 text-destructive',
  awaiting_payment: 'bg-muted text-muted-foreground',
  paid: 'bg-success/20 text-success',
  preparing: 'bg-info/20 text-info',
  ready: 'bg-info/20 text-info',
  delivered: 'bg-success/20 text-success',
  ativo: 'bg-success/20 text-success',
  inativo: 'bg-muted text-muted-foreground',
  'concluído': 'bg-success/20 text-success',
  'em andamento': 'bg-primary/20 text-primary',
  'aguardando': 'bg-muted text-muted-foreground',
}

const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
  in_progress: 'Em andamento',
  no_show: 'Faltou',
  awaiting_payment: 'Aguardando pagamento',
  paid: 'Pago',
  preparing: 'Preparando',
  ready: 'Pronto',
  delivered: 'Entregue',
  ativo: 'Ativo',
  inativo: 'Inativo',
  'concluído': 'Concluído',
  'em andamento': 'Em andamento',
  'aguardando': 'Aguardando',
}

interface StatusBadgeProps {
  status: StatusType
  className?: string
}

const StatusBadge = ({ status, className }: StatusBadgeProps) => (
  <span
    className={cn(
      'text-xs px-2 py-1 rounded-full font-medium',
      statusStyles[status] || 'bg-muted text-muted-foreground',
      className
    )}
  >
    {statusLabels[status] || status}
  </span>
)

export default StatusBadge
