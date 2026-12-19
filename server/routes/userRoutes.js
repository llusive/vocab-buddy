import express from 'express';
import { userController } from '../controllers/index.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Adds a GET route to return the authenticated user
router.get('/me', authenticate, (req, res) => {
  userController.getCurrentUser(req, res);
})

// Adds a GET route to return all users
router.get('/', (req, res) => {
  userController.getUsers(res);
})

// Adds a POST route to create a new user
router.post('/create', (req, res) => {
  userController.createUser(req, res);
})

// Adds a POST route to login a user
router.post('/login', (req, res) => {
  userController.loginUser(req, res);
})

// Adds a POST route to logout a user
router.post('/logout', (req, res) => {
  userController.logoutUser(req, res);
})

// Adds a PATCH route to update an existing user
router.patch('/:userId', authenticate, (req, res) => {
  userController.updateUser(req, res);
})

// Adds a PATCH route to update a user's password
router.patch('/:userId/password', authenticate, (req, res) => {
  userController.updatePassword(req, res);
})

// Adds a DELETE route to delete an existing user
router.delete('/:userId', authenticate, (req, res) => {
  userController.deleteUser(req, res);
})

export default router;