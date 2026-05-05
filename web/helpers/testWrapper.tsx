import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

export function createTestWrapper(queryClient?: QueryClient) {
    const client = queryClient || new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
            mutations: {
                retry: false,
            },
        },
    })

    function TestWrapper({ children }: { children: React.ReactNode }) {
        return React.createElement(
            QueryClientProvider,
            { client },
            children
        )
    }

    return { Wrapper: TestWrapper, queryClient: client }
}