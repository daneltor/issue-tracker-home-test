'use client';

import { useEffect, useState } from 'react';
import { useLogin } from '@/hooks/useLogin';
import { Box, Button, Input, VStack } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';

export default function LoginPage() {
    const { mutate } = useLogin();
    const router = useRouter();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const { user, loading } = useAuthStore();

    useEffect(() => {
        if (!loading && user) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    if (loading) return null;
    if (user) return null;

    return (
        <Box p={10}>
            <VStack gap={4}>
                <Input
                    placeholder="Email"
                    aria-label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <Input
                    placeholder="Password"
                    aria-label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <Button
                    onClick={() =>
                        mutate(
                            { email, password },
                            {
                                onSuccess: () => router.push('/dashboard')
                            }
                        )
                    }
                >
                    Login
                </Button>
            </VStack>
        </Box>
    );
}
