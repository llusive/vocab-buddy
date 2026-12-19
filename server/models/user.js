import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const userSchema = new Schema({
  firstName: { type: String, trim: true, required: true },
  lastName: { type: String, trim: true, required: true },
  emailAddress: {
    type: String, trim: true, required: true,
    unique: true
  },
  password: { type: String, required: true, select: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model("user", userSchema);