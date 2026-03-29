import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoadingSpinnerProps {
  size?: number
  className?: string
  text?: string
  fullPage?: boolean
}

const LoadingSpinner = ({ size = 24, className, text, fullPage }: LoadingSpinnerProps) => {
  const content = (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <Loader2 size={size} className="animate-spin text-primary" />
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
    </div>
  )

  if (fullPage) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        {content}
      </div>
    )
  }

  return content
}

export default LoadingSpinner
