import React from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../context/authStore'
import { PlayCircle, Users, BarChart3, Download, Clock, Cpu } from 'lucide-react'

const Home = () => {
  const { user } = useAuthStore()

  const features = [
    {
      icon: <Cpu className="w-6 h-6" />,
      title: "Multiple Algorithms",
      description: "Support for FCFS, SJF, SRTF, Round Robin, Priority scheduling algorithms"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Gantt Chart Visualization",
      description: "Interactive timeline showing process execution with detailed metrics"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Collaborative Rooms",
      description: "Create and join rooms for real-time collaborative algorithm analysis"
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Performance Metrics",
      description: "Calculate turnaround time, waiting time, and response time with averages"
    },
    {
      icon: <Download className="w-6 h-6" />,
      title: "Export Results",
      description: "Export simulation results to CSV or PDF format for documentation"
    },
    {
      icon: <PlayCircle className="w-6 h-6" />,
      title: "Real-time Sync",
      description: "Live synchronization of processes and simulation across all participants"
    }
  ]

  return (
    <div className="animate-fade-in">
      <section className="text-center py-16 md:py-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            CPU Scheduling
            <span className="text-primary-600 dark:text-primary-400"> Visualizer</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Interactive platform for learning and visualizing CPU scheduling algorithms 
            with real-time collaboration and comprehensive performance analysis.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <>
                <Link to="/dashboard" className="btn-primary text-lg px-8 py-3">
                  Go to Dashboard
                </Link>
                <Link to="/visualizer" className="btn-secondary text-lg px-8 py-3">
                  Start Visualizing
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary text-lg px-8 py-3">
                  Get Started Free
                </Link>
                <Link to="/login" className="btn-secondary text-lg px-8 py-3">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Powerful Features
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Everything you need to understand and analyze CPU scheduling algorithms
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card p-6 hover:shadow-lg transition-shadow duration-300">
                <div className="text-primary-600 dark:text-primary-400 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary-600 dark:bg-primary-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Start Learning?
          </h2>
          <p className="text-primary-100 mb-8 text-lg">
            Join thousands of students and educators using our platform to master CPU scheduling algorithms
          </p>

          {!user && (
            <Link to="/register" className="bg-white text-primary-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors duration-200 inline-block">
              Create Free Account
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}

export default Home
