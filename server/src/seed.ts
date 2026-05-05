import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

import { connectDB } from './config/db';
import User from './models/User';
import Project from './models/Project';
import Issue from './models/Issue';
import { IssuePriority, IssueStatus } from './models/Enums/Issue';

async function seed() {
    await connectDB();

    const email = 'demo@example.com';
    const existingProject = await Project.findOne({ key: 'ENG' });

    if (existingProject) {
        await Issue.deleteMany({ project: existingProject._id });
        await Project.deleteOne({ _id: existingProject._id });
    }

    await User.deleteOne({ email });

    const user = await User.create({
        name: 'Demo User',
        email,
        password: await bcrypt.hash('password123', 10),
    });

    const project = await Project.create({
        name: 'Engineering',
        key: 'ENG',
        owner: user._id,
    });

    await Issue.create([
        {
            title: 'Polish issue editor',
            description: 'Add edit and delete controls for issue details.',
            status: IssueStatus.TODO,
            priority: IssuePriority.HIGH,
            labels: ['frontend', 'quality'],
            dueDate: new Date('2026-05-20'),
            creator: user._id,
            assignee: user._id,
            project: project._id,
        },
        {
            title: 'Cover issue mutations',
            description: 'Add resolver and hook tests for update and delete.',
            status: IssueStatus.IN_PROGRESS,
            priority: IssuePriority.URGENT,
            labels: ['tests'],
            dueDate: new Date('2026-05-18'),
            creator: user._id,
            assignee: user._id,
            project: project._id,
        },
        {
            title: 'Record demo flow',
            description: 'Capture the create, filter, edit, and drag-and-drop paths.',
            status: IssueStatus.BACKLOG,
            priority: IssuePriority.MEDIUM,
            labels: ['demo'],
            creator: user._id,
            assignee: user._id,
            project: project._id,
        },
    ]);

    console.log('Seed complete');
    console.log('Demo login: demo@example.com / password123');
}

seed()
    .catch((error: unknown) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
