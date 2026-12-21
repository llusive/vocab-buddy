import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Flashcard, User } from '../models/index.js'

const getPublicUser = (user) => {
  // Saved documents may contain the selected password field after login/save.
  const publicUser = user.toObject();
  delete publicUser.password;
  return publicUser;
};

const sendDatabaseError = (res, err, next) => {
  // Translate known database errors; unexpected failures reach global middleware.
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

  return next(err);
};

const ensureUserOwnership = (req, res) => {
  // The authenticated ID must match the resource ID supplied in the URL.
  if (req.userId !== req.params.userId) {
    res.status(403).send({ result: 403, error: 'Not authorized' });
    return false;
  }

  return true;
};

const getUsers = (req, res, next) => {
  // finds all users
  User.find({})
    .select('-password')
    .then(data => res.status(200).send({ result: 200, data: data }))
    .catch(err => {
      sendDatabaseError(res, err, next);
    })
}

const getCurrentUser = (req, res, next) => {
  User.findById(req.userId)
    .select('-password')
    .then(user => {
      if (!user) {
        return res.status(404).send({ result: 404, error: 'User not found' });
      }

      res.status(200).send({ result: 200, data: user });
    })
    .catch(err => {
      sendDatabaseError(res, err, next);
    });
};

const createUser = (req, res, next) => {
  // creates a new user using JSON data POSTed in request body
  new User(req.body).save()
    .then(user => res.status(201).send({ result: 201, data: getPublicUser(user) }))
    .catch(err => {
      sendDatabaseError(res, err, next);
    })
}

const loginUser = async (req, res, next) => {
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
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 60 * 60 * 1000
    });

    res.status(200).send({
      result: 200,
      data: getPublicUser(user)
    });
  } catch (err) {
    next(err);
  }
};

const logoutUser = (req, res) => {
  res.clearCookie('authToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });

  res.status(200).send({ result: 200, message: 'Logged out' });
};

const updateUser = (req, res, next) => {
  // updates the user matching the ID from the param using JSON data POSTed in request body
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  if (!ensureUserOwnership(req, res)) {
    return;
  }

  // Password changes must use save middleware, not findByIdAndUpdate.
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
      sendDatabaseError(res, err, next);
    });
}

const updatePassword = (req, res, next) => {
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

      // Require proof of the existing password before replacing it.
      const passwordMatches = await user.comparePassword(currentPassword);
      if (!passwordMatches) {
        return res.status(401).send({
          result: 401,
          error: 'Current password is incorrect'
        });
      }

      // Saving triggers the model hook that hashes the new password.
      user.password = newPassword;
      await user.save();

      res.status(200).send({
        result: 200,
        data: getPublicUser(user)
      });
    })
    .catch(err => {
      next(err);
    });
};

const deleteUser = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).send({ result: 400, error: 'Invalid user ID' });
  }

  if (!ensureUserOwnership(req, res)) {
    return;
  }

  try {
    const user = await User.findByIdAndDelete(req.params.userId)
      .select('-password');

    if (!user) {
      return res.status(404).send({ result: 404, error: 'User not found' });
    }

    // MongoDB has no foreign-key cascade, so owned data is removed explicitly.
    await Flashcard.deleteMany({ userId: req.params.userId });

    res.status(200).send({ result: 200, data: user });
  } catch (err) {
    next(err);
  }
}

export {
  getUsers, getCurrentUser, createUser, loginUser, logoutUser, updateUser, updatePassword, deleteUser
}