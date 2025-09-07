import { useState, useEffect } from 'react'

export const useMockAuth = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Simulate getting user from localStorage
    const savedUser = localStorage.getItem('mockUser')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (error) {
        console.error('Error parsing saved user:', error)
      }
    }
    setLoading(false)
  }, [])

  const signIn = async (email, password) => {
    setLoading(true)
    setError(null)
    
    try {
      // Mock user creation
      const mockUser = {
        id: `user_${Date.now()}`,
        email,
        user_metadata: {
          full_name: email.split('@')[0]
        }
      }
      
      localStorage.setItem('mockUser', JSON.stringify(mockUser))
      setUser(mockUser)
      setLoading(false)
      return { user: mockUser, error: null }
    } catch (error) {
      setError(error.message)
      setLoading(false)
      return { user: null, error }
    }
  }

  const signUp = async (email, password, userData = {}) => {
    setLoading(true)
    setError(null)
    
    try {
      // Mock user creation
      const mockUser = {
        id: `user_${Date.now()}`,
        email,
        user_metadata: {
          full_name: userData.fullName || email.split('@')[0]
        }
      }
      
      localStorage.setItem('mockUser', JSON.stringify(mockUser))
      setUser(mockUser)
      setLoading(false)
      return { user: mockUser, error: null }
    } catch (error) {
      setError(error.message)
      setLoading(false)
      return { user: null, error }
    }
  }

  const signOut = async () => {
    setLoading(true)
    setError(null)
    
    try {
      localStorage.removeItem('mockUser')
      setUser(null)
      setLoading(false)
      return { error: null }
    } catch (error) {
      setError(error.message)
      setLoading(false)
      return { error }
    }
  }

  const updateProfile = async (userData) => {
    setLoading(true)
    setError(null)
    
    try {
      const updatedUser = {
        ...user,
        user_metadata: {
          ...user.user_metadata,
          ...userData
        }
      }
      
      localStorage.setItem('mockUser', JSON.stringify(updatedUser))
      setUser(updatedUser)
      setLoading(false)
      return { user: updatedUser, error: null }
    } catch (error) {
      setError(error.message)
      setLoading(false)
      return { user: null, error }
    }
  }

  return {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    updateProfile
  }
}
