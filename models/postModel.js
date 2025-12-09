import { Schema, model } from "mongoose";

const postSchema = new Schema({
    description: {
        type: String,
        required: true
    },
    image: {
        url: { type: String },
        public_id: { type: String },
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
}, {timestamps: true})

const Post = model('Post', postSchema)

export default Post