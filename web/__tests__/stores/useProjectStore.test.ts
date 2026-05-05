import { useProjectStore } from '@/store/useProjectStore'

describe('useProjectStore', () => {
    beforeEach(() => {
        useProjectStore.setState({
            currentProject: null,
        })
    })

    describe('initial state', () => {
        it('should have null currentProject', () => {
            expect(useProjectStore.getState().currentProject).toBeNull()
        })
    })

    describe('setProject', () => {
        it('should set project correctly', () => {
            const project = {
                id: '1',
                name: 'Test Project',
                key: 'TEST',
            }

            useProjectStore.getState().setProject(project)

            expect(useProjectStore.getState().currentProject).toEqual(project)
        })

        it('should overwrite previous project', () => {
            const project1 = { id: '1', name: 'A', key: 'A' }
            const project2 = { id: '2', name: 'B', key: 'B' }

            useProjectStore.getState().setProject(project1)
            useProjectStore.getState().setProject(project2)

            const state = useProjectStore.getState()
            expect(state.currentProject?.id).toBe('2')
            expect(state.currentProject?.name).toBe('B')
        })

        it('should replace null with project', () => {
            const project = { id: '1', name: 'New', key: 'NEW' }

            expect(useProjectStore.getState().currentProject).toBeNull()

            useProjectStore.getState().setProject(project)

            expect(useProjectStore.getState().currentProject).not.toBeNull()
        })
    })

    describe('clearProject', () => {
        it('should clear the current project', () => {
            const project = { id: '1', name: 'New', key: 'NEW' }

            useProjectStore.getState().setProject(project)
            useProjectStore.getState().clearProject()

            expect(useProjectStore.getState().currentProject).toBeNull()
        })
    })
})
