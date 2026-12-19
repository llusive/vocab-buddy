'use strict';
import mongoose from 'mongoose';
import { User } from '../models/index.js'

const getPublicUser = (user) => {
  const publicUser = user.toObject();
  delete publicUser.password;
  return publicUser;
};

const getUsers = (res) => {
  // finds all users
  User.find({})
    .select('-password')
    .then(data => res.status(200).send({ result: 200, data: data }))
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message })
    })
}
const createUser = (req, res) => {
  // creates a new user using JSON data POSTed in request body
  console.log(req.body)
  new User(req.body).save()
    .then(user => res.status(200).send({ result: 200, data: getPublicUser(user) }))
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message })
    })
}

const updateUser = (req, res) => {
  // updates the user matching the ID from the param using JSON data POSTed in request body
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  const { password, ...profileUpdates } = req.body;
  if (password !== undefined) {
    return res.status(400).send({
      result: 400,
      error: 'Use the password update endpoint'
    });
  }

  User.findByIdAndUpdate(req.params.userId, { ...profileUpdates, updatedAt: new Date() }, { new: true, runValidators: true })
    .select('-password')
    .then(user => {
      if (!user) {
        return res.status(404).send({ result: 404, error: 'User not found' });
      }
      res.status(200).send({ result: 200, data: user });
    })
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message });
    });
}

const updatePassword = (req, res) => {
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).send({
      result: 400,
      error: 'Current password and new password are required'
    });
  }

  User.findById(req.params.userId)
    .select('+password')
    .then(async user => {
      if (!user) {
        return res.status(404).send({ result: 404, error: 'User not found' });
      }

      const passwordMatches = await user.comparePassword(currentPassword);
      if (!passwordMatches) {
        return res.status(401).send({
          result: 401,
          error: 'Current password is incorrect'
        });
      }

      user.password = newPassword;
      await user.save();

      res.status(200).send({
        result: 200,
        data: getPublicUser(user)
      });
    })
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message });
    });
};

const deleteUser = (req, res) => {
  // deletes an existing user
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  User.findByIdAndDelete(req.params.userId)
    .select('-password')
    .then(user => {
      if (!user) {
        return res.status(404).send({ result: 404, error: 'User not found' });
      }
      res.status(200).send({ result: 200, data: user });
    })
    .catch(err => {
      console.log(err);
      res.status(500).send({ result: 500, error: err.message });
    });
}

export {
  getUsers, createUser, updateUser, updatePassword, deleteUser
}