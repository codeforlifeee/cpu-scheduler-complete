import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useRoomStore } from '../context/roomStore'
import { useAuthStore } from '../context/authStore'
import ProcessManager from '../components/ProcessManager'
import AlgorithmSelector from '../components/AlgorithmSelector'
import GanttChart from '../components/GanttChart'
import ResultsPanel from '../components/ResultsPanel'
import { scheduleProcesses } from '../utils/schedulingAlgorithms'
import toast from 'react-hot-toast'

const Visualizer = () => {
  const { roomId } = useParams()
  const { token } = useAuthStore()
  const {
    currentRoom,
    processes,
    algorithm,
    parameters,
    results,
    isSimulating,
    socket,
    connectSocket,
    joinRoom,
    updateProcesses,
    updateAlgorithm,
    updateResults,
    startSimulation,
    stopSimulation,
    leaveRoom
  } = useRoomStore()

  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    // Connect socket if not connected
    if (!socket && token) {
      connectSocket(token)
    }

    // Join room if roomId provided
    if (roomId && !currentRoom) {
      joinRoom(roomId)
    }

    return () => {
      if (!roomId) {
        leaveRoom()
      }
    }
  }, [roomId, token, socket, currentRoom])

  const handleRunSimulation = () => {
    if (processes.length === 0) {
      toast.error('Please add at least one process')
      return
    }

    try {
      const simulationResults = scheduleProcesses(processes, algorithm, parameters)
      updateResults(simulationResults)
      setIsPlaying(true)
      startSimulation()
      toast.success('Simulation completed!')
    } catch (error) {
      toast.error('Simulation failed: ' + error.message)
    }
  }

  const handleStopSimulation = () => {
    setIsPlaying(false)
    stopSimulation()
  }

  const handleProcessesChange = (newProcesses) => {
    updateProcesses(newProcesses)
  }

  const handleAlgorithmChange = (newAlgorithm, newParameters) => {
    updateAlgorithm(newAlgorithm, newParameters)
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            CPU Scheduling Visualizer
          </h1>
          {currentRoom && (
            <p className="text-gray-600 dark:text-gray-400">
              Room: {currentRoom.name} (ID: {currentRoom.roomId})
            </p>
          )}
        </div>

        <div className="flex space-x-3">
          <button
            onClick={handleRunSimulation}
            disabled={isSimulating || processes.length === 0}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Run Simulation
          </button>

          {isPlaying && (
            <button
              onClick={handleStopSimulation}
              className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Stop
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Panel - Process Management */}
        <div className="lg:col-span-2 space-y-6">
          <ProcessManager
            processes={processes}
            onProcessesChange={handleProcessesChange}
          />

          <AlgorithmSelector
            selectedAlgorithm={algorithm}
            parameters={parameters}
            onAlgorithmChange={handleAlgorithmChange}
          />

          {results && (
            <GanttChart
              results={results}
              isPlaying={isPlaying}
            />
          )}
        </div>

        {/* Right Panel - Results */}
        <div className="space-y-6">
          <ResultsPanel
            results={results}
            processes={processes}
          />
        </div>
      </div>
    </div>
  )
}

export default Visualizer
