
'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { Box, Heading, VStack, Link as ChakraLink } from '@chakra-ui/react';
import NextLink from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuthStore();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) return null;
  if (user) return null;

  return (
    <Box p={5}>
      <Heading as="h1" mb={4}>Issue Tracker</Heading>
      <VStack gap={2} align="start">
        <ChakraLink as={NextLink} href="/login" color="blue.500">
          Login
        </ChakraLink>
        <ChakraLink as={NextLink} href="/register" color="blue.500">
          Register
        </ChakraLink>
      </VStack>
    </Box>
  );
}
