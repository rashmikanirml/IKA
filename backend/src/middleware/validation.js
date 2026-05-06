const { body, param, validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const validateUserRegister = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
  validateRequest,
];

const validateGemCreate = [
  body('name').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('price').isFloat({ min: 0 }),
  body('weight').isFloat({ min: 0 }),
  body('category').isIn(['precious', 'semi-precious', 'synthetic', 'organic']),
  body('images').optional(),
  validateRequest,
];

module.exports = {
  validateRequest,
  validateUserRegister,
  validateGemCreate,
};
