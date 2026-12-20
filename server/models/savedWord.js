import mongoose from 'mongoose';

const Schema = mongoose.Schema;

// Definitions are embedded because they are read and displayed with their word.
const definitionSchema = new mongoose.Schema({
  definition: { type: String, required: true },
  example: { type: String }
});

const savedWordSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true },
  word: { type: String, required: true, trim: true },
  definitions: [definitionSchema],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("savedWord", savedWordSchema);