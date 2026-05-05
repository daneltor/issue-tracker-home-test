'use client';

import { useEffect, useState } from 'react';
import { useRegister } from '@/hooks/useRegister';
import { Box, Button, Input, VStack } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';

export default function RegisterPage() {
    const { mutate } = useRegister();
    const router = useRouter();

    const [name, setName] = useState('');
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
                    placeholder="Name"
                    aria-label="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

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
                            { name, email, password },
                            {
                                onSuccess: () => router.push('/dashboard')
                            }
                        )
                    }
                >
                    Register
                </Button>
            </VStack>
        </Box>
    );
}
