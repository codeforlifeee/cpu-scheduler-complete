import React, { useState } from 'react'
import { Plus, Trash2, Edit3 } from 'lucide-react'

const ProcessManager = ({ processes, onProcessesChange }) => {
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProcess, setEditingProcess] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    arrivalTime: 0,
    burstTime: 1,
    priority: 1
  })

  const colors = [
    '#ef4444', '#f97316', '#eab308', '#22c55e',
    '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4'
  ]

  const handleSubmit = (e) => {
    e.preventDefault()

    const newProcess = {
      id: editingProcess ? editingProcess.id : Date.now().toString(),
      ...formData,
      arrivalTime: parseInt(formData.arrivalTime),
      burstTime: parseInt(formData.burstTime),
      priority: parseInt(formData.priority),
      color: editingProcess ? editingProcess.color : colors[processes.length % colors.length]
    }

    let updatedProcesses
    if (editingProcess) {
      updatedProcesses = processes.map(p => p.id === editingProcess.id ? newProcess : p)
    } else {
      updatedProcesses = [...processes, newProcess]
    }

    onProcessesChange(updatedProcesses)
    resetForm()
  }

  const handleEdit = (process) => {
    setEditingProcess(process)
    setFormData({
      name: process.name,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      priority: process.priority
    })
    setShowAddModal(true)
  }

  const handleDelete = (processId) => {
    const updatedProcesses = processes.filter(p => p.id !== processId)
    onProcessesChange(updatedProcesses)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      arrivalTime: 0,
      burstTime: 1,
      priority: 1
    })
    setEditingProcess(null)
    setShowAddModal(false)
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="card">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Process Management
          </h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Process</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        {processes.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              No processes added yet. Add your first process to get started!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Process</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Arrival</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Burst</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Priority</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {processes.map((process) => (
                  <tr key={process.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: process.color }}
                        />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {process.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                      {process.arrivalTime}
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                      {process.burstTime}
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                      {process.priority}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(process)}
                          className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(process.id)}
                          className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Process Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {editingProcess ? 'Edit Process' : 'Add New Process'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Process Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    className="input-field"
                    placeholder="e.g., P1"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Arrival Time
                    </label>
                    <input
                      type="number"
                      name="arrivalTime"
                      className="input-field"
                      min="0"
                      value={formData.arrivalTime}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Burst Time
                    </label>
                    <input
                      type="number"
                      name="burstTime"
                      className="input-field"
                      min="1"
                      value={formData.burstTime}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Priority
                    </label>
                    <input
                      type="number"
                      name="priority"
                      className="input-field"
                      min="1"
                      value={formData.priority}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    {editingProcess ? 'Update' : 'Add'} Process
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProcessManager
