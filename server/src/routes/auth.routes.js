const router = require('express').Router();
const c = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth');
const requireDb = require('../middleware/requireDb');
const { authLimiter } = require('../middleware/rateLimit');
const { asyncHandler } = require('../utils/helpers');

router.post('/google', requireDb, authLimiter, asyncHandler(c.google));
router.get('/me', requireAuth, requireDb, asyncHandler(c.me));

module.exports = router;