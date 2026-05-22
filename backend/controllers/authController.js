import User from '../models/userModel.js';
import jwt from 'jsonwebtoken';

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
};

export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    console.log('Register request received:', { name, email });
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    console.log('Checking if user exists...');
    let user = await User.findOne({ email });
    console.log('User lookup complete:', user ? 'Found' : 'Not found');

    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    console.log('Creating new user...');
    user = new User({ name, email, password });
    
    console.log('Saving user to database...');
    await user.save();
    console.log('User saved successfully');

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    console.log('Login request received:', { email });
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }
    
    console.log('Finding user...');
    const user = await User.findOne({ email });
    console.log('User lookup complete:', user ? 'Found' : 'Not found');

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: error.message });
  }
};