import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { useAuthStore } from '@/store/useAuthStore';
import { User } from '@/types/user';

type MeResponse = {
    me: User | null;
};

const ME_QUERY = `
    query Me {
        me {
            id
            email
            name
        }
    }
`;

export const useMe = () => {
    const setUser = useAuthStore((s) => s.setUser);
    const setLoading = useAuthStore((s) => s.setLoading);

    const query = useQuery<MeResponse, Error>({
        queryKey: ['me'],
        queryFn: async () => {
            return await graphqlClient.request<MeResponse>(ME_QUERY);
        },
        retry: false,
    });

    useEffect(() => {
        if (query.isPending) return;

        if (query.data?.me) {
            setUser(query.data.me);
        } else {
            setUser(null);
        }

        setLoading(false);
    }, [query.isPending, query.data, setUser, setLoading]);

    return query;
};
