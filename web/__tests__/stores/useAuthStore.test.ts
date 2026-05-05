import { useAuthStore } from '@/store/useAuthStore'

describe('useAuthStore', () => {
    beforeEach(() => {
        useAuthStore.setState({
            user: null,
            loading: true,
        })
    })

    describe('initial state', () => {
        it('should have null user', () => {
            expect(useAuthStore.getState().user).toBeNull()
        })

        it('should have loading as true', () => {
            expect(useAuthStore.getState().loading).toBe(true)
        })
    })

    describe('setUser', () => {
        it('should set user correctly', () => {
            const mockUser = {
                id: '123',
                email: 'test@test.com',
                name: 'Test User',
            }

            useAuthStore.getState().setUser(mockUser)

            expect(useAuthStore.getState().user).toEqual(mockUser)
        })

        it('should set user to null', () => {
            useAuthStore.getState().setUser(null)

            expect(useAuthStore.getState().user).toBeNull()
        })

        it('should overwrite previous user', () => {
            const user1 = { id: '1', email: 'a@a.com', name: 'A' }
            const user2 = { id: '2', email: 'b@b.com', name: 'B' }

            useAuthStore.getState().setUser(user1)
            useAuthStore.getState().setUser(user2)

            expect(useAuthStore.getState().user?.id).toBe('2')
        })
    })

    describe('setLoading', () => {
        it('should set loading to false', () => {
            useAuthStore.getState().setLoading(false)
            expect(useAuthStore.getState().loading).toBe(false)
        })

        it('should set loading to true', () => {
            useAuthStore.getState().setLoading(false)
            useAuthStore.getState().setLoading(true)
            expect(useAuthStore.getState().loading).toBe(true)
        })
    })

    describe('logout', () => {
        it('should clear user and stop loading', () => {
            useAuthStore.getState().setUser({
                id: '123',
                email: 'test@test.com',
                name: 'Test User',
            })
            useAuthStore.getState().setLoading(true)

            useAuthStore.getState().logout()

            expect(useAuthStore.getState().user).toBeNull()
            expect(useAuthStore.getState().loading).toBe(false)
        })
    })
})
