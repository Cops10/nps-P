import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginForm from '../LoginForm';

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

describe('LoginForm', () => {
  let queryClient: QueryClient
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })

    user = userEvent.setup()
  })

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )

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
    
    // Vérifier que les messages d'erreur apparaissent
    expect(screen.getByText(/l'email est requis/i)).toBeInTheDocument()
    expect(screen.getByText(/le mot de passe est requis/i)).toBeInTheDocument()
  })

  it('has link to register page', () => {
    render(<LoginForm />, { wrapper })
    
    const registerButton = screen.getByRole('button', { name: /créer un compte/i })
    expect(registerButton).toBeInTheDocument()
  })
})
