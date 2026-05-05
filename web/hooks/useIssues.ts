import { useQuery } from '@tanstack/react-query';
import { graphqlClient } from '@/lib/graphql';
import { Issue } from '@/types/issue';

type IssuesResponse = {
    issues: Issue[];
};

const GET_ISSUES = `
    query Issues($projectId: ID!) {
        issues(projectId: $projectId) {
            id
            title
            description
            status
            priority
            assignee {
                id
                name
            }
            labels
            dueDate
        }
    }
`;

export const useIssues = (projectId?: string) => {
    return useQuery<IssuesResponse, Error>({
        queryKey: ['issues', projectId],
        queryFn: async () => {
            return await graphqlClient.request<IssuesResponse>(GET_ISSUES, { projectId });
        },
        enabled: !!projectId
    });
};
