const express = require('express');
const {
  getSkills,
  updateSkill,
  getUsers,
  getStats,
} = require('../controllers/adminController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/skills', getSkills);
router.put('/skills/:id', updateSkill);
router.get('/users', getUsers);
router.get('/stats', getStats);

module.exports = router;