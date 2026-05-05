// import { renderHook, waitFor, act } from '@testing-library/react'
// import { useRegister } from '@/hooks/useRegister'
// import { graphqlClient } from '@/lib/graphql'
// import { useAuthStore } from '@/store/useAuthStore'
// import { createTestWrapper } from '../../helpers/testWrapper'

// jest.mock('@/lib/graphql', () => ({
//     graphqlClient: {
//         request: jest.fn(),
//     },
// }))

// const mockedRequest = graphqlClient.request as jest.Mock

// describe('useRegister', () => {
//     beforeEach(() => {
//         jest.clearAllMocks()
//         useAuthStore.setState({ user: null, loading: true })
//     })

//     describe('on success', () => {
//         it('should call graphql with correct variables', async () => {
//             const { Wrapper } = createTestWrapper()
//             const fakeResponse = {
//                 register: { id: '1', email: 'test@test.com', name: 'Test' },
//             }
//             mockedRequest.mockResolvedValueOnce(fakeResponse)

//             const { result } = renderHook(() => useRegister(), {
//                 wrapper: Wrapper,
//             })

//             const variables = {
//                 name: 'Test',
//                 email: 'test@test.com',
//                 password: '123456',
//             }

//             await act(async () => {
//                 await result.current.mutateAsync(variables)
//             })

//             expect(mockedRequest).toHaveBeenCalledWith(
//                 expect.stringContaining('mutation Register'),
//                 variables
//             )
//         })

//         it('should set user in auth store on success', async () => {
//             const { Wrapper } = createTestWrapper()
//             const fakeUser = { id: '1', email: 'test@test.com', name: 'Test' }
//             mockedRequest.mockResolvedValueOnce({ register: fakeUser })

//             const { result } = renderHook(() => useRegister(), {
//                 wrapper: Wrapper,
//             })

//             await act(async () => {
//                 await result.current.mutateAsync({
//                     name: 'Test',
//                     email: 'test@test.com',
//                     password: '123456',
//                 })
//             })

//             expect(useAuthStore.getState().user).toEqual(fakeUser)
//         })
//     })

//     describe('on error', () => {
//         it('should return error when request fails', async () => {
//             const { Wrapper } = createTestWrapper()
//             const error = new Error('User already exists')
//             mockedRequest.mockRejectedValueOnce(error)

//             const { result } = renderHook(() => useRegister(), {
//                 wrapper: Wrapper,
//             })

//             await act(async () => {
//                 try {
//                     await result.current.mutateAsync({
//                         name: 'Test',
//                         email: 'test@test.com',
//                         password: '123',
//                     })
//                 } catch (e) {
//                     //expected
//                 }
//             })

//             await waitFor(() => {
//                 expect(result.current.isError).toBe(true)
//                 expect(result.current.error).toBeDefined()
//             })
//         })
//     })

//     describe('mutate state', () => {
//         it('should be idle initially', () => {
//             const { Wrapper } = createTestWrapper()
//             const { result } = renderHook(() => useRegister(), {
//                 wrapper: Wrapper,
//             })

//             expect(result.current.isIdle).toBe(true)
//             expect(result.current.isPending).toBe(false)
//         })

//         it('should be pending during mutation', async () => {
//             const { Wrapper } = createTestWrapper()
//             mockedRequest.mockReturnValue(new Promise(() => { }))

//             const { result } = renderHook(() => useRegister(), {
//                 wrapper: Wrapper,
//             })

//             act(() => {
//                 result.current.mutate({
//                     name: 'Test',
//                     email: 'test@test.com',
//                     password: '123456',
//                 })
//             })

//             expect(result.current.isPending).toBe(true)
//         })
//     })
// })

import { renderHook, waitFor, act } from '@testing-library/react'
import { useRegister } from '@/hooks/useRegister'
import { graphqlClient } from '@/lib/graphql'
import { useAuthStore } from '@/store/useAuthStore'
import { createTestWrapper } from '../../helpers/testWrapper'

jest.mock('@/lib/graphql', () => ({
    graphqlClient: {
        request: jest.fn(),
    },
}))

const mockedRequest = graphqlClient.request as jest.Mock

describe('useRegister', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        useAuthStore.setState({ user: null, loading: true })
    })

    describe('initial state', () => {
        it('should be idle initially', () => {
            const { Wrapper } = createTestWrapper()
            const { result } = renderHook(() => useRegister(), {
                wrapper: Wrapper,
            })

            expect(result.current.isIdle).toBe(true)
            expect(result.current.isPending).toBe(false)
            expect(result.current.isError).toBe(false)
        })
    })

    describe('on success', () => {
        it('should call graphql with correct variables', async () => {
            const { Wrapper } = createTestWrapper()
            const fakeResponse = {
                register: { id: '1', email: 'test@test.com', name: 'Test' },
            }
            mockedRequest.mockResolvedValueOnce(fakeResponse)

            const { result } = renderHook(() => useRegister(), {
                wrapper: Wrapper,
            })

            const variables = {
                name: 'Test',
                email: 'test@test.com',
                password: '123456',
            }

            await act(async () => {
                await result.current.mutateAsync(variables)
            })

            expect(mockedRequest).toHaveBeenCalledWith(
                expect.stringContaining('mutation Register'),
                variables
            )
        })

        it('should set user in auth store on success', async () => {
            const { Wrapper } = createTestWrapper()
            const fakeUser = { id: '1', email: 'test@test.com', name: 'Test' }
            mockedRequest.mockResolvedValueOnce({ register: fakeUser })

            const { result } = renderHook(() => useRegister(), {
                wrapper: Wrapper,
            })

            await act(async () => {
                await result.current.mutateAsync({
                    name: 'Test',
                    email: 'test@test.com',
                    password: '123456',
                })
            })

            expect(useAuthStore.getState().user).toEqual(fakeUser)
        })

        it('should transition to success state', async () => {
            const { Wrapper } = createTestWrapper()
            const fakeUser = { id: '1', email: 'test@test.com', name: 'Test' }
            mockedRequest.mockResolvedValueOnce({ register: fakeUser })

            const { result } = renderHook(() => useRegister(), {
                wrapper: Wrapper,
            })

            await act(async () => {
                await result.current.mutateAsync({
                    name: 'Test',
                    email: 'test@test.com',
                    password: '123456',
                })
            })

            await waitFor(() => {
                expect(result.current.isSuccess).toBe(true)
            })
        })
    })

    describe('on error', () => {
        it('should return error when request fails', async () => {
            const { Wrapper } = createTestWrapper()
            mockedRequest.mockRejectedValueOnce(new Error('User already exists'))

            const { result } = renderHook(() => useRegister(), {
                wrapper: Wrapper,
            })

            await act(async () => {
                try {
                    await result.current.mutateAsync({
                        name: 'Test',
                        email: 'test@test.com',
                        password: '123',
                    })
                } catch {
                    //expected
                }
            })

            await waitFor(() => {
                expect(result.current.isError).toBe(true)
                expect(result.current.error).toBeDefined()
            })
        })

        it('should not set user on error', async () => {
            const { Wrapper } = createTestWrapper()
            mockedRequest.mockRejectedValueOnce(new Error('Registration failed'))

            const { result } = renderHook(() => useRegister(), {
                wrapper: Wrapper,
            })

            await act(async () => {
                try {
                    await result.current.mutateAsync({
                        name: 'Test',
                        email: 'test@test.com',
                        password: '123',
                    })
                } catch {
                    //expected
                }
            })

            expect(useAuthStore.getState().user).toBeNull()
        })
    })

    describe('mutate state', () => {
        it('should be pending during mutation', async () => {
            const { Wrapper } = createTestWrapper()

            let resolvePromise!: (value: unknown) => void
            const pendingPromise = new Promise((resolve) => {
                resolvePromise = resolve
            })
            mockedRequest.mockReturnValue(pendingPromise)

            const { result } = renderHook(() => useRegister(), {
                wrapper: Wrapper,
            })

            act(() => {
                result.current.mutate({
                    name: 'Test',
                    email: 'test@test.com',
                    password: '123456',
                })
            })

            await waitFor(() => {
                expect(result.current.isPending).toBe(true)
            })

            resolvePromise({
                register: { id: '1', email: 'test@test.com', name: 'Test' },
            })
        })

        it('should reset to idle after success', async () => {
            const { Wrapper } = createTestWrapper()
            mockedRequest.mockResolvedValueOnce({
                register: { id: '1', email: 'test@test.com', name: 'Test' },
            })

            const { result } = renderHook(() => useRegister(), {
                wrapper: Wrapper,
            })

            await act(async () => {
                await result.current.mutateAsync({
                    name: 'Test',
                    email: 'test@test.com',
                    password: '123456',
                })
            })

            await waitFor(() => {
                expect(result.current.isIdle).toBe(true)
                expect(result.current.isPending).toBe(false)
            })
        })
    })
})
