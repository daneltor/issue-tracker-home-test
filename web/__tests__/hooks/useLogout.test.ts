import { renderHook, act } from '@testing-library/react'
import { useLogout } from '@/hooks/useLogout'
import { graphqlClient } from '@/lib/graphql'
import { useAuthStore } from '@/store/useAuthStore'
import { useProjectStore } from '@/store/useProjectStore'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useLogout', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        useAuthStore.setState({
            user: { id: 'user-1', email: 'test@test.com', name: 'Test' },
            loading: false,
        })
        useProjectStore.setState({
            currentProject: { id: 'proj-1', name: 'Project', key: 'PROJ' },
        })
    })

    it('should clear auth, project, and query cache on success', async () => {
        const { Wrapper, queryClient } = createTestWrapper()
        const clearSpy = jest.spyOn(queryClient, 'clear')
        mockedRequest.mockResolvedValueOnce({ logout: true })

        const { result } = renderHook(() => useLogout(), {
            wrapper: Wrapper,
        })

        await act(async () => {
            await result.current.mutateAsync()
        })

        expect(mockedRequest).toHaveBeenCalledWith(expect.stringContaining('mutation Logout'))
        expect(useAuthStore.getState().user).toBeNull()
        expect(useAuthStore.getState().loading).toBe(false)
        expect(useProjectStore.getState().currentProject).toBeNull()
        expect(clearSpy).toHaveBeenCalled()
    })
})
