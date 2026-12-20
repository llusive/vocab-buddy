import express from 'express';
import { userController } from '../controllers/index.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Restore the current session from the HTTP-only auth cookie.
router.get('/me', authenticate, (req, res, next) => {
  userController.getCurrentUser(req, res, next);
})

// Lists public user data; password is excluded by the controller query.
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

// Profile and password changes require authentication and ownership checks.
router.patch('/:userId', authenticate, (req, res, next) => {
  userController.updateUser(req, res, next);
})

// Password updates use save middleware so the new password is hashed.
router.patch('/:userId/password', authenticate, (req, res, next) => {
  userController.updatePassword(req, res, next);
})

// Adds a DELETE route to delete an existing user
router.delete('/:userId', authenticate, (req, res, next) => {
  userController.deleteUser(req, res, next);
})

export default router;