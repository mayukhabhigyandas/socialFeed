import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import AuthForm from '../components/AuthForm'
import { authAPI } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [error, setError] = useState('')

  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: (response) => {
      const { access_token, user, email, id } = response.data
      // Store user info properly in context
      login(access_token, { id, name: user, email })
      navigate('/feed')
    },
    onError: () => {
      setError('Invalid credentials')
    }
  })

  const handleSubmit = (data: { email: string; password: string }) => {
    setError('')
    // Only send email + password to backend
    loginMutation.mutate({
      email: data.email,
      password: data.password,
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to SocialFeed
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link to="/signup" className="font-medium text-blue-600 hover:text-blue-500">
              create a new account
            </Link>
          </p>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          <AuthForm
            type="login"
            onSubmit={handleSubmit}
            loading={loginMutation.isPending}
          />
        </div>
      </div>
    </div>
  )
}

export default Login
