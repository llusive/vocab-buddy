import mongoose from 'mongoose';

const Schema = mongoose.Schema;

// Definitions are embedded because they are read and displayed with their word.
const definitionSchema = new mongoose.Schema({
  partOfSpeech: { type: String, trim: true },
  definition: { type: String, required: true },
  example: { type: String }
});

const flashcardSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true },
  word: { type: String, required: true, trim: true },
  definitions: [definitionSchema],
  // New flashcards are immediately eligible for their first review.
  nextReviewAt: { type: Date, default: Date.now },
  lastReviewedAt: { type: Date, default: null },
  reviewIntervalDays: { type: Number, default: 0, min: 0 },
  streak: { type: Number, default: 0, min: 0 },
  bestStreak: { type: Number, default: 0, min: 0 },
  reviewCount: { type: Number, default: 0, min: 0 },
  lapseCount: { type: Number, default: 0, min: 0 },
  createdAt: { type: Date, default: Date.now }
});

// The revision queue is filtered by owner and ordered by due time.
flashcardSchema.index({ userId: 1, nextReviewAt: 1 });

// The collection compares words case-insensitively while scoping uniqueness by user.
flashcardSchema.index(
  { userId: 1, word: 1 },
  {
    unique: true,
    collation: { locale: 'en', strength: 2 }
  }
);

export default mongoose.model("flashcard", flashcardSchema);