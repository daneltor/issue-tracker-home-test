import { useMutation } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { useAuthStore } from '@/store/useAuthStore';
import { User } from '@/types/user';

type RegisterVariables = {
    name: string;
    email: string;
    password: string;
};

type RegisterResponse = {
    register: User;
};

const REGISTER_MUTATION = `
    mutation Register($name: String!, $email: String!, $password: String!) {
        register(name: $name, email: $email, password: $password) {
            id
            email
            name
        }
    }
`;

export const useRegister = () => {
    const setUser = useAuthStore((s) => s.setUser);

    return useMutation<RegisterResponse, Error, RegisterVariables>({
        mutationFn: async (variables) => {
            return await graphqlClient.request<RegisterResponse>(REGISTER_MUTATION, variables);
        },
        onSuccess: (data) => {
            setUser(data.register);
        }
    });
};
