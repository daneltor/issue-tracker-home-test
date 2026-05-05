import { renderHook, act, waitFor } from '@testing-library/react'
import { useUpdateIssue } from '@/hooks/useUpdateIssue'
import { graphqlClient } from '@/lib/graphql'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useUpdateIssue', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should update an issue and invalidate the project issues cache', async () => {
        const { Wrapper, queryClient } = createTestWrapper()
        const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')
        mockedRequest.mockResolvedValueOnce({
            updateIssue: {
                id: 'issue-1',
                title: 'Updated issue',
                description: 'Updated description',
                status: 'REVIEW',
                priority: 'URGENT',
                labels: ['api'],
                dueDate: '2026-06-01T00:00:00.000Z',
            },
        })

        const { result } = renderHook(() => useUpdateIssue(), {
            wrapper: Wrapper,
        })

        await act(async () => {
            await result.current.mutateAsync({
                issueId: 'issue-1',
                projectId: 'proj-1',
                input: {
                    title: 'Updated issue',
                    description: 'Updated description',
                    status: 'REVIEW',
                    priority: 'URGENT',
                    labels: ['api'],
                    dueDate: '2026-06-01',
                },
            })
        })

        expect(mockedRequest).toHaveBeenCalledWith(
            expect.stringContaining('mutation UpdateIssue'),
            {
                issueId: 'issue-1',
                input: {
                    title: 'Updated issue',
                    description: 'Updated description',
                    status: 'REVIEW',
                    priority: 'URGENT',
                    labels: ['api'],
                    dueDate: '2026-06-01',
                },
            }
        )
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['issues', 'proj-1'] })
    })

    it('should expose mutation errors', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Issue not found'))

        const { result } = renderHook(() => useUpdateIssue(), {
            wrapper: Wrapper,
        })

        act(() => {
            result.current.mutate({
                issueId: 'missing',
                projectId: 'proj-1',
                input: { title: 'Nope' },
            })
        })

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })
    })
})
