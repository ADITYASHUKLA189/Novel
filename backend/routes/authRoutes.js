import express from 'express';
import { registerUser, loginUser } from '../controllers/authController.js'; // Updated import

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser); // New login route

export default router;