import { useEffect, useRef } from 'react'
import Chart from 'chart.js/auto'

export default function PositionChart({ days, lines }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || days.length === 0) {
      return undefined
    }

    const chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: days,
        datasets: Object.entries(lines).map(([keyword, positions]) => ({
          label: keyword,
          data: positions,
          tension: 0.25,
        })),
      },
      options: {
        maintainAspectRatio: false,
        // #1 belongs at the top
        scales: {
          y: {
            reverse: true,
            min: 1,
            ticks: { precision: 0 },
          },
        },
      },
    })

    return () => {
      chart.destroy()
    }
  }, [days, lines])

  return (
    <div className="chart">
      <canvas ref={canvasRef} />
    </div>
  )
}
