import express from 'express';
import { userController } from '../controllers/index.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Adds a GET route to return the authenticated user
router.get('/me', authenticate, (req, res, next) => {
  userController.getCurrentUser(req, res, next);
})

// Adds a GET route to return all users
router.get('/', (req, res, next) => {
  userController.getUsers(req, res, next);
})

// Adds a POST route to create a new user
router.post('/create', (req, res, next) => {
  userController.createUser(req, res, next);
})

// Adds a POST route to login a user
router.post('/login', (req, res, next) => {
  userController.loginUser(req, res, next);
})

// Adds a POST route to logout a user
router.post('/logout', (req, res) => {
  userController.logoutUser(req, res);
})

// Adds a PATCH route to update an existing user
router.patch('/:userId', authenticate, (req, res, next) => {
  userController.updateUser(req, res, next);
})

// Adds a PATCH route to update a user's password
router.patch('/:userId/password', authenticate, (req, res, next) => {
  userController.updatePassword(req, res, next);
})

// Adds a DELETE route to delete an existing user
router.delete('/:userId', authenticate, (req, res, next) => {
  userController.deleteUser(req, res, next);
})

export default router;