'use strict';
import mongoose from 'mongoose';
import { SavedWord, User } from '../models/index.js'

const getSavedWords = (res) => {
  // finds all saved words
  SavedWord.find({})
    .then(words => res.status(200).send({ result: 200, data: words }))
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message })
    })
}
const createSavedWord = (req, res) => {
  // creates a new saved word using JSON data POSTed in request body
  if (!mongoose.isValidObjectId(req.body.userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  User.findById(req.body.userId)
    .then(user => {
      if (!user) {
        res.status(404).send({ result: 404, error: 'User not found' });
        return null;
      }

      return new SavedWord(req.body).save();
    })
    .then(savedWord => {
      if (!savedWord) {
        return;
      }

      res.status(200).send({ result: 200, data: savedWord });
    })
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message })
    })
}

const deleteSavedWord = (req, res) => {
  // deletes an existing saved word
  if (!mongoose.isValidObjectId(req.params.savedWordId)) {
    return res.status(400).send({ result: 400, error: 'Invalid saved word ID' });
  }

  SavedWord.findByIdAndDelete(req.params.savedWordId)
    .then(savedWord => {
      if (!savedWord) {
        return res.status(404).send({ result: 404, error: 'Saved word not found' });
      }
      res.status(200).send({ result: 200, data: savedWord });
    })
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message });
    });
}

export {
  getSavedWords, createSavedWord, deleteSavedWord
}