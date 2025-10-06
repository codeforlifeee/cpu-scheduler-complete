import React from 'react'
import { Settings } from 'lucide-react'

const AlgorithmSelector = ({ selectedAlgorithm, parameters, onAlgorithmChange }) => {
  const algorithms = [
    {
      id: 'FCFS',
      name: 'First Come First Served',
      description: 'Non-preemptive scheduling based on arrival time',
      requiresTimeQuantum: false
    },
    {
      id: 'SJF',
      name: 'Shortest Job First',
      description: 'Non-preemptive scheduling based on burst time',
      requiresTimeQuantum: false
    },
    {
      id: 'SRTF',
      name: 'Shortest Remaining Time First',
      description: 'Preemptive version of SJF',
      requiresTimeQuantum: false
    },
    {
      id: 'RR',
      name: 'Round Robin',
      description: 'Preemptive scheduling with fixed time quantum',
      requiresTimeQuantum: true
    },
    {
      id: 'Priority',
      name: 'Priority Scheduling',
      description: 'Non-preemptive scheduling based on priority',
      requiresTimeQuantum: false
    }
  ]

  const handleAlgorithmChange = (algorithmId) => {
    const algorithm = algorithms.find(alg => alg.id === algorithmId)
    const newParameters = algorithm.requiresTimeQuantum 
      ? { timeQuantum: parameters.timeQuantum || 4 }
      : {}

    onAlgorithmChange(algorithmId, newParameters)
  }

  const handleParameterChange = (param, value) => {
    onAlgorithmChange(selectedAlgorithm, {
      ...parameters,
      [param]: parseInt(value)
    })
  }

  const selectedAlgorithmData = algorithms.find(alg => alg.id === selectedAlgorithm)

  return (
    <div className="card">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Algorithm Selection
          </h2>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-4">
          {/* Algorithm Grid */}
          <div className="grid md:grid-cols-2 gap-3">
            {algorithms.map((algorithm) => (
              <button
                key={algorithm.id}
                onClick={() => handleAlgorithmChange(algorithm.id)}
                className={`p-4 rounded-lg border-2 text-left transition-colors duration-200 ${
                  selectedAlgorithm === algorithm.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                  {algorithm.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {algorithm.description}
                </p>
              </button>
            ))}
          </div>

          {/* Algorithm Parameters */}
          {selectedAlgorithmData && (
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white mb-3">
                Selected: {selectedAlgorithmData.name}
              </h3>

              {selectedAlgorithmData.requiresTimeQuantum && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Time Quantum
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={parameters.timeQuantum || 4}
                    onChange={(e) => handleParameterChange('timeQuantum', e.target.value)}
                    className="input-field max-w-24"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Time slice for each process execution
                  </p>
                </div>
              )}

              <p className="text-sm text-gray-600 dark:text-gray-400">
                {selectedAlgorithmData.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AlgorithmSelector
