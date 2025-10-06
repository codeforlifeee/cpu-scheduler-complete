const mongoose = require('mongoose');

const processSchema = new mongoose.Schema({
  id: String,
  name: String,
  arrivalTime: Number,
  burstTime: Number,
  priority: Number,
  color: String
});

const roomSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  password: {
    type: String,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  processes: [processSchema],
  algorithm: {
    type: String,
    enum: ['FCFS', 'SJF', 'SRTF', 'RR', 'Priority', 'MLFQ'],
    default: 'FCFS'
  },
  parameters: {
    timeQuantum: Number,
    agingTime: Number
  },
  results: {
    ganttChart: [{
      processId: String,
      processName: String,
      startTime: Number,
      endTime: Number,
      color: String
    }],
    processResults: [{
      processId: String,
      processName: String,
      arrivalTime: Number,
      burstTime: Number,
      finishTime: Number,
      turnaroundTime: Number,
      waitingTime: Number,
      responseTime: Number
    }],
    averages: {
      turnaroundTime: Number,
      waitingTime: Number,
      responseTime: Number
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Room', roomSchema);
