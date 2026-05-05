import { useMutation, useQueryClient } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';

type DeleteIssueVariables = {
    issueId: string;
    projectId: string;
};

type DeleteIssueResponse = {
    deleteIssue: boolean;
};

const DELETE_ISSUE = `
    mutation DeleteIssue($issueId: ID!) {
        deleteIssue(issueId: $issueId)
    }
`;

export const useDeleteIssue = () => {
    const queryClient = useQueryClient();

    return useMutation<DeleteIssueResponse, Error, DeleteIssueVariables>({
        mutationFn: async ({ issueId }) => {
            return graphqlClient.request<DeleteIssueResponse>(DELETE_ISSUE, { issueId });
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['issues', variables.projectId] });
        }
    });
};
