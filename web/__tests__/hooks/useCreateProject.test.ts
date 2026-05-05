import { renderHook, waitFor, act } from '@testing-library/react'
import { useCreateProject } from '@/hooks/useCreateProject'
import { graphqlClient } from '@/lib/graphql'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useCreateProject', () => {

    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should call mutation with correct variables', async () => {
        const { Wrapper, queryClient } = createTestWrapper()

        const fakeProject = { id: '1', name: 'New Project', key: 'NEW' }
        mockedRequest.mockResolvedValueOnce({ createProject: fakeProject })

        const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries')

        const { result } = renderHook(() => useCreateProject(), {
            wrapper: Wrapper
        })

        await act(async () => {
            await result.current.mutateAsync({ name: fakeProject.name, key: fakeProject.key })
        })

        expect(mockedRequest).toHaveBeenCalledWith(
            expect.stringContaining('mutation CreateProject'),
            { name: fakeProject.name, key: fakeProject.key }
        )

        expect(invalidateSpy).toHaveBeenCalled()
        expect(invalidateSpy).toHaveBeenCalledWith({
            queryKey: ['projects'],
        })
    })

    it('should handle error', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Project key already exists'))

        const { result } = renderHook(() => useCreateProject(), {
            wrapper: Wrapper,
        })

        act(() => {
            result.current.mutate({ name: 'Test', key: 'TEST' })
        })

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })

        expect(result.current.error).toBeTruthy()
    })
})
