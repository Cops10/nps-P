import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuth } from '../use-auth'
import * as authApi from '@/lib/auth/api'
import * as tokenUtils from '@/lib/auth/token'
import type { AuthUser } from '@/lib/types/user'

// Mock des dépendances
jest.mock('@/lib/auth/api')
jest.mock('@/lib/auth/token')

const mockGetToken = tokenUtils.getToken as jest.MockedFunction<typeof tokenUtils.getToken>
const mockGetCurrentUser = authApi.getCurrentUser as jest.MockedFunction<typeof authApi.getCurrentUser>

describe('useAuth', () => {
  let queryClient: QueryClient
  let wrapper: React.FC<{ children: React.ReactNode }>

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

    jest.clearAllMocks()
  })

  it('should initialize with loading state', () => {
    mockGetToken.mockReturnValue('test-token')
    mockGetCurrentUser.mockResolvedValue({
      userId: '1',
      email: 'test@example.com',
      role: 'LEARNER' as const,
    })

    const { result } = renderHook(() => useAuth(), { wrapper })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBe(null)
  })

  it('should authenticate user successfully', async () => {
    const mockUser: AuthUser = {
      userId: '1',
      email: 'test@example.com',
      role: 'LEARNER',
    }

    mockGetToken.mockReturnValue('test-token')
    mockGetCurrentUser.mockResolvedValue(mockUser)

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.user).toEqual(mockUser)
    expect(result.current.isAuthenticated).toBe(true)
    expect(mockGetCurrentUser).toHaveBeenCalledTimes(1)
  })

  it('should handle missing token', async () => {
    mockGetToken.mockReturnValue(null)

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.user).toBe(null)
    expect(result.current.isAuthenticated).toBe(false)
    expect(mockGetCurrentUser).not.toHaveBeenCalled()
  })

  it('should handle API error', async () => {
    mockGetToken.mockReturnValue('test-token')
    mockGetCurrentUser.mockRejectedValue(new Error('API Error'))

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.user).toBe(null)
    expect(result.current.isAuthenticated).toBe(false)
  })
})
