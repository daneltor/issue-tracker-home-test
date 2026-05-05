import { renderHook, waitFor, act } from '@testing-library/react'
import { useCreateIssue } from '@/hooks/useCreateIssue'
import { graphqlClient } from '@/lib/graphql'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useCreateIssue', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should call mutation and invalidate issues cache', async () => {
        const { Wrapper, queryClient } = createTestWrapper()
        const fakeIssue = { id: '1', title: 'New Issue' }
        mockedRequest.mockResolvedValueOnce({ createIssue: fakeIssue })

        const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')

        const { result } = renderHook(() => useCreateIssue(), {
            wrapper: Wrapper,
        })

        await act(async () => {
            await result.current.mutateAsync({
                title: 'New Issue',
                projectId: 'proj-1',
                description: 'A bug',
            })
        })

        expect(mockedRequest).toHaveBeenCalledWith(
            expect.stringContaining('mutation CreateIssue'),
            { title: 'New Issue', projectId: 'proj-1', description: 'A bug' }
        )

        expect(invalidateSpy).toHaveBeenCalledWith({
            queryKey: ['issues', 'proj-1'],
        })

        invalidateSpy.mockRestore()
    })

    it('should handle error', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Validation error'))

        const { result } = renderHook(() => useCreateIssue(), {
            wrapper: Wrapper,
        })

        act(() => {
            result.current.mutate({
                title: '',
                projectId: 'proj-1',
            })
        })

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })

        expect(result.current.error).toBeTruthy()
    })

    it('should work without optional description', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockResolvedValueOnce({
            createIssue: { id: '1', title: 'Minimal' },
        })

        const { result } = renderHook(() => useCreateIssue(), {
            wrapper: Wrapper,
        })

        await act(async () => {
            await result.current.mutateAsync({
                title: 'Minimal',
                projectId: 'proj-1',
            })
        })

        expect(mockedRequest).toHaveBeenCalledWith(
            expect.any(String),
            { title: 'Minimal', projectId: 'proj-1' }
        )
    })

    it('should be idle initially', () => {
        const { Wrapper } = createTestWrapper()

        const { result } = renderHook(() => useCreateIssue(), {
            wrapper: Wrapper,
        })

        expect(result.current.isIdle).toBe(true)
        expect(result.current.isPending).toBe(false)
    })

    it('should be pending during mutation', async () => {
        const { Wrapper } = createTestWrapper()

        let resolvePromise!: (value: unknown) => void
        const pendingPromise = new Promise((resolve) => {
            resolvePromise = resolve
        })
        mockedRequest.mockReturnValue(pendingPromise)

        const { result } = renderHook(() => useCreateIssue(), {
            wrapper: Wrapper,
        })

        act(() => {
            result.current.mutate({
                title: 'Test',
                projectId: 'proj-1',
            })
        })

        await waitFor(() => {
            expect(result.current.isPending).toBe(true)
        })

        resolvePromise({ createIssue: { id: '1', title: 'Test' } })
    })
})
