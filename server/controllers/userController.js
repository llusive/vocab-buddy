'use strict';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User } from '../models/index.js'

const getPublicUser = (user) => {
  const publicUser = user.toObject();
  delete publicUser.password;
  return publicUser;
};

const sendDatabaseError = (res, err) => {
  if (err?.code === 11000) {
    return res.status(409).send({
      result: 409,
      error: 'Email address already exists'
    });
  }

  if (err?.name === 'ValidationError' || err?.name === 'CastError') {
    return res.status(400).send({
      result: 400,
      error: err.message
    });
  }

  console.log(err);
  return res.status(500).send({ result: 500, error: err.message });
};

const ensureUserOwnership = (req, res) => {
  if (req.userId !== req.params.userId) {
    res.status(403).send({ result: 403, error: 'Not authorized' });
    return false;
  }

  return true;
};

const getUsers = (res) => {
  // finds all users
  User.find({})
    .select('-password')
    .then(data => res.status(200).send({ result: 200, data: data }))
    .catch(err => {
      sendDatabaseError(res, err);
    })
}

const getCurrentUser = (req, res) => {
  User.findById(req.userId)
    .select('-password')
    .then(user => {
      if (!user) {
        return res.status(404).send({ result: 404, error: 'User not found' });
      }

      res.status(200).send({ result: 200, data: user });
    })
    .catch(err => {
      sendDatabaseError(res, err);
    });
};

const createUser = (req, res) => {
  // creates a new user using JSON data POSTed in request body
  new User(req.body).save()
    .then(user => res.status(200).send({ result: 200, data: getPublicUser(user) }))
    .catch(err => {
      sendDatabaseError(res, err);
    })
}

const loginUser = async (req, res) => {
  const { emailAddress, password } = req.body || {};

  if (!emailAddress || !password) {
    return res.status(400).send({
      result: 400,
      error: 'Email address and password are required'
    });
  }

  try {
    const user = await User.findOne({ emailAddress }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).send({
        result: 401,
        error: 'Invalid credentials'
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000
    });

    res.status(200).send({
      result: 200,
      data: getPublicUser(user)
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({ result: 500, error: err.message });
  }
};

const logoutUser = (req, res) => {
  res.clearCookie('authToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });

  res.status(200).send({ result: 200, message: 'Logged out' });
};

const updateUser = (req, res) => {
  // updates the user matching the ID from the param using JSON data POSTed in request body
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  if (!ensureUserOwnership(req, res)) {
    return;
  }

  const { password, ...profileUpdates } = req.body;
  if (password !== undefined) {
    return res.status(400).send({
      result: 400,
      error: 'Use the password update endpoint'
    });
  }

  User.findByIdAndUpdate(req.params.userId, { ...profileUpdates, updatedAt: new Date() }, { returnDocument: 'after', runValidators: true })
    .select('-password')
    .then(user => {
      if (!user) {
        return res.status(404).send({ result: 404, error: 'User not found' });
      }
      res.status(200).send({ result: 200, data: user });
    })
    .catch(err => {
      sendDatabaseError(res, err);
    });
}

const updatePassword = (req, res) => {
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  if (!ensureUserOwnership(req, res)) {
    return;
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

  if (!ensureUserOwnership(req, res)) {
    return;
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
  getUsers, getCurrentUser, createUser, loginUser, logoutUser, updateUser, updatePassword, deleteUser
}