// CPU Scheduling Algorithms Implementation
export const scheduleProcesses = (processes, algorithm, parameters = {}) => {
  if (!processes || processes.length === 0) {
    throw new Error('No processes to schedule')
  }

  const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime)

  switch (algorithm) {
    case 'FCFS':
      return fcfsScheduling(sortedProcesses)
    case 'SJF':
      return sjfScheduling(sortedProcesses)
    case 'SRTF':
      return srtfScheduling(sortedProcesses)
    case 'RR':
      return roundRobinScheduling(sortedProcesses, parameters.timeQuantum || 4)
    case 'Priority':
      return priorityScheduling(sortedProcesses)
    default:
      throw new Error(`Unsupported algorithm: ${algorithm}`)
  }
}

const fcfsScheduling = (processes) => {
  const ganttChart = []
  const processResults = []
  let currentTime = 0

  processes.forEach((process) => {
    if (currentTime < process.arrivalTime) {
      currentTime = process.arrivalTime
    }

    const startTime = currentTime
    const finishTime = currentTime + process.burstTime
    const turnaroundTime = finishTime - process.arrivalTime
    const waitingTime = turnaroundTime - process.burstTime
    const responseTime = startTime - process.arrivalTime

    ganttChart.push({
      processId: process.id,
      processName: process.name,
      startTime,
      endTime: finishTime,
      color: process.color
    })

    processResults.push({
      processId: process.id,
      processName: process.name,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      finishTime,
      turnaroundTime,
      waitingTime,
      responseTime
    })

    currentTime = finishTime
  })

  return calculateAverages(ganttChart, processResults)
}

const sjfScheduling = (processes) => {
  const ganttChart = []
  const processResults = []
  const readyQueue = []
  let currentTime = 0
  let processIndex = 0

  while (processIndex < processes.length || readyQueue.length > 0) {
    while (processIndex < processes.length && processes[processIndex].arrivalTime <= currentTime) {
      readyQueue.push(processes[processIndex])
      processIndex++
    }

    if (readyQueue.length === 0) {
      if (processIndex < processes.length) {
        currentTime = processes[processIndex].arrivalTime
      }
      continue
    }

    readyQueue.sort((a, b) => a.burstTime - b.burstTime)
    const process = readyQueue.shift()

    const startTime = currentTime
    const finishTime = currentTime + process.burstTime
    const turnaroundTime = finishTime - process.arrivalTime
    const waitingTime = turnaroundTime - process.burstTime
    const responseTime = startTime - process.arrivalTime

    ganttChart.push({
      processId: process.id,
      processName: process.name,
      startTime,
      endTime: finishTime,
      color: process.color
    })

    processResults.push({
      processId: process.id,
      processName: process.name,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      finishTime,
      turnaroundTime,
      waitingTime,
      responseTime
    })

    currentTime = finishTime
  }

  return calculateAverages(ganttChart, processResults)
}

const srtfScheduling = (processes) => {
  const ganttChart = []
  const processResults = []
  let currentTime = 0

  const processInfo = processes.reduce((acc, process) => {
    acc[process.id] = {
      ...process,
      remainingTime: process.burstTime,
      responseTime: -1
    }
    return acc
  }, {})

  const readyQueue = []
  let processIndex = 0

  while (processIndex < processes.length || readyQueue.length > 0) {
    while (processIndex < processes.length && processes[processIndex].arrivalTime <= currentTime) {
      readyQueue.push(processes[processIndex].id)
      processIndex++
    }

    if (readyQueue.length === 0) {
      if (processIndex < processes.length) {
        currentTime = processes[processIndex].arrivalTime
      }
      continue
    }

    let shortestProcessId = readyQueue[0]
    readyQueue.forEach(id => {
      if (processInfo[id].remainingTime < processInfo[shortestProcessId].remainingTime) {
        shortestProcessId = id
      }
    })

    const process = processInfo[shortestProcessId]

    if (process.responseTime === -1) {
      process.responseTime = currentTime - process.arrivalTime
    }

    const executeTime = Math.min(1, process.remainingTime)

    ganttChart.push({
      processId: process.id,
      processName: process.name,
      startTime: currentTime,
      endTime: currentTime + executeTime,
      color: process.color
    })

    process.remainingTime -= executeTime
    currentTime += executeTime

    if (process.remainingTime === 0) {
      const finishTime = currentTime
      const turnaroundTime = finishTime - process.arrivalTime
      const waitingTime = turnaroundTime - process.burstTime

      processResults.push({
        processId: process.id,
        processName: process.name,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        finishTime,
        turnaroundTime,
        waitingTime,
        responseTime: process.responseTime
      })

      readyQueue.splice(readyQueue.indexOf(shortestProcessId), 1)
    }
  }

  return calculateAverages(mergeGanttEntries(ganttChart), processResults)
}

const roundRobinScheduling = (processes, timeQuantum) => {
  const ganttChart = []
  const processResults = []
  const readyQueue = []
  let currentTime = 0
  let processIndex = 0

  const processInfo = processes.reduce((acc, process) => {
    acc[process.id] = {
      ...process,
      remainingTime: process.burstTime,
      responseTime: -1
    }
    return acc
  }, {})

  while (processIndex < processes.length || readyQueue.length > 0) {
    while (processIndex < processes.length && processes[processIndex].arrivalTime <= currentTime) {
      readyQueue.push(processes[processIndex].id)
      processIndex++
    }

    if (readyQueue.length === 0) {
      if (processIndex < processes.length) {
        currentTime = processes[processIndex].arrivalTime
      }
      continue
    }

    const processId = readyQueue.shift()
    const process = processInfo[processId]

    if (process.responseTime === -1) {
      process.responseTime = currentTime - process.arrivalTime
    }

    const executeTime = Math.min(timeQuantum, process.remainingTime)

    ganttChart.push({
      processId: process.id,
      processName: process.name,
      startTime: currentTime,
      endTime: currentTime + executeTime,
      color: process.color
    })

    process.remainingTime -= executeTime
    currentTime += executeTime

    while (processIndex < processes.length && processes[processIndex].arrivalTime <= currentTime) {
      readyQueue.push(processes[processIndex].id)
      processIndex++
    }

    if (process.remainingTime > 0) {
      readyQueue.push(processId)
    } else {
      const finishTime = currentTime
      const turnaroundTime = finishTime - process.arrivalTime
      const waitingTime = turnaroundTime - process.burstTime

      processResults.push({
        processId: process.id,
        processName: process.name,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        finishTime,
        turnaroundTime,
        waitingTime,
        responseTime: process.responseTime
      })
    }
  }

  return calculateAverages(ganttChart, processResults)
}

const priorityScheduling = (processes) => {
  const ganttChart = []
  const processResults = []
  const readyQueue = []
  let currentTime = 0
  let processIndex = 0

  while (processIndex < processes.length || readyQueue.length > 0) {
    while (processIndex < processes.length && processes[processIndex].arrivalTime <= currentTime) {
      readyQueue.push(processes[processIndex])
      processIndex++
    }

    if (readyQueue.length === 0) {
      if (processIndex < processes.length) {
        currentTime = processes[processIndex].arrivalTime
      }
      continue
    }

    readyQueue.sort((a, b) => a.priority - b.priority)
    const process = readyQueue.shift()

    const startTime = currentTime
    const finishTime = currentTime + process.burstTime
    const turnaroundTime = finishTime - process.arrivalTime
    const waitingTime = turnaroundTime - process.burstTime
    const responseTime = startTime - process.arrivalTime

    ganttChart.push({
      processId: process.id,
      processName: process.name,
      startTime,
      endTime: finishTime,
      color: process.color
    })

    processResults.push({
      processId: process.id,
      processName: process.name,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      finishTime,
      turnaroundTime,
      waitingTime,
      responseTime
    })

    currentTime = finishTime
  }

  return calculateAverages(ganttChart, processResults)
}

const mergeGanttEntries = (ganttChart) => {
  if (ganttChart.length === 0) return ganttChart

  const merged = [ganttChart[0]]

  for (let i = 1; i < ganttChart.length; i++) {
    const current = ganttChart[i]
    const last = merged[merged.length - 1]

    if (current.processId === last.processId && current.startTime === last.endTime) {
      last.endTime = current.endTime
    } else {
      merged.push(current)
    }
  }

  return merged
}

const calculateAverages = (ganttChart, processResults) => {
  const totalProcesses = processResults.length

  const averages = {
    turnaroundTime: processResults.reduce((sum, p) => sum + p.turnaroundTime, 0) / totalProcesses,
    waitingTime: processResults.reduce((sum, p) => sum + p.waitingTime, 0) / totalProcesses,
    responseTime: processResults.reduce((sum, p) => sum + p.responseTime, 0) / totalProcesses
  }

  return {
    ganttChart,
    processResults,
    averages
  }
}
