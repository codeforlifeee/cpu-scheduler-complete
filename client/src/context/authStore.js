import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

// Configure axios defaults
axios.defaults.baseURL = API_URL

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isDarkMode: false,
      isLoading: false,

      setUser: (user) => set({ user }),
      setToken: (token) => {
        set({ token })
        if (token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
          delete axios.defaults.headers.common['Authorization']
        }
      },

      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

      setLoading: (loading) => set({ isLoading: loading }),

      login: async (credentials) => {
        set({ isLoading: true })
        try {
          const response = await axios.post('/api/auth/login', credentials)
          const { token, user } = response.data

          get().setToken(token)
          set({ user })

          return { success: true, message: response.data.message }
        } catch (error) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Login failed' 
          }
        } finally {
          set({ isLoading: false })
        }
      },

      register: async (userData) => {
        set({ isLoading: true })
        try {
          console.log('Registering user with data:', userData); // Log userData for debugging
          const response = await axios.post('/api/auth/register', userData)
          return { 
            success: true, 
            message: response.data.message,
            userId: response.data.userId 
          }
        } catch (error) {
          console.error('Error during registration:', error.response?.data); // Log server response for debugging
          return { 
            success: false, 
            message: error.response?.data?.message || 'Registration failed' 
          }
        } finally {
          set({ isLoading: false })
        }
      },

      verifyEmail: async (userId, otp) => {
        set({ isLoading: true })
        try {
          const response = await axios.post('/api/auth/verify-email', { userId, otp })
          const { token, user } = response.data

          get().setToken(token)
          set({ user })

          return { success: true, message: response.data.message }
        } catch (error) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Verification failed' 
          }
        } finally {
          set({ isLoading: false })
        }
      },

      forgotPassword: async (email) => {
        set({ isLoading: true })
        try {
          const response = await axios.post('/api/auth/forgot-password', { email })
          return { 
            success: true, 
            message: response.data.message,
            userId: response.data.userId 
          }
        } catch (error) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Request failed' 
          }
        } finally {
          set({ isLoading: false })
        }
      },

      resetPassword: async (userId, otp, newPassword) => {
        set({ isLoading: true })
        try {
          const response = await axios.post('/api/auth/reset-password', { 
            userId, otp, newPassword 
          })
          return { success: true, message: response.data.message }
        } catch (error) {
          return { 
            success: false, 
            message: error.response?.data?.message || 'Password reset failed' 
          }
        } finally {
          set({ isLoading: false })
        }
      },

      logout: () => {
        get().setToken(null)
        set({ user: null })
      },

      // Initialize token on app start
      init: () => {
        const { token } = get()
        if (token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token, 
        isDarkMode: state.isDarkMode 
      }),
    }
  )
)

// Initialize token on store creation
useAuthStore.getState().init()

export { useAuthStore }
