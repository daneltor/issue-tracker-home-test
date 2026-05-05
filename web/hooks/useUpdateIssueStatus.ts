import { useMutation, useQueryClient } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { Issue, Status } from '@/types/issue';

type IssuesCache = {
    issues: Issue[];
};

type UpdateIssueStatusVariables = {
    issueId: string;
    status: Status;
    projectId: string;
};

type UpdateIssueStatusResponse = {
    updateIssueStatus: Pick<Issue, 'id' | 'status'>;
};

type UpdateIssueStatusContext = {
    previous?: IssuesCache;
    key: readonly ['issues', string];
};

const MUTATION = `
    mutation UpdateIssueStatus($issueId: ID!, $status: IssueStatus!) {
        updateIssueStatus(issueId: $issueId, status: $status) {
            id
            status
        }
    }
`;

export const useUpdateIssueStatus = () => {
    const queryClient = useQueryClient();

    return useMutation<
        UpdateIssueStatusResponse,
        Error,
        UpdateIssueStatusVariables,
        UpdateIssueStatusContext
    >({
        mutationFn: async ({ issueId, status }) => {
            return graphqlClient.request<UpdateIssueStatusResponse>(MUTATION, { issueId, status });
        },

        onMutate: async ({ issueId, status, projectId }) => {
            const key = ['issues', projectId] as const;

            await queryClient.cancelQueries({ queryKey: key });

            const previous = queryClient.getQueryData<IssuesCache>(key);

            queryClient.setQueryData<IssuesCache>(key, (old) => {
                if (!old) return old;

                return {
                    ...old,
                    issues: old.issues.map((issue) =>
                        issue.id === issueId
                            ? { ...issue, status }
                            : issue
                    )
                };
            });

            return { previous, key };
        },

        onError: (_err, _vars, context) => {
            if (context?.previous) {
                queryClient.setQueryData(context.key, context.previous);
            }
        },

        onSettled: (_data, _err, variables) => {
            queryClient.invalidateQueries({ queryKey: ['issues', variables.projectId] });
        }
    });
};
