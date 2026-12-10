const router = require('express').Router();
const c = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth');
const requireDb = require('../middleware/requireDb');
const { authLimiter } = require('../middleware/rateLimit');
const { asyncHandler } = require('../utils/helpers');

router.post('/register', requireDb, authLimiter, asyncHandler(c.register));
router.post('/login', requireDb, authLimiter, asyncHandler(c.login));
router.get('/me', requireAuth, requireDb, asyncHandler(c.me));
router.post('/change-password', requireAuth, requireDb, authLimiter, asyncHandler(c.changePassword));

module.exports = router;