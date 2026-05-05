import { graphqlRequest, mockContext, authenticatedContext } from '../helpers/setup'
import User from '../../models/User'
import bcrypt from 'bcryptjs'

interface AuthUser {
    id: string
    name: string
    email: string
}

interface RegisterResponse {
    register: AuthUser
}

interface LoginResponse {
    login: AuthUser
}

interface MeResponse {
    me: AuthUser | null
}

interface LogoutResponse {
    logout: boolean
}

describe('Auth Resolvers', () => {
    describe('register', () => {
        const REGISTER_MUTATION = `
            mutation Register($name: String!, $email: String!, $password: String!) {
                register(name: $name, email: $email, password: $password) {
                    id
                    name
                    email
                }
            }
        `

        it('should register a new user', async () => {
            const context = mockContext()
            const result = await graphqlRequest<RegisterResponse>(
                REGISTER_MUTATION,
                {
                    name: 'Test User',
                    email: 'test@test.com',
                    password: '123456',
                },
                context
            )

            expect(result.data?.register).toBeDefined()
            expect(result.data?.register.name).toBe('Test User')
            expect(result.data?.register.email).toBe('test@test.com')            
        })

        it('should hash the password', async () => {
            const context = mockContext()
            await graphqlRequest(
                REGISTER_MUTATION,
                {
                    name: 'Test User',
                    email: 'hash@test.com',
                    password: '123456',
                },
                context
            )

            const user = await User.findOne({ email: 'hash@test.com' })
            expect(user).not.toBeNull()
            expect(user!.password).not.toBe('123456')
            expect(await bcrypt.compare('123456', user!.password)).toBe(true)
        })

        it('should set cookie on successful register', async () => {
            const context = mockContext()
            await graphqlRequest(
                REGISTER_MUTATION,
                {
                    name: 'Test User',
                    email: 'cookie@test.com',
                    password: '123456',
                },
                context
            )

            expect(context.res.cookie).toHaveBeenCalledWith(
                'token',
                expect.any(String),
                expect.objectContaining({ httpOnly: true })
            )
        })

        it('should reject duplicate email', async () => {
            const context = mockContext()
            const variables = {
                name: 'Test User',
                email: 'dupe@test.com',
                password: '123456',
            }

            await graphqlRequest(REGISTER_MUTATION, variables, mockContext())

            const result = await graphqlRequest(REGISTER_MUTATION, variables, context)

            expect(result.errors).toBeDefined()
            expect(result.errors![0].message).toContain('User already exists')
        })
    })

    describe('login', () => {
        const LOGIN_MUTATION = `
            mutation Login($email: String!, $password: String!) {
                login(email: $email, password: $password) {
                    id
                    name
                    email
                }
            }
        `

        beforeEach(async () => {
            const hashedPassword = await bcrypt.hash('correct-password', 10)
            await User.create({
                name: 'Login User',
                email: 'login@test.com',
                password: hashedPassword,
            })
        })

        it('should login with correct credentials', async () => {
            const context = mockContext()
            const result = await graphqlRequest<LoginResponse>(
                LOGIN_MUTATION,
                {
                    email: 'login@test.com',
                    password: 'correct-password',
                },
                context
            )

            expect(result.data?.login).toBeDefined()
            expect(result.data?.login.email).toBe('login@test.com')
            expect(result.errors).toBeUndefined()
        })

        it('should reject wrong password', async () => {
            const context = mockContext()
            const result = await graphqlRequest(
                LOGIN_MUTATION,
                {
                    email: 'login@test.com',
                    password: 'wrong-password',
                },
                context
            )

            expect(result.errors).toBeDefined()
            expect(result.errors![0].message).toContain('Invalid credentials')
        })

        it('should reject non-existent user', async () => {
            const context = mockContext()
            const result = await graphqlRequest(
                LOGIN_MUTATION,
                {
                    email: 'nobody@test.com',
                    password: '123456',
                },
                context
            )

            expect(result.errors).toBeDefined()
            expect(result.errors![0].message).toContain('Invalid credentials')
        })

        it('should set cookie on successful login', async () => {
            const context = mockContext()
            await graphqlRequest(
                LOGIN_MUTATION,
                {
                    email: 'login@test.com',
                    password: 'correct-password',
                },
                context
            )

            expect(context.res.cookie).toHaveBeenCalledWith(
                'token',
                expect.any(String),
                expect.any(Object)
            )
        })
    })

    describe('logout', () => {
        const LOGOUT_MUTATION = `
            mutation {
                logout
            }
        `

        it('should clear cookie on logout', async () => {
            const context = mockContext()
            const result = await graphqlRequest(LOGOUT_MUTATION, {}, context)

            expect(result.data?.logout).toBe(true)
            expect(context.res.clearCookie).toHaveBeenCalledWith('token')
        })
    })

    describe('me', () => {
        const ME_QUERY = `
            query {
                me {
                    id
                    name
                    email
                }
            }
        `

        it('should return current user when authenticated', async () => {
            const hashedPassword = await bcrypt.hash('hashed', 10)
            const user = await User.create({
                name: 'Me User',
                email: 'me@test.com',
                password: hashedPassword,
            })
            const context = await authenticatedContext(user._id.toString())

            const result = await graphqlRequest<MeResponse>(ME_QUERY, {}, context)

            expect(result.data?.me).toBeDefined()
            expect(result.data?.me?.email).toBe('me@test.com')
            expect(result.data?.me?.name).toBe('Me User')
            expect(result.data?.me?.id).toBeDefined()
            expect(result.errors).toBeUndefined()
        })

        it('should throw error when not authenticated', async () => {
            const context = mockContext()
            const result = await graphqlRequest(ME_QUERY, {}, context)

            expect(result.errors).toBeDefined()
            expect(result.errors![0].message).toBe('Unauthorized')
        })

        it('should throw error with invalid token', async () => {
            const context = mockContext({
                cookies: { token: 'invalid-token' },
            })
            const result = await graphqlRequest(ME_QUERY, {}, context)

            expect(result.errors).toBeDefined()
        })
    })
})