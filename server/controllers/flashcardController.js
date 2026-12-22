import mongoose from 'mongoose';
import { Flashcard, User } from '../models/index.js'

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const REVIEW_RATINGS = new Set(['good', 'unsure', 'bad']);

const getFlashcards = (req, res, next) => {
  Flashcard.find({ userId: req.userId })
    .then(flashcards => res.status(200).send({ result: 200, data: flashcards }))
    .catch(err => {
      next(err);
    })
}

const getDueFlashcards = (req, res, next) => {
  // Return the oldest due cards first to keep the review queue predictable.
  Flashcard.find({
    userId: req.userId,
    nextReviewAt: { $lte: new Date() }
  })
    .sort({ nextReviewAt: 1 })
    .then(flashcards => res.status(200).send({ result: 200, data: flashcards }))
    .catch(next);
}

const createFlashcard = async (req, res, next) => {
  const userId = req.body?.userId;

  if (!mongoose.isValidObjectId(userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).send({ result: 404, error: 'User not found' });
    }

    // Only the authenticated user may create a card for the supplied owner ID.
    if (req.userId !== userId) {
      return res.status(403).send({ result: 403, error: 'Not authorized' });
    }

    const flashcard = await new Flashcard({
      userId: req.userId,
      word: req.body.word,
      definitions: req.body.definitions
    }).save();

    res.status(201).send({ result: 201, data: flashcard });
  } catch (err) {
    // The unique index is the final guard against duplicate and concurrent creates.
    if (err?.code === 11000) {
      return res.status(409).send({
        result: 409,
        error: 'Flashcard already exists'
      });
    }

    // Invalid client data should be actionable rather than reported as a 500.
    if (err?.name === 'ValidationError' || err?.name === 'CastError') {
      return res.status(400).send({
        result: 400,
        error: err.message
      });
    }

    next(err);
  }
}

const reviewFlashcard = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.flashcardId)) {
    return res.status(400).send({ result: 400, error: 'Invalid flashcard ID' });
  }

  const rating = req.body?.rating;
  if (!REVIEW_RATINGS.has(rating)) {
    return res.status(400).send({
      result: 400,
      error: 'Rating must be good, unsure, or bad'
    });
  }

  try {
    const flashcard = await Flashcard.findOne({
      _id: req.params.flashcardId,
      userId: req.userId
    });

    if (!flashcard) {
      return res.status(404).send({
        result: 404,
        error: 'Flashcard not found'
      });
    }

    const now = new Date();
    if (flashcard.nextReviewAt > now) {
      return res.status(409).send({
        result: 409,
        error: 'Flashcard is not due for review'
      });
    }

    let intervalDays = 1;

    // A bad rating returns in ten minutes; unsure uses one day; good doubles.
    if (rating === 'bad') {
      intervalDays = 10 / (24 * 60);
      flashcard.streak = 0;
      flashcard.lapseCount += 1;
    } else if (rating === 'unsure') {
      flashcard.streak = 0;
    } else {
      intervalDays = Math.max(
        1,
        flashcard.reviewIntervalDays * 2
      );
      flashcard.streak += 1;
      flashcard.bestStreak = Math.max(
        Number(flashcard.bestStreak || 0),
        flashcard.streak
      );
    }

    flashcard.lastReviewedAt = now;
    flashcard.nextReviewAt = new Date(
      now.getTime() + intervalDays * MILLISECONDS_PER_DAY
    );
    flashcard.reviewIntervalDays = intervalDays;
    flashcard.reviewCount += 1;

    await flashcard.save();

    res.status(200).send({ result: 200, data: flashcard });
  } catch (err) {
    next(err);
  }
}

const deleteFlashcard = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.flashcardId)) {
    return res.status(400).send({ result: 400, error: 'Invalid flashcard ID' });
  }

  Flashcard.findOneAndDelete({
    // Scoping by the authenticated owner prevents deletion of another user's card.
    _id: req.params.flashcardId,
    userId: req.userId
  })
    .then(flashcard => {
      if (!flashcard) {
        return res.status(404).send({ result: 404, error: 'Flashcard not found' });
      }
      res.status(200).send({ result: 200, data: flashcard });
    })
    .catch(err => {
      next(err);
    });
}

export {
  getFlashcards,
  getDueFlashcards,
  createFlashcard,
  reviewFlashcard,
  deleteFlashcard
}