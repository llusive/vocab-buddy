'use strict';
import mongoose from 'mongoose';
import { SavedWord, User } from '../models/index.js'

const getSavedWords = (req, res) => {
  // finds all saved words
  SavedWord.find({ userId: req.userId })
    .then(words => res.status(200).send({ result: 200, data: words }))
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message })
    })
}
const createSavedWord = async (req, res) => {
  // creates a new saved word using JSON data POSTed in request body
  const userId = req.body?.userId;

  if (!mongoose.isValidObjectId(userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).send({ result: 404, error: 'User not found' });
    }

    if (req.userId !== userId) {
      return res.status(403).send({ result: 403, error: 'Not authorized' });
    }

    const savedWord = await new SavedWord({
      ...req.body,
      userId: req.userId
    }).save();

    res.status(201).send({ result: 201, data: savedWord });
  } catch (err) {
    console.log(err);
    res.status(500).send({ result: 500, error: err.message })
  }
}

const deleteSavedWord = (req, res) => {
  // deletes an existing saved word
  if (!mongoose.isValidObjectId(req.params.savedWordId)) {
    return res.status(400).send({ result: 400, error: 'Invalid saved word ID' });
  }

  SavedWord.findOneAndDelete({
    _id: req.params.savedWordId,
    userId: req.userId
  })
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