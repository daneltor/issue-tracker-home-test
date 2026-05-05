import { useMutation, useQueryClient } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { Issue, IssueInput } from '@/types/issue';

type UpdateIssueVariables = {
    issueId: string;
    projectId: string;
    input: IssueInput;
};

type UpdateIssueResponse = {
    updateIssue: Issue;
};

const UPDATE_ISSUE = `
    mutation UpdateIssue($issueId: ID!, $input: UpdateIssueInput!) {
        updateIssue(issueId: $issueId, input: $input) {
            id
            title
            description
            status
            priority
            labels
            dueDate
            assignee {
                id
                name
            }
        }
    }
`;

export const useUpdateIssue = () => {
    const queryClient = useQueryClient();

    return useMutation<UpdateIssueResponse, Error, UpdateIssueVariables>({
        mutationFn: async ({ issueId, input }) => {
            return graphqlClient.request<UpdateIssueResponse>(UPDATE_ISSUE, { issueId, input });
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['issues', variables.projectId] });
        }
    });
};
