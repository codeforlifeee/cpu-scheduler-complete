import React from 'react'
import { BarChart3, Download, FileText } from 'lucide-react'
import { exportToCSV, exportToPDF } from '../utils/exportUtils'

const ResultsPanel = ({ results, processes }) => {
  const handleExportCSV = () => {
    if (results) {
      exportToCSV(results, processes)
    }
  }

  const handleExportPDF = () => {
    if (results) {
      exportToPDF(results, processes)
    }
  }

  if (!results) {
    return (
      <div className="card">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Results
            </h2>
          </div>
        </div>
        <div className="p-6 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            Run simulation to see detailed results
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Average Metrics */}
      <div className="card">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Average Metrics
              </h2>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={handleExportCSV}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                title="Export to CSV"
              >
                <FileText className="w-4 h-4" />
              </button>
              <button
                onClick={handleExportPDF}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                title="Export to PDF"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">
                Average Turnaround Time
              </h3>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {results.averages.turnaroundTime.toFixed(2)}
              </p>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-green-800 dark:text-green-300 mb-1">
                Average Waiting Time
              </h3>
              <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                {results.averages.waitingTime.toFixed(2)}
              </p>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-purple-800 dark:text-purple-300 mb-1">
                Average Response Time
              </h3>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                {results.averages.responseTime.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Process Details */}
      <div className="card">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Process Details
          </h3>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 font-medium text-gray-700 dark:text-gray-300">Process</th>
                  <th className="text-left py-2 font-medium text-gray-700 dark:text-gray-300">AT</th>
                  <th className="text-left py-2 font-medium text-gray-700 dark:text-gray-300">BT</th>
                  <th className="text-left py-2 font-medium text-gray-700 dark:text-gray-300">FT</th>
                  <th className="text-left py-2 font-medium text-gray-700 dark:text-gray-300">TAT</th>
                  <th className="text-left py-2 font-medium text-gray-700 dark:text-gray-300">WT</th>
                  <th className="text-left py-2 font-medium text-gray-700 dark:text-gray-300">RT</th>
                </tr>
              </thead>
              <tbody>
                {results.processResults.map((process) => (
                  <tr key={process.processId} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 font-medium text-gray-900 dark:text-white">
                      {process.processName}
                    </td>
                    <td className="py-2 text-gray-700 dark:text-gray-300">
                      {process.arrivalTime}
                    </td>
                    <td className="py-2 text-gray-700 dark:text-gray-300">
                      {process.burstTime}
                    </td>
                    <td className="py-2 text-gray-700 dark:text-gray-300">
                      {process.finishTime}
                    </td>
                    <td className="py-2 text-gray-700 dark:text-gray-300">
                      {process.turnaroundTime}
                    </td>
                    <td className="py-2 text-gray-700 dark:text-gray-300">
                      {process.waitingTime}
                    </td>
                    <td className="py-2 text-gray-700 dark:text-gray-300">
                      {process.responseTime}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            <p>AT = Arrival Time, BT = Burst Time, FT = Finish Time</p>
            <p>TAT = Turnaround Time, WT = Waiting Time, RT = Response Time</p>
          </div>
        </div>
      </div>

      {/* Algorithm Info */}
      <div className="card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Algorithm Information
          </h3>
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <p><strong>Turnaround Time:</strong> Time from arrival to completion</p>
            <p><strong>Waiting Time:</strong> Time spent in ready queue</p>
            <p><strong>Response Time:</strong> Time from arrival to first execution</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResultsPanel
