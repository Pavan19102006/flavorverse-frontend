import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useAuth = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [usingMock, setUsingMock] = useState(false)

  // Check if we should use mock auth (if Supabase credentials are missing)
  const shouldUseMockAuth = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY
  
  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      try {
        if (shouldUseMockAuth) {
          // Use mock auth if Supabase credentials are missing
          const savedUser = localStorage.getItem('mockUser')
          if (savedUser) {
            setUser(JSON.parse(savedUser))
          }
          setUsingMock(true)
          setLoading(false)
          return
        }
        
        // Real Supabase auth
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) {
          console.error('Supabase auth error:', error)
          setError(error.message)
          // Fall back to mock auth
          setUsingMock(true)
          const savedUser = localStorage.getItem('mockUser')
          if (savedUser) {
            setUser(JSON.parse(savedUser))
          }
        } else {
          setUser(session?.user || null)
        }
      } catch (err) {
        console.error('Authentication error:', err)
        // Fall back to mock auth
        setUsingMock(true)
        const savedUser = localStorage.getItem('mockUser')
        if (savedUser) {
          setUser(JSON.parse(savedUser))
        }
      } finally {
        setLoading(false)
      }
    }

    getSession()

    // Listen for auth changes only if not using mock
    let subscription = null
    
    if (!shouldUseMockAuth) {
      try {
        const { data } = supabase.auth.onAuthStateChange(
          async (event, session) => {
            setUser(session?.user || null)
            setLoading(false)
            setError(null)
          }
        )
        subscription = data?.subscription
      } catch (err) {
        console.error('Error setting up auth listener:', err)
        setUsingMock(true)
      }
    }
    
    // Cleanup function
    return () => {
      if (subscription) {
        try {
          subscription.unsubscribe()
        } catch (err) {
          console.error('Error unsubscribing from auth:', err)
        }
      }
    }

    return () => subscription.unsubscribe()
  }, [])

  // Sign up with email and password
  const signUp = async (email, password, metadata = {}) => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      })
      
      if (error) throw error
      return { data, error: null }
    } catch (error) {
      setError(error.message)
      return { data: null, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // Sign in with email and password
  const signIn = async (email, password) => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) throw error
      return { data, error: null }
    } catch (error) {
      setError(error.message)
      return { data: null, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // Sign out
  const signOut = async () => {
    setLoading(true)
    setError(null)
    
    try {
      if (usingMock) {
        // Handle mock signout
        localStorage.removeItem('mockUser')
        setUser(null)
      } else {
        // Real Supabase signout
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      }
    } catch (error) {
      console.error('Sign out error:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Reset password
  const resetPassword = async (email) => {
    setLoading(true)
    setError(null)
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email)
      if (error) throw error
      return { error: null }
    } catch (error) {
      setError(error.message)
      return { error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // Update user profile
  const updateProfile = async (updates) => {
    setLoading(true)
    setError(null)
    
    try {
      if (usingMock) {
        // Handle mock profile update
        const updatedUser = {
          ...user,
          user_metadata: {
            ...user?.user_metadata,
            ...updates?.data
          }
        }
        localStorage.setItem('mockUser', JSON.stringify(updatedUser))
        setUser(updatedUser)
        return { data: updatedUser, error: null }
      } else {
        // Real Supabase profile update
        const { data, error } = await supabase.auth.updateUser(updates)
        if (error) throw error
        return { data, error: null }
      }
    } catch (error) {
      setError(error.message)
      return { error: error.message }
    } finally {
      setLoading(false)
    }
  }

  return {
    user,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateProfile
  }
}
