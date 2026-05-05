import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { makeExecutableSchema } from '@graphql-tools/schema'
import { execute, ExecutionResult, parse } from 'graphql'
import { typeDefs } from '../../schemas/typeDefs'
import { resolvers } from '../../resolvers/resolvers'
import { Context } from '../../types/context'
import { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import User from '../../models/User'
import bcrypt from 'bcryptjs'

let mongoServer: MongoMemoryServer

const schema = makeExecutableSchema({ typeDefs, resolvers })

export function mockResponse(): Response {
    const res = {} as Response
    res.cookie = jest.fn().mockReturnValue(res)
    res.clearCookie = jest.fn().mockReturnValue(res)
    res.status = jest.fn().mockReturnValue(res)
    res.json = jest.fn().mockReturnValue(res)
    return res
}

export function mockContext(overrides: Partial<Request> = {}): Context {
    return {
        req: {
            cookies: {},
            headers: {},
            ...overrides,
        } as unknown as Request,
        res: mockResponse(),
    }
}

export async function authenticatedContext(userId?: string): Promise<Context> {
    let id = userId
    if (!id) {
        const hashedPassword = await bcrypt.hash('password123', 10)
        const user = await User.create({
            name: 'Test Auth User',
            email: `auth-${Date.now()}@test.com`,
            password: hashedPassword,
        })
        id = user._id.toString()
    }

    const token = jwt.sign({ userId: id }, process.env.JWT_SECRET || 'test-secret')

    return {
        req: {
            cookies: { token },
            headers: {},
        } as unknown as Request,
        res: mockResponse(),
    }
}

export async function graphqlRequest<TData = Record<string, unknown>>(
    query: string,
    variables: Record<string, unknown> = {},
    context?: Context
): Promise<ExecutionResult<TData>> {
    const document = parse(query)
    return (await execute({
        schema,
        document,
        variableValues: variables,
        contextValue: context || mockContext(),
    })) as ExecutionResult<TData>
}

beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret'
    mongoServer = await MongoMemoryServer.create({
        instance: {
            ip: '127.0.0.1',
        },
    })
    await mongoose.connect(mongoServer.getUri())
})

afterAll(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.connection.close()
    await mongoServer.stop()
})

afterEach(async () => {
    const collections = mongoose.connection.collections
    for (const key in collections) {
        await collections[key].deleteMany({})
    }
    jest.clearAllMocks()
})
