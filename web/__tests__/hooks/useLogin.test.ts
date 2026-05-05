import { renderHook, waitFor, act } from '@testing-library/react'
import { useLogin } from '@/hooks/useLogin'
import { graphqlClient } from '@/lib/graphql'
import { useAuthStore } from '@/store/useAuthStore'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useLogin', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        useAuthStore.setState({ user: null, loading: true })
    })

    it('should call graphql with email and password', async () => {
        const { Wrapper } = createTestWrapper()
        const fakeUser = { id: '1', email: 'test@test.com', name: 'Test' }
        mockedRequest.mockResolvedValueOnce({ login: fakeUser })

        const { result } = renderHook(() => useLogin(), {
            wrapper: Wrapper,
        })

        const credentials = { email: 'test@test.com', password: '123456' }

        await act(async () => {
            await result.current.mutateAsync(credentials)
        })

        expect(mockedRequest).toHaveBeenCalledWith(
            expect.stringContaining('mutation'),
            credentials
        )
    })

    it('should set user on success', async () => {
        const { Wrapper } = createTestWrapper()
        const fakeUser = { id: '1', email: 'test@test.com', name: 'Test' }
        mockedRequest.mockResolvedValueOnce({ login: fakeUser })

        const { result } = renderHook(() => useLogin(), {
            wrapper: Wrapper,
        })

        await act(async () => {
            await result.current.mutateAsync({
                email: 'test@test.com',
                password: '123456',
            })
        })

        expect(useAuthStore.getState().user).toEqual(fakeUser)
    })

    it('should handle invalid credentials', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Invalid credentials'))

        const { result } = renderHook(() => useLogin(), {
            wrapper: Wrapper,
        })

        act(() => {
            result.current.mutate({
                email: 'wrong@test.com',
                password: 'wrong',
            })
        })

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })

        expect(result.current.error).toBeDefined()
    })

    it('should not set user on failed login', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Invalid credentials'))

        const { result } = renderHook(() => useLogin(), {
            wrapper: Wrapper,
        })

        act(() => {
            result.current.mutate({
                email: 'wrong@test.com',
                password: 'wrong',
            })
        })

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })

        expect(useAuthStore.getState().user).toBeNull()
    })

    it('should be pending during mutation', async () => {
        const { Wrapper } = createTestWrapper()

        let resolvePromise!: (value: unknown) => void
        const pendingPromise = new Promise((resolve) => {
            resolvePromise = resolve
        })
        mockedRequest.mockReturnValue(pendingPromise)

        const { result } = renderHook(() => useLogin(), {
            wrapper: Wrapper,
        })

        act(() => {
            result.current.mutate({
                email: 'test@test.com',
                password: '123456',
            })
        })

        await waitFor(() => {
            expect(result.current.isPending).toBe(true)
        })

        resolvePromise({ login: { id: '1', email: 'test@test.com', name: 'Test' } })
    })
})
