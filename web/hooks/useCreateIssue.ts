import { useMutation, useQueryClient } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { Issue, Priority, Status } from '@/types/issue';

type CreateIssueVariables = {
    title: string;
    projectId: string;
    description?: string;
    status?: Status;
    priority?: Priority;
    labels?: string[];
    dueDate?: string | null;
};

type CreateIssueResponse = {
    createIssue: Issue;
};

const CREATE_ISSUE = `
    mutation CreateIssue(
        $title: String!
        $projectId: ID!
        $description: String
        $status: IssueStatus
        $priority: IssuePriority
        $labels: [String!]
        $dueDate: String
    ) {
        createIssue(
            title: $title
            projectId: $projectId
            description: $description
            status: $status
            priority: $priority
            labels: $labels
            dueDate: $dueDate
        ) {
            id
            title
            status
            priority
            labels
            dueDate
        }
    }
`;

export const useCreateIssue = () => {
    const queryClient = useQueryClient();

    return useMutation<CreateIssueResponse, Error, CreateIssueVariables>({
        mutationFn: async (variables) => {
            return await graphqlClient.request<CreateIssueResponse>(CREATE_ISSUE, variables);
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['issues', variables.projectId]
            });
        }
    });
};
