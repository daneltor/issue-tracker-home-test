import { renderHook, act } from '@testing-library/react'
import { useUpdateIssueStatus } from '@/hooks/useUpdateIssueStatus'
import { graphqlClient } from '@/lib/graphql'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useUpdateIssueStatus', () => {

    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should update issue status optimistically', async () => {
        const { Wrapper, queryClient } = createTestWrapper()
        mockedRequest.mockResolvedValueOnce({
            updateIssueStatus: { id: 'issue-1', status: 'IN_PROGRESS' },
        })

        queryClient.setQueryData(['issues', 'proj-1'], {
            issues: [
                { id: 'issue-1', title: 'Bug', status: 'TODO' },
                { id: 'issue-2', title: 'Feature', status: 'DONE' },
            ],
        })

        const { result } = renderHook(() => useUpdateIssueStatus(), {
            wrapper: Wrapper,
        })

        await act(async () => {
            await result.current.mutateAsync({
                issueId: 'issue-1',
                status: 'IN_PROGRESS',
                projectId: 'proj-1',
            })
        })

        const cacheData = queryClient.getQueryData<{ issues: { id: string; status: string }[] }>(['issues', 'proj-1'])
        const updatedIssue = cacheData?.issues.find(
            (i) => i.id === 'issue-1'
        )
        expect(updatedIssue?.status).toBe('IN_PROGRESS')

        expect(mockedRequest).toHaveBeenCalledWith(
            expect.stringContaining('mutation UpdateIssueStatus'),
            { issueId: 'issue-1', status: 'IN_PROGRESS' }
        )
    })

    it('should rollback on error', async () => {
        const { Wrapper, queryClient } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Update failed'))

        queryClient.setQueryData(['issues', 'proj-1'], {
            issues: [
                { id: 'issue-1', title: 'Bug', status: 'TODO' },
            ],
        })

        const { result } = renderHook(() => useUpdateIssueStatus(), {
            wrapper: Wrapper,
        })

        await act(async () => {
            try {
                await result.current.mutateAsync({
                    issueId: 'issue-1',
                    status: 'IN_PROGRESS',
                    projectId: 'proj-1',
                })
            } catch {
                //expected
            }
        })

        const cacheData = queryClient.getQueryData<{ issues: { status: string }[] }>(['issues', 'proj-1'])
        expect(cacheData?.issues[0].status).toBe('TODO')
    })
})
