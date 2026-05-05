import { graphqlRequest, authenticatedContext, mockContext } from '../helpers/setup'
import User from '../../models/User'
import Project from '../../models/Project'

describe('Project Resolvers', () => {
    describe('createProject', () => {
        const CREATE_PROJECT_MUTATION = `
            mutation CreateProject($name: String!, $key: String!) {
                createProject(name: $name, key: $key) {
                    id
                    name
                    key
                    owner {
                        id
                        name
                    }
                }
            }
        `

        it('should create a project when authenticated', async () => {
            const context = await authenticatedContext()
            const result = await graphqlRequest(
                CREATE_PROJECT_MUTATION,
                { name: 'My Project', key: 'MYPROJ' },
                context
            )

            expect(result.data?.createProject).toBeDefined()
            // expect(result.data?.createProject.name).toBe('My Project')
            // expect(result.data?.createProject.key).toBe('MYPROJ')
            // expect(result.data?.createProject.owner).toBeDefined()
            expect(result.errors).toBeUndefined()
        })

        it('should reject duplicate project key', async () => {
            const context = await authenticatedContext()

            await graphqlRequest(
                CREATE_PROJECT_MUTATION,
                { name: 'First', key: 'DUPE' },
                context
            )

            const contextAuth = await authenticatedContext()
            const result = await graphqlRequest(
                CREATE_PROJECT_MUTATION,
                { name: 'Second', key: 'DUPE' },
                contextAuth
            )

            expect(result.errors).toBeDefined()
            expect(result.errors![0].message).toBe('Project key already exists')
        })

        it('should reject unauthenticated request', async () => {
            const result = await graphqlRequest(
                CREATE_PROJECT_MUTATION,
                { name: 'Test', key: 'TEST' },
                mockContext()
            )

            expect(result.errors).toBeDefined()
            expect(result.errors![0].message).toBe('Unauthorized')
        })
    })

    describe('projects', () => {
        const PROJECTS_QUERY = `
            query {
                projects {
                    id
                    name
                    key
                }
            }
        `

        it('should return user projects', async () => {
            const context = await authenticatedContext()
            const userId = (await User.findOne())!._id.toString()

            await Project.create([
                { name: 'Project 1', key: 'PROJ1', owner: userId },
                { name: 'Project 2', key: 'PROJ2', owner: userId },
            ])

            const result = await graphqlRequest(PROJECTS_QUERY, {}, context)

            expect(result.data?.projects).toHaveLength(2)
            // expect(result.data?.projects[0].name).toBe('Project 1')
            expect(result.errors).toBeUndefined()
        })

        it('should return empty array when no projects', async () => {
            const context = await authenticatedContext()
            const result = await graphqlRequest(PROJECTS_QUERY, {}, context)

            expect(result.data?.projects).toEqual([])
        })

        it('should reject unauthenticated request', async () => {
            const result = await graphqlRequest(PROJECTS_QUERY, {}, mockContext())
            expect(result.errors).toBeDefined()
        })
    })
})
