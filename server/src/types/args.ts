import { IssuePriority, IssueStatus } from "../models/Enums/Issue";

export interface RegisterArgs {
    name: string;
    email: string;
    password: string;
}

export interface LoginArgs {
    email: string;
    password: string;
}

export interface CreateProjectArgs {
    name: string;
    key: string;
}

export interface CreateIssueArgs {
    title: string;
    projectId: string;
    description?: string;
    status?: IssueStatus;
    priority?: IssuePriority;
    assigneeId?: string;
    labels?: string[];
    dueDate?: string;
}

export interface UpdateIssueStatusArgs {
    issueId: string;
    status: IssueStatus;
}

export interface IssuesQueryArgs {
    projectId: string;
}

export interface UpdateIssueArgs {
    issueId: string;
    input: {
        title?: string | null;
        description?: string | null;
        status?: IssueStatus | null;
        priority?: IssuePriority | null;
        assigneeId?: string | null;
        labels?: string[];
        dueDate?: string | null;
    };
}

export interface DeleteIssueArgs {
    issueId: string;
}
