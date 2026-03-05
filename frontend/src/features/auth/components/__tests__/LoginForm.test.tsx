import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginForm } from '../LoginForm';
import * as authApi from '@/lib/auth/api';
import * as tokenUtils from '@/lib/auth/token';

// Mock des dépendances
jest.mock('@/lib/auth/api')
jest.mock('@/lib/auth/token')
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
  }),
}))

const mockLogin = authApi.login as jest.MockedFunction<typeof authApi.login>
const mockSetToken = tokenUtils.setToken as jest.MockedFunction<typeof tokenUtils.setToken>

describe('LoginForm', () => {
  let queryClient: QueryClient
  let wrapper: React.FC<{ children: React.ReactNode }>
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })

    wrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    user = userEvent.setup()
    jest.clearAllMocks()
  })

  it('renders login form correctly', () => {
    render(<LoginForm />, { wrapper })
    
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mot de passe/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /se connecter/i })).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    render(<LoginForm />, { wrapper })
    
    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/email requis/i)).toBeInTheDocument()
      expect(screen.getByText(/minimum 6 caractères/i)).toBeInTheDocument()
    })
  })

  it('shows validation error for invalid email', async () => {
    render(<LoginForm />, { wrapper })
    
    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'invalid-email')
    
    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/email invalide/i)).toBeInTheDocument()
    })
  })

  it('submits form successfully with valid data', async () => {
    const mockResponse = { access_token: 'test-token' }
    mockLogin.mockResolvedValue(mockResponse)

    render(<LoginForm />, { wrapper })
    
    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/mot de passe/i), 'password123')
    
    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(mockSetToken).toHaveBeenCalledWith('test-token')
    })
  })

  it('shows loading state during submission', async () => {
    mockLogin.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    
    render(<LoginForm />, { wrapper })
    
    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/mot de passe/i), 'password123')
    
    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    await user.click(submitButton)
    
    expect(screen.getByText('Chargement...')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()
  })

  it('handles login error', async () => {
    mockLogin.mockRejectedValue(new Error('Invalid credentials'))
    
    render(<LoginForm />, { wrapper })
    
    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/mot de passe/i), 'wrongpassword')
    
    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/Email ou mot de passe incorrect/i)).toBeInTheDocument()
    })
  })

  it('has link to register page', () => {
    render(<LoginForm />, { wrapper })
    
    const registerButton = screen.getByRole('button', { name: /créer un compte/i })
    expect(registerButton).toBeInTheDocument()
  })
})
