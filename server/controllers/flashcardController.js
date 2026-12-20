import mongoose from 'mongoose';
import { Flashcard, User } from '../models/index.js'

const getFlashcards = (req, res, next) => {
  Flashcard.find({ userId: req.userId })
    .then(flashcards => res.status(200).send({ result: 200, data: flashcards }))
    .catch(err => {
      next(err);
    })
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

    // The body is untrusted even when it contains a valid user ID.
    if (req.userId !== userId) {
      return res.status(403).send({ result: 403, error: 'Not authorized' });
    }

    const flashcard = await new Flashcard({
      ...req.body,
      userId: req.userId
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

    next(err);
  }
}

const deleteFlashcard = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.flashcardId)) {
    return res.status(400).send({ result: 400, error: 'Invalid flashcard ID' });
  }

  Flashcard.findOneAndDelete({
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
  getFlashcards, createFlashcard, deleteFlashcard
}