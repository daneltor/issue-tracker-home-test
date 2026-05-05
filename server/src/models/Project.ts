import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
    name: string;
    key: string;
    owner: mongoose.Types.ObjectId;
}

const ProjectSchema = new Schema<IProject>({
    name: {
        type: String,
        required: true
    },
    key: {
        type: String,
        required: true,
        unique: true
    },
    owner: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
},
    {
        timestamps: true
    }
)

export default mongoose.model<IProject>('Project', ProjectSchema);