import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
    email: string;
    password: string;
    name: string;
}

type UserJson = {
    _id?: {
        toString: () => string;
    };
    id?: string;
    __v?: unknown;
    password?: unknown;
};

const UserSchema = new Schema<IUser>({
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    }
},
    {
        timestamps: true
    }
);

UserSchema.set('toJSON', {
    transform: (_doc: unknown, ret: UserJson) => {
        ret.id = ret._id?.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password;

        return ret;
    }
});


export default mongoose.model<IUser>('User', UserSchema);
