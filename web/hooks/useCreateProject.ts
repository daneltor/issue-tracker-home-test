import { useMutation, useQueryClient } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { Project } from '@/types/project';

type CreateProjectVariables = {
    name: string;
    key: string;
};

type CreateProjectResponse = {
    createProject: Project;
};

const CREATE_PROJECT = `
    mutation CreateProject($name: String!, $key: String!) {
        createProject(name: $name, key: $key) {
            id
            name
            key
        }
    }
`;

export const useCreateProject = () => {
    const queryClient = useQueryClient();

    return useMutation<CreateProjectResponse, Error, CreateProjectVariables>({
        mutationFn: async (variables) => {
            return await graphqlClient.request<CreateProjectResponse>(CREATE_PROJECT, variables);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        }
    });
};
