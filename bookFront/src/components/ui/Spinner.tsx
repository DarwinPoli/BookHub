import { Loader2 } from 'lucide-react'
import { clsx } from 'clsx'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-10 h-10',
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <Loader2 className={clsx('animate-spin text-accent', sizes[size], className)} />
  )
}
