import { renderHook, waitFor } from '@testing-library/react'
import { useProjects } from '@/hooks/useProjects'
import { graphqlClient } from '@/lib/graphql'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useProjects', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should fetch projects successfully', async () => {
        const { Wrapper } = createTestWrapper()
        const fakeProjects = [
            { id: '1', name: 'Project 1', key: 'PROJ1' },
            { id: '2', name: 'Project 2', key: 'PROJ2' },
        ]
        mockedRequest.mockResolvedValueOnce({ projects: fakeProjects })

        const { result } = renderHook(() => useProjects(), {
            wrapper: Wrapper,
        })

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true)
        })

        expect(result.current.data).toEqual({ projects: fakeProjects })
    })

    it('should handle empty projects list', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockResolvedValueOnce({ projects: [] })

        const { result } = renderHook(() => useProjects(), {
            wrapper: Wrapper,
        })

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true)
        })

        expect(result.current.data).toEqual({ projects: [] })
    })

    it('should handle fetch error', async () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockRejectedValueOnce(new Error('Network error'))

        const { result } = renderHook(() => useProjects(), {
            wrapper: Wrapper,
        })

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })

        expect(result.current.error).toBeDefined()
    })

    it('should be loading initially', () => {
        const { Wrapper } = createTestWrapper()
        mockedRequest.mockReturnValue(new Promise(() => { }))

        const { result } = renderHook(() => useProjects(), {
            wrapper: Wrapper,
        })

        expect(result.current.isPending).toBe(true)
    })
})