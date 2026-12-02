const express = require('express');
const { addFeedback, getFeedback } = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/teacher/:teacherId', getFeedback);
router.post('/:sessionId', addFeedback);

module.exports = router;