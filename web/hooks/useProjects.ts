import { useQuery } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { Project } from '@/types/project';

type ProjectsResponse = {
    projects: Project[];
};

const GET_PROJECTS = `
    query {
        projects {
            id
            name
            key
        }
    }
`;

export const useProjects = (enabled = true) => {
    return useQuery<ProjectsResponse, Error>({
        queryKey: ['projects'],
        queryFn: async () => {
            return await graphqlClient.request<ProjectsResponse>(GET_PROJECTS);
        },
        enabled
    });
};
