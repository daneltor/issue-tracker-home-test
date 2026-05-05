import { renderHook, waitFor } from '@testing-library/react'
import { useIssues } from '@/hooks/useIssues'
import { graphqlClient } from '@/lib/graphql'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useIssues', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should fetch issues for a project', async () => {
        const { Wrapper } = createTestWrapper()
        const fakeIssues = [
            { id: '1', title: 'Bug', status: 'Todo', priority: 'High' },
        ]
        mockedRequest.mockResolvedValueOnce({ issues: fakeIssues })

        const { result } = renderHook(() => useIssues('project-1'), {
            wrapper: Wrapper,
        })

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true)
        })

        expect(result.current.data).toEqual({ issues: fakeIssues })
        expect(mockedRequest).toHaveBeenCalledWith(
            expect.stringContaining('query Issues'),
            { projectId: 'project-1' }
        )
    })

    it('should not fetch when projectId is undefined', () => {
        const { Wrapper } = createTestWrapper()

        const { result } = renderHook(() => useIssues(undefined), {
            wrapper: Wrapper,
        })

        expect(mockedRequest).not.toHaveBeenCalled()
        expect(result.current.isPending).toBe(true)   
        expect(result.current.isLoading).toBe(false)
        expect(result.current.fetchStatus).toBe('idle')
    })

    it('should not fetch when projectId is empty string', () => {
        const { Wrapper } = createTestWrapper()

        const { result } = renderHook(() => useIssues(''), {
            wrapper: Wrapper,
        })

        expect(mockedRequest).not.toHaveBeenCalled()
        expect(result.current.fetchStatus).toBe('idle')
    })

    it('should handle fetch error', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Project not found'))

        const { result } = renderHook(() => useIssues('invalid-id'), {
            wrapper: Wrapper,
        })

        await waitFor(
            () => {
                expect(result.current.isPending).toBe(false)
            },
            { timeout: 5000 }
        )

        expect(result.current.isError).toBe(true)
        expect(result.current.error).toBeTruthy()
    })

    it('should update when projectId changes', async () => {
        const { Wrapper } = createTestWrapper()
        const fakeIssues1 = [{ id: '1', title: 'Issue 1', status: 'Todo', priority: 'Low' }]
        const fakeIssues2 = [{ id: '2', title: 'Issue 2', status: 'Done', priority: 'High' }]

        mockedRequest
            .mockResolvedValueOnce({ issues: fakeIssues1 })
            .mockResolvedValueOnce({ issues: fakeIssues2 })

        const { result, rerender } = renderHook(
            ({ projectId }) => useIssues(projectId),
            {
                wrapper: Wrapper,
                initialProps: { projectId: 'proj-1' },
            }
        )

        await waitFor(() => {
            expect(result.current.data).toEqual({ issues: fakeIssues1 })
        })

        rerender({ projectId: 'proj-2' })

        await waitFor(() => {
            expect(result.current.data).toEqual({ issues: fakeIssues2 })
        })

        expect(mockedRequest).toHaveBeenCalledTimes(2)
    })
})