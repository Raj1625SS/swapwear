const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
};

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 60 }),
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

const loginRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const listingRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 2000 }),
  body('category').notEmpty().withMessage('Category is required'),
  body('gender').notEmpty().withMessage('Gender is required'),
  body('size').notEmpty().withMessage('Size is required'),
  body('condition').notEmpty().withMessage('Condition is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('estimatedValue').isFloat({ min: 0 }).withMessage('Estimated value must be a positive number'),
];

module.exports = { handleValidation, registerRules, loginRules, listingRules };
