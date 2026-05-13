import React from 'react'

const steps = [
  { key: 'PENDING', label: '待处理' },
  { key: 'IN_PROGRESS', label: '处理中' },
  { key: 'RESOLVED', label: '已解决' },
  { key: 'CLOSED', label: '已关闭' },
]

export default function StatusProgress({ current }: { current: string }) {
  const idx = steps.findIndex((s) => s.key === current)

  return (
    <div className="status-steps my-6">
      {steps.map((step, i) => {
        let stateClass = 'step-future'
        if (i < idx) stateClass = 'step-completed'
        else if (i === idx) stateClass = 'step-current'

        return (
          <React.Fragment key={step.key}>
            <div
              className={stateClass}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <div className="step-node">
                {i < idx ? '✓' : i + 1}
              </div>
              <span
                style={{
                  fontSize: 11,
                  color: i <= idx ? '#e4e7ee' : 'rgba(255,255,255,0.2)',
                  whiteSpace: 'nowrap',
                }}
              >
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`step-line ${
                  i < idx
                    ? 'step-completed'
                    : i === idx
                      ? 'step-current'
                      : 'step-future'
                }`}
              />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}
