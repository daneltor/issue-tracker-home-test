import { graphqlRequest, authenticatedContext, mockContext } from '../helpers/setup'
import User from '../../models/User'
import Project from '../../models/Project'
import Issue from '../../models/Issue'
import { IssuePriority, IssueStatus } from '../../models/Enums/Issue'

interface IssueResponse {
    id: string
    title: string
    description?: string | null
    status: IssueStatus
    priority: IssuePriority
    labels: string[]
    dueDate?: string | null
    assignee?: {
        id: string
        name: string
    } | null
}

interface CreateIssueResponse {
    createIssue: IssueResponse
}

interface UpdateIssueResponse {
    updateIssue: IssueResponse
}

interface DeleteIssueResponse {
    deleteIssue: boolean
}

interface IssuesResponse {
    issues: IssueResponse[]
}

async function createUser(email = 'owner@test.com') {
    return await User.create({
        name: 'Issue Owner',
        email,
        password: 'hashed-password',
    })
}

async function createProjectForUser(userId: string, key = 'ENG') {
    return await Project.create({
        name: 'Engineering',
        key,
        owner: userId,
    })
}

describe('Issue Resolvers', () => {
    const ISSUE_FIELDS = `
        id
        title
        description
        status
        priority
        labels
        dueDate
        assignee {
            id
            name
        }
    `

    describe('createIssue', () => {
        const CREATE_ISSUE_MUTATION = `
            mutation CreateIssue(
                $title: String!
                $projectId: ID!
                $description: String
                $status: IssueStatus
                $priority: IssuePriority
                $labels: [String!]
                $dueDate: String
            ) {
                createIssue(
                    title: $title
                    projectId: $projectId
                    description: $description
                    status: $status
                    priority: $priority
                    labels: $labels
                    dueDate: $dueDate
                ) {
                    ${ISSUE_FIELDS}
                }
            }
        `

        it('should create an issue with full editable fields', async () => {
            const user = await createUser()
            const project = await createProjectForUser(user._id.toString())
            const context = await authenticatedContext(user._id.toString())

            const result = await graphqlRequest<CreateIssueResponse>(
                CREATE_ISSUE_MUTATION,
                {
                    title: 'Ship dashboard filters',
                    projectId: project._id.toString(),
                    description: 'Add search and priority filters',
                    status: IssueStatus.TODO,
                    priority: IssuePriority.HIGH,
                    labels: ['frontend', ' ux '],
                    dueDate: '2026-05-20',
                },
                context
            )

            expect(result.errors).toBeUndefined()
            expect(result.data?.createIssue.title).toBe('Ship dashboard filters')
            expect(result.data?.createIssue.status).toBe(IssueStatus.TODO)
            expect(result.data?.createIssue.priority).toBe(IssuePriority.HIGH)
            expect(result.data?.createIssue.labels).toEqual(['frontend', 'ux'])
            expect(result.data?.createIssue.dueDate).toContain('2026-05-20')
            expect(result.data?.createIssue.assignee?.id).toBe(user._id.toString())
        })

        it('should reject unauthenticated requests', async () => {
            const user = await createUser()
            const project = await createProjectForUser(user._id.toString())

            const result = await graphqlRequest(
                CREATE_ISSUE_MUTATION,
                {
                    title: 'Unauthorized issue',
                    projectId: project._id.toString(),
                },
                mockContext()
            )

            expect(result.errors).toBeDefined()
            expect(result.errors?.[0].message).toBe('Unauthorized')
        })

        it('should reject empty titles', async () => {
            const user = await createUser()
            const project = await createProjectForUser(user._id.toString())
            const context = await authenticatedContext(user._id.toString())

            const result = await graphqlRequest(
                CREATE_ISSUE_MUTATION,
                {
                    title: '   ',
                    projectId: project._id.toString(),
                },
                context
            )

            expect(result.errors).toBeDefined()
            expect(result.errors?.[0].message).toBe('Issue title is required')
        })
    })

    describe('issues', () => {
        const ISSUES_QUERY = `
            query Issues($projectId: ID!) {
                issues(projectId: $projectId) {
                    ${ISSUE_FIELDS}
                }
            }
        `

        it('should list issues for an owned project', async () => {
            const user = await createUser()
            const project = await createProjectForUser(user._id.toString())
            const context = await authenticatedContext(user._id.toString())

            await Issue.create([
                {
                    title: 'First issue',
                    project: project._id,
                    creator: user._id,
                    assignee: user._id,
                    status: IssueStatus.BACKLOG,
                    priority: IssuePriority.LOW,
                },
                {
                    title: 'Second issue',
                    project: project._id,
                    creator: user._id,
                    assignee: user._id,
                    status: IssueStatus.DONE,
                    priority: IssuePriority.URGENT,
                },
            ])

            const result = await graphqlRequest<IssuesResponse>(
                ISSUES_QUERY,
                { projectId: project._id.toString() },
                context
            )

            expect(result.errors).toBeUndefined()
            expect(result.data?.issues).toHaveLength(2)
            expect(result.data?.issues.map((issue) => issue.title)).toEqual([
                'First issue',
                'Second issue',
            ])
        })

        it('should reject access to another user project', async () => {
            const owner = await createUser('owner@test.com')
            const otherUser = await createUser('other@test.com')
            const project = await createProjectForUser(owner._id.toString())
            const context = await authenticatedContext(otherUser._id.toString())

            const result = await graphqlRequest(
                ISSUES_QUERY,
                { projectId: project._id.toString() },
                context
            )

            expect(result.errors).toBeDefined()
            expect(result.errors?.[0].message).toBe('Unauthorized')
        })
    })

    describe('updateIssue', () => {
        const UPDATE_ISSUE_MUTATION = `
            mutation UpdateIssue($issueId: ID!, $input: UpdateIssueInput!) {
                updateIssue(issueId: $issueId, input: $input) {
                    ${ISSUE_FIELDS}
                }
            }
        `

        it('should update issue details', async () => {
            const user = await createUser()
            const project = await createProjectForUser(user._id.toString())
            const context = await authenticatedContext(user._id.toString())
            const issue = await Issue.create({
                title: 'Original title',
                description: 'Original description',
                project: project._id,
                creator: user._id,
                assignee: user._id,
                status: IssueStatus.BACKLOG,
                priority: IssuePriority.LOW,
            })

            const result = await graphqlRequest<UpdateIssueResponse>(
                UPDATE_ISSUE_MUTATION,
                {
                    issueId: issue._id.toString(),
                    input: {
                        title: 'Updated title',
                        description: 'Updated description',
                        status: IssueStatus.REVIEW,
                        priority: IssuePriority.URGENT,
                        labels: ['api', 'bug'],
                        dueDate: '2026-06-01',
                    },
                },
                context
            )

            expect(result.errors).toBeUndefined()
            expect(result.data?.updateIssue.title).toBe('Updated title')
            expect(result.data?.updateIssue.status).toBe(IssueStatus.REVIEW)
            expect(result.data?.updateIssue.priority).toBe(IssuePriority.URGENT)
            expect(result.data?.updateIssue.labels).toEqual(['api', 'bug'])
            expect(result.data?.updateIssue.dueDate).toContain('2026-06-01')
        })

        it('should reject updating another user issue', async () => {
            const owner = await createUser('owner@test.com')
            const otherUser = await createUser('other@test.com')
            const project = await createProjectForUser(owner._id.toString())
            const context = await authenticatedContext(otherUser._id.toString())
            const issue = await Issue.create({
                title: 'Private issue',
                project: project._id,
                creator: owner._id,
                status: IssueStatus.BACKLOG,
                priority: IssuePriority.MEDIUM,
            })

            const result = await graphqlRequest(
                UPDATE_ISSUE_MUTATION,
                {
                    issueId: issue._id.toString(),
                    input: { title: 'Nope' },
                },
                context
            )

            expect(result.errors).toBeDefined()
            expect(result.errors?.[0].message).toBe('Unauthorized')
        })
    })

    describe('updateIssueStatus', () => {
        const UPDATE_STATUS_MUTATION = `
            mutation UpdateIssueStatus($issueId: ID!, $status: IssueStatus!) {
                updateIssueStatus(issueId: $issueId, status: $status) {
                    id
                    status
                }
            }
        `

        it('should update issue status for kanban drag and drop', async () => {
            const user = await createUser()
            const project = await createProjectForUser(user._id.toString())
            const context = await authenticatedContext(user._id.toString())
            const issue = await Issue.create({
                title: 'Move me',
                project: project._id,
                creator: user._id,
                status: IssueStatus.TODO,
                priority: IssuePriority.MEDIUM,
            })

            const result = await graphqlRequest<{ updateIssueStatus: { id: string; status: IssueStatus } }>(
                UPDATE_STATUS_MUTATION,
                {
                    issueId: issue._id.toString(),
                    status: IssueStatus.IN_PROGRESS,
                },
                context
            )

            expect(result.errors).toBeUndefined()
            expect(result.data?.updateIssueStatus.status).toBe(IssueStatus.IN_PROGRESS)
        })
    })

    describe('deleteIssue', () => {
        const DELETE_ISSUE_MUTATION = `
            mutation DeleteIssue($issueId: ID!) {
                deleteIssue(issueId: $issueId)
            }
        `

        it('should delete an owned issue', async () => {
            const user = await createUser()
            const project = await createProjectForUser(user._id.toString())
            const context = await authenticatedContext(user._id.toString())
            const issue = await Issue.create({
                title: 'Delete me',
                project: project._id,
                creator: user._id,
                status: IssueStatus.BACKLOG,
                priority: IssuePriority.MEDIUM,
            })

            const result = await graphqlRequest<DeleteIssueResponse>(
                DELETE_ISSUE_MUTATION,
                { issueId: issue._id.toString() },
                context
            )

            expect(result.errors).toBeUndefined()
            expect(result.data?.deleteIssue).toBe(true)
            expect(await Issue.findById(issue._id)).toBeNull()
        })

        it('should reject deleting another user issue', async () => {
            const owner = await createUser('owner@test.com')
            const otherUser = await createUser('other@test.com')
            const project = await createProjectForUser(owner._id.toString())
            const context = await authenticatedContext(otherUser._id.toString())
            const issue = await Issue.create({
                title: 'Keep me',
                project: project._id,
                creator: owner._id,
                status: IssueStatus.BACKLOG,
                priority: IssuePriority.MEDIUM,
            })

            const result = await graphqlRequest(
                DELETE_ISSUE_MUTATION,
                { issueId: issue._id.toString() },
                context
            )

            expect(result.errors).toBeDefined()
            expect(result.errors?.[0].message).toBe('Unauthorized')
            expect(await Issue.findById(issue._id)).not.toBeNull()
        })
    })
})
