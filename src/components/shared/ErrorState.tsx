import { AlertTriangle } from 'lucide-react'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

const ErrorState = ({
  message = 'Algo deu errado. Tente novamente.',
  onRetry,
}: ErrorStateProps) => (
  <div className="glass-card p-8 sm:p-12 flex flex-col items-center justify-center text-center">
    <div className="p-3 rounded-xl bg-destructive/10 mb-4">
      <AlertTriangle size={28} className="text-destructive" />
    </div>
    <h3 className="font-display text-base font-semibold mb-1">Erro</h3>
    <p className="text-sm text-muted-foreground max-w-xs mb-4">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="px-4 py-2.5 rounded-lg bg-secondary text-foreground font-medium text-sm hover:bg-secondary/80 transition-colors"
      >
        Tentar novamente
      </button>
    )}
  </div>
)

export default ErrorState
