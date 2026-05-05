import mongoose, { Schema, Document } from 'mongoose';
import { IssuePriority, IssueStatus } from './Enums/Issue';

export interface IIssue extends Document {
    title: string;
    description?: string;
    status: IssueStatus;
    priority: IssuePriority;
    creator: mongoose.Types.ObjectId;
    assignee?: mongoose.Types.ObjectId;
    project: mongoose.Types.ObjectId;
    labels: string[];
    dueDate?: Date;
}

const IssueSchema = new Schema<IIssue>({
    title: {
        type: String,
        required: true
    },
    description: String,
    status: {
        type: String,
        enum: Object.values(IssueStatus),
        default: IssueStatus.BACKLOG
    },
    priority: {
        type: String,
        enum: Object.values(IssuePriority),
        default: IssuePriority.MEDIUM
    },
    creator: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    assignee: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    labels: {
        type: [String],
        default: []
    },
    dueDate: Date
}, {
    timestamps: true
});

export default mongoose.model<IIssue>('Issue', IssueSchema);
