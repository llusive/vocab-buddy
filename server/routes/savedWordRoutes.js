import express from 'express';
import { savedWordController } from '../controllers/index.js';

const router = express.Router();
// Adds a GET route to return all saved words
router.get('/', (req, res) => {
  savedWordController.getSavedWords(res);
})
// Adds a POST route to create a saved word
router.post('/create', (req, res) => {
  savedWordController.createSavedWord(req, res);
})

// Adds a DELETE route to delete an existing saved word
router.delete('/:savedWordId', (req, res) => {
  savedWordController.deleteSavedWord(req, res);
})

export default router;