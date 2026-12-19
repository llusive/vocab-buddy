import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const savedWordSchema = new Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("savedWord", savedWordSchema);