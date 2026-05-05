import { useMutation } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { useAuthStore } from '@/store/useAuthStore';
import { User } from '@/types/user';

type LoginVariables = {
    email: string;
    password: string;
};

type LoginResponse = {
    login: User;
};

const LOGIN_MUTATION = `
    mutation Login($email: String!, $password: String!) {
        login(email: $email, password: $password) {
            id
            email
            name
        }
    }
`;

export const useLogin = () => {
    const setUser = useAuthStore((s) => s.setUser);

    return useMutation<LoginResponse, Error, LoginVariables>({
        mutationFn: async (variables) => {
            return await graphqlClient.request<LoginResponse>(LOGIN_MUTATION, variables);
        },
        onSuccess: (data) => {
            setUser(data.login);
        }
    });
};
