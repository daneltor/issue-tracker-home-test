import { renderHook, waitFor } from '@testing-library/react'
import { useMe } from '@/hooks/useMe'
import { graphqlClient } from '@/lib/graphql'
import { useAuthStore } from '@/store/useAuthStore'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useMe', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        useAuthStore.setState({ user: null, loading: true })
    })

    describe('on success', () => {
        const { Wrapper } = createTestWrapper()
        it('should set user in auth store', async () => {
            const fakeUser = { id: '1', email: 'test@test.com', name: 'Test User' }
            mockedRequest.mockResolvedValueOnce({ me: fakeUser })

            renderHook(() => useMe(), { wrapper: Wrapper })

            await waitFor(() => {
                expect(useAuthStore.getState().user).toEqual(fakeUser)
            }, { timeout: 3000 })
        })

        it('should set loading to false', async () => {
            const { Wrapper } = createTestWrapper()
            mockedRequest.mockResolvedValueOnce({
                me: { id: '1', email: 'a@a.com', name: 'A' },
            })

            renderHook(() => useMe(), { wrapper: Wrapper })

            await waitFor(() => {
                expect(useAuthStore.getState().loading).toBe(false)
            }, { timeout: 3000 })
        })
    })

    describe('on error', () => {
        it('should set user to null on failure', async () => {
            const { Wrapper } = createTestWrapper()
            mockedRequest.mockRejectedValueOnce(new Error('Unauthorized'))

            renderHook(() => useMe(), { wrapper: Wrapper })

            await waitFor(() => {
                expect(useAuthStore.getState().user).toBeNull()
            }, { timeout: 3000 })
        })

        it('should set loading to false even on error', async () => {
            const { Wrapper } = createTestWrapper()
            mockedRequest.mockRejectedValueOnce(new Error('Network error'))

            renderHook(() => useMe(), { wrapper: Wrapper })

            await waitFor(() => {
                expect(useAuthStore.getState().loading).toBe(false)
            }, { timeout: 3000 })
        })
    })

    describe('loading state', () => {
        it('should be loading initially', () => {
            const { Wrapper } = createTestWrapper()
            mockedRequest.mockReturnValue(new Promise(() => { }))

            const { result } = renderHook(() => useMe(), {
                wrapper: Wrapper,
            })

            expect(result.current.isPending).toBe(true)
        })

        it('should not be loading after query completes', async () => {
            const { Wrapper } = createTestWrapper()
            mockedRequest.mockResolvedValueOnce({
                me: { id: '1', email: 'a@a.com', name: 'A' },
            })

            const { result } = renderHook(() => useMe(), {
                wrapper: Wrapper,
            })

            await waitFor(() => {
                expect(result.current.isPending).toBe(false)
            }, { timeout: 3000 })
        })
    })
})