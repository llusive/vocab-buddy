import express from 'express';
import { flashcardController } from '../controllers/index.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
// Flashcard routes are authenticated; controllers filter by req.userId.
router.get('/', authenticate, (req, res, next) => {
  flashcardController.getFlashcards(req, res, next);
})

// Keep a server-side due query for consumers that do not load the full collection.
router.get('/due', authenticate, (req, res, next) => {
  flashcardController.getDueFlashcards(req, res, next);
})

// Adds a POST route to create a flashcard.
router.post('/create', authenticate, (req, res, next) => {
  flashcardController.createFlashcard(req, res, next);
})

// Schedule changes are calculated server-side from the authenticated card owner.
router.post('/:flashcardId/review', authenticate, (req, res, next) => {
  flashcardController.reviewFlashcard(req, res, next);
})

// Adds a DELETE route to delete an existing flashcard.
router.delete('/:flashcardId', authenticate, (req, res, next) => {
  flashcardController.deleteFlashcard(req, res, next);
})

export default router;