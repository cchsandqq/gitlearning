import { clsx } from 'clsx'

export default function GlassPanel({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('glass-panel', className)} {...props}>
      {children}
    </div>
  )
}
