import { type LucideIcon, Inbox } from 'lucide-react'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  subtitle?: string
  action?: {
    label: string
    onClick: () => void
  }
}

const EmptyState = ({
  icon: Icon = Inbox,
  title,
  subtitle,
  action,
}: EmptyStateProps) => (
  <div className="glass-card p-8 sm:p-12 flex flex-col items-center justify-center text-center">
    <div className="p-3 rounded-xl bg-primary/10 mb-4">
      <Icon size={28} className="text-primary" />
    </div>
    <h3 className="font-display text-base font-semibold mb-1">{title}</h3>
    {subtitle && (
      <p className="text-sm text-muted-foreground max-w-xs">{subtitle}</p>
    )}
    {action && (
      <button
        onClick={action.onClick}
        className="mt-4 px-4 py-2.5 rounded-lg gold-gradient text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
      >
        {action.label}
      </button>
    )}
  </div>
)

export default EmptyState
