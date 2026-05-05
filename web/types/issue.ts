export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type Status = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';

export type IssueUser = {
    id: string;
    name: string;
    email?: string;
};

export type Issue = {
    id: string;
    title: string;
    description?: string | null;
    status: Status;
    priority: Priority;
    assignee?: IssueUser | null;
    labels: string[];
    dueDate?: string | null;
};

export type IssueInput = {
    title?: string;
    description?: string;
    status?: Status;
    priority?: Priority;
    assigneeId?: string | null;
    labels?: string[];
    dueDate?: string | null;
};
