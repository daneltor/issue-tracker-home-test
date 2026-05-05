import { renderHook, act, waitFor } from '@testing-library/react'
import { useDeleteIssue } from '@/hooks/useDeleteIssue'
import { graphqlClient } from '@/lib/graphql'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useDeleteIssue', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should delete an issue and invalidate the project issues cache', async () => {
        const { Wrapper, queryClient } = createTestWrapper()
        const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')
        mockedRequest.mockResolvedValueOnce({ deleteIssue: true })

        const { result } = renderHook(() => useDeleteIssue(), {
            wrapper: Wrapper,
        })

        await act(async () => {
            await result.current.mutateAsync({
                issueId: 'issue-1',
                projectId: 'proj-1',
            })
        })

        expect(mockedRequest).toHaveBeenCalledWith(
            expect.stringContaining('mutation DeleteIssue'),
            { issueId: 'issue-1' }
        )
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['issues', 'proj-1'] })
    })

    it('should expose delete errors', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Unauthorized'))

        const { result } = renderHook(() => useDeleteIssue(), {
            wrapper: Wrapper,
        })

        act(() => {
            result.current.mutate({
                issueId: 'issue-1',
                projectId: 'proj-1',
            })
        })

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })
    })
})
