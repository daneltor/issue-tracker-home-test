'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { useState } from 'react';
import { useMe } from '@/hooks/useMe';
import { useAuthStore } from '@/store/useAuthStore';

function AuthLoader({ children }: { children: React.ReactNode }) {
    useMe();
    const loading = useAuthStore((s) => s.loading);

    if (loading) {
        return null; 
    }

    return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(() => new QueryClient());

    return (
        <QueryClientProvider client={queryClient}>
            <ChakraProvider value={defaultSystem}>
                <AuthLoader>{children}</AuthLoader>
            </ChakraProvider>
        </QueryClientProvider>
    );
}
