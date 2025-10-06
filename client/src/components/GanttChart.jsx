import React, { useEffect, useState } from 'react'
import { Clock, Play } from 'lucide-react'

const GanttChart = ({ results, isPlaying }) => {
  const [currentTime, setCurrentTime] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (isPlaying && results) {
      setIsAnimating(true)
      setCurrentTime(0)

      const maxTime = Math.max(...results.ganttChart.map(item => item.endTime))
      const interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= maxTime) {
            setIsAnimating(false)
            return maxTime
          }
          return prev + 0.1
        })
      }, 100)

      return () => clearInterval(interval)
    }
  }, [isPlaying, results])

  if (!results || !results.ganttChart) {
    return (
      <div className="card">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Gantt Chart
            </h2>
          </div>
        </div>
        <div className="p-6 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            Run simulation to see the Gantt chart
          </p>
        </div>
      </div>
    )
  }

  const maxTime = Math.max(...results.ganttChart.map(item => item.endTime))

  return (
    <div className="card">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Gantt Chart
            </h2>
          </div>

          {isAnimating && (
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <Play className="w-4 h-4" />
              <span>Time: {currentTime.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Timeline */}
        <div className="mb-6">
          <div className="relative">
            {/* Time markers */}
            <div className="flex justify-between mb-2">
              {Array.from({ length: maxTime + 1 }, (_, i) => (
                <span key={i} className="text-xs text-gray-500 dark:text-gray-400">
                  {i}
                </span>
              ))}
            </div>

            {/* Gantt bars */}
            <div className="relative bg-gray-100 dark:bg-gray-700 rounded-lg p-4 min-h-[200px]">
              {results.ganttChart.map((item, index) => {
                const left = (item.startTime / maxTime) * 100
                const width = ((item.endTime - item.startTime) / maxTime) * 100
                const shouldShow = !isAnimating || currentTime >= item.startTime
                const partialWidth = isAnimating && currentTime < item.endTime 
                  ? ((Math.min(currentTime, item.endTime) - item.startTime) / maxTime) * 100
                  : width

                return (
                  <div
                    key={index}
                    className="absolute transition-all duration-300 ease-out"
                    style={{
                      left: `${left}%`,
                      top: `${20 + (index % 5) * 30}px`,
                      width: shouldShow ? `${partialWidth}%` : '0%',
                      height: '24px',
                      backgroundColor: item.color,
                      opacity: shouldShow ? 1 : 0.3
                    }}
                  >
                    <div className="h-full flex items-center justify-center text-white text-xs font-medium rounded">
                      {shouldShow && partialWidth > 5 && item.processName}
                    </div>

                    {/* Time labels */}
                    <div className="absolute -bottom-6 left-0 text-xs text-gray-500 dark:text-gray-400">
                      {item.startTime}
                    </div>
                    <div className="absolute -bottom-6 -right-2 text-xs text-gray-500 dark:text-gray-400">
                      {item.endTime}
                    </div>
                  </div>
                )
              })}

              {/* Current time indicator */}
              {isAnimating && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                  style={{
                    left: `${(currentTime / maxTime) * 100}%`,
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Process Legend */}
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Process Legend
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...new Set(results.ganttChart.map(item => item.processName))].map((processName) => {
              const processColor = results.ganttChart.find(item => item.processName === processName)?.color
              return (
                <div key={processName} className="flex items-center space-x-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: processColor }}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {processName}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default GanttChart
