import jsPDF from 'jspdf'

export const exportToCSV = (results, processes) => {
  const csvContent = [
    ['Process Name', 'Arrival Time', 'Burst Time', 'Finish Time', 'Turnaround Time', 'Waiting Time', 'Response Time'],
    ...results.processResults.map(p => [
      p.processName,
      p.arrivalTime,
      p.burstTime,
      p.finishTime,
      p.turnaroundTime,
      p.waitingTime,
      p.responseTime
    ]),
    [],
    ['Average Metrics'],
    ['Average Turnaround Time', results.averages.turnaroundTime.toFixed(2)],
    ['Average Waiting Time', results.averages.waitingTime.toFixed(2)],
    ['Average Response Time', results.averages.responseTime.toFixed(2)]
  ]

  const csvString = csvContent.map(row => row.join(',')).join('\n')
  const blob = new Blob([csvString], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `cpu-scheduling-results-${new Date().toISOString().split('T')[0]}.csv`
  link.click()

  window.URL.revokeObjectURL(url)
}

export const exportToPDF = (results, processes) => {
  const doc = new jsPDF()

  doc.setFontSize(20)
  doc.text('CPU Scheduling Results', 20, 30)

  doc.setFontSize(12)
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 45)

  let yPos = 65
  doc.setFontSize(14)
  doc.text('Process Results:', 20, yPos)

  yPos += 15
  doc.setFontSize(10)

  // Table headers
  const headers = ['Process', 'AT', 'BT', 'FT', 'TAT', 'WT', 'RT']
  headers.forEach((header, i) => {
    doc.text(header, 20 + i * 25, yPos)
  })

  yPos += 10

  // Process data
  results.processResults.forEach((process) => {
    const data = [
      process.processName,
      process.arrivalTime.toString(),
      process.burstTime.toString(),
      process.finishTime.toString(),
      process.turnaroundTime.toString(),
      process.waitingTime.toString(),
      process.responseTime.toString()
    ]

    data.forEach((value, i) => {
      doc.text(value, 20 + i * 25, yPos)
    })

    yPos += 10
  })

  yPos += 20
  doc.setFontSize(14)
  doc.text('Average Metrics:', 20, yPos)

  yPos += 15
  doc.setFontSize(12)
  doc.text(`Average Turnaround Time: ${results.averages.turnaroundTime.toFixed(2)}`, 20, yPos)
  yPos += 10
  doc.text(`Average Waiting Time: ${results.averages.waitingTime.toFixed(2)}`, 20, yPos)
  yPos += 10
  doc.text(`Average Response Time: ${results.averages.responseTime.toFixed(2)}`, 20, yPos)

  doc.save(`cpu-scheduling-results-${new Date().toISOString().split('T')[0]}.pdf`)
}
