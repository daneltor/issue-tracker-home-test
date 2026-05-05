import { useMutation, useQueryClient } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { useAuthStore } from '@/store/useAuthStore';
import { useProjectStore } from '@/store/useProjectStore';

type LogoutResponse = {
    logout: boolean;
};

const LOGOUT_MUTATION = `
    mutation Logout {
        logout
    }
`;

export const useLogout = () => {
    const queryClient = useQueryClient();
    const logout = useAuthStore((state) => state.logout);
    const clearProject = useProjectStore((state) => state.clearProject);

    return useMutation<LogoutResponse, Error>({
        mutationFn: async () => {
            return graphqlClient.request<LogoutResponse>(LOGOUT_MUTATION);
        },
        onSuccess: () => {
            logout();
            clearProject();
            queryClient.clear();
        }
    });
};
