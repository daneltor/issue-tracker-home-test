import Issue, { IIssue } from "../models/Issue";
import Project, { IProject } from "../models/Project";
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/auth';
import { requireAuth } from '../middleware/auth';
import { Context } from '../types/context';
import User from "../models/User";
import { CreateIssueArgs, CreateProjectArgs, DeleteIssueArgs, IssuesQueryArgs, LoginArgs, RegisterArgs, UpdateIssueArgs, UpdateIssueStatusArgs } from "../types/args";
import mongoose, { UpdateQuery } from "mongoose";
import { IssuePriority, IssueStatus } from "../models/Enums/Issue";

const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production'
};

const requireNonEmpty = (value: string, fieldName: string) => {
    const trimmed = value.trim();

    if (!trimmed) {
        throw new Error(`${fieldName} is required`);
    }

    return trimmed;
};

const normalizeEmail = (email: string) => requireNonEmpty(email, 'Email').toLowerCase();

const assertObjectId = (id: string, fieldName: string) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error(`Invalid ${fieldName}`);
    }
};

const parseDueDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        throw new Error('Invalid due date');
    }

    return date;
};

const normalizeLabels = (labels?: string[] | null) => {
    if (!labels) return [];

    return labels
        .map((label) => label.trim())
        .filter(Boolean);
};

const ensureAssignee = async (assigneeId: string) => {
    assertObjectId(assigneeId, 'assignee');

    const assignee = await User.findById(assigneeId);
    if (!assignee) {
        throw new Error('Assignee not found');
    }

    return new mongoose.Types.ObjectId(assigneeId);
};

const getOwnedProject = async (projectId: string, userId: string) => {
    assertObjectId(projectId, 'project');

    const project = await Project.findById(projectId);

    if (!project) {
        throw new Error('Project not found');
    }

    if (project.owner.toString() !== userId) {
        throw new Error('Unauthorized');
    }

    return project;
};

const getOwnedIssue = async (issueId: string, userId: string) => {
    assertObjectId(issueId, 'issue');

    const issue = await Issue.findById(issueId).populate('project');
    if (!issue) {
        throw new Error('Issue not found');
    }

    const project = issue.project as unknown as IProject;
    if (!project || project.owner.toString() !== userId) {
        throw new Error('Unauthorized');
    }

    return issue;
};

export const resolvers = {
    Issue: {
        dueDate: (issue: IIssue) => issue.dueDate?.toISOString() ?? null
    },

    Query: {
        hello: () => 'Hello world',

        issues: async (_: unknown, { projectId }: IssuesQueryArgs, context: Context) => {
            const userId = requireAuth(context);

            await getOwnedProject(projectId, userId);

            return await Issue.find({ project: projectId })
                .sort({ createdAt: 1, _id: 1 })
                .populate('assignee')
                .populate('project');
        },

        projects: async (_: unknown, __: unknown, context: Context) => {
            const userId = requireAuth(context);

            return await Project.find({ owner: userId }).populate('owner');
        },

        me: async (_: unknown, __: unknown, context: Context) => {
            const userId = requireAuth(context);
            return await User.findById(userId);
        }
    },

    Mutation: {
        register: async (_: unknown, { name, email, password }: RegisterArgs, context: Context) => {
            const safeName = requireNonEmpty(name, 'Name');
            const safeEmail = normalizeEmail(email);

            if (password.length < 6) {
                throw new Error('Password must be at least 6 characters');
            }

            const existingUser = await User.findOne({ email: safeEmail });

            if (existingUser) {
                throw new Error('User already exists');
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const user = await User.create({
                name: safeName,
                email: safeEmail,
                password: hashedPassword
            });

            const token = generateToken(user.id);

            context.res.cookie('token', token, cookieOptions);

            return user;
        },

        login: async (_: unknown, { email, password }: LoginArgs, context: Context) => {
            const safeEmail = normalizeEmail(email);
            const user = await User.findOne({ email: safeEmail });

            if (!user) {
                throw new Error('Invalid credentials');
            }

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                throw new Error('Invalid credentials');
            }

            const token = generateToken(user.id);

            context.res.cookie('token', token, cookieOptions);

            return user;
        },

        logout: (_: unknown, __: unknown, context: Context) => {
            context.res.clearCookie('token');
            return true;
        },

        createProject: async (_: unknown, { name, key }: CreateProjectArgs, context: Context) => {
            const userId = requireAuth(context);
            const safeName = requireNonEmpty(name, 'Project name');
            const safeKey = requireNonEmpty(key, 'Project key').toUpperCase();

            if (!/^[A-Z][A-Z0-9]{1,5}-?$/.test(safeKey)) {
                throw new Error('Project key must be 2-6 uppercase letters or numbers');
            }

            const existingProject = await Project.findOne({ key: safeKey });

            if (existingProject) {
                throw new Error('Project key already exists');
            }

            const project = await Project.create({
                name: safeName,
                key: safeKey,
                owner: userId
            });

            await project.populate('owner');

            return project;
        },

        createIssue: async (
            _: unknown,
            { title, projectId, description, status, priority, assigneeId, labels, dueDate }: CreateIssueArgs,
            context: Context
        ) => {
            const userId = requireAuth(context);

            await getOwnedProject(projectId, userId);

            const safeTitle = requireNonEmpty(title, 'Issue title');
            const assignee = assigneeId
                ? await ensureAssignee(assigneeId)
                : new mongoose.Types.ObjectId(userId);

            const issue = await Issue.create({
                title: safeTitle,
                description: description?.trim() || undefined,
                status: status ?? IssueStatus.BACKLOG,
                priority: priority ?? IssuePriority.MEDIUM,
                project: projectId,
                creator: userId,
                assignee,
                labels: normalizeLabels(labels),
                dueDate: dueDate ? parseDueDate(dueDate) : undefined
            });

            await issue.populate('assignee');
            await issue.populate('project');

            return issue;
        },

        updateIssueStatus: async (_: unknown, { issueId, status }: UpdateIssueStatusArgs, context: Context) => {
            const userId = requireAuth(context);

            await getOwnedIssue(issueId, userId);

            return await Issue.findByIdAndUpdate(
                issueId,
                { status },
                { new: true }
            ).populate('assignee').populate('project');
        },

        updateIssue: async (_: unknown, { issueId, input }: UpdateIssueArgs, context: Context) => {
            const userId = requireAuth(context);

            await getOwnedIssue(issueId, userId);

            const updateData: Partial<Pick<IIssue, 'title' | 'description' | 'status' | 'priority' | 'assignee' | 'labels' | 'dueDate'>> = {};
            const unsetData: Partial<Record<'assignee' | 'dueDate', 1>> = {};

            if (input.title !== undefined && input.title !== null) {
                updateData.title = requireNonEmpty(input.title, 'Issue title');
            }

            if (input.description !== undefined) {
                updateData.description = input.description?.trim() || undefined;
            }

            if (input.status !== undefined && input.status !== null) updateData.status = input.status;
            if (input.priority !== undefined && input.priority !== null) updateData.priority = input.priority;

            if (input.assigneeId !== undefined) {
                if (input.assigneeId) {
                    updateData.assignee = await ensureAssignee(input.assigneeId);
                } else {
                    unsetData.assignee = 1;
                }
            }

            if (input.labels !== undefined) updateData.labels = normalizeLabels(input.labels);

            if (input.dueDate !== undefined) {
                if (input.dueDate) {
                    updateData.dueDate = parseDueDate(input.dueDate);
                } else {
                    unsetData.dueDate = 1;
                }
            }

            const update: UpdateQuery<IIssue> = Object.keys(unsetData).length
                ? { $set: updateData, $unset: unsetData }
                : updateData;

            const updatedIssue = await Issue.findByIdAndUpdate(
                issueId,
                update,
                { new: true }
            ).populate('assignee').populate('project');

            if (!updatedIssue) {
                throw new Error('Issue not found');
            }

            return updatedIssue;
        },

        deleteIssue: async (_: unknown, { issueId }: DeleteIssueArgs, context: Context) => {
            const userId = requireAuth(context);

            await getOwnedIssue(issueId, userId);

            await Issue.findByIdAndDelete(issueId);
            return true;
        },
    }
};
