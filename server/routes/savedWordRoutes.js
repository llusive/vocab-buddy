import express from 'express';
import { savedWordController } from '../controllers/index.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
// Saved-word routes are authenticated; controllers filter by req.userId.
router.get('/', authenticate, (req, res, next) => {
  savedWordController.getSavedWords(req, res, next);
})
// Adds a POST route to create a saved word
router.post('/create', authenticate, (req, res, next) => {
  savedWordController.createSavedWord(req, res, next);
})

// Adds a DELETE route to delete an existing saved word
router.delete('/:savedWordId', authenticate, (req, res, next) => {
  savedWordController.deleteSavedWord(req, res, next);
})

export default router;