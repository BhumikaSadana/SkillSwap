const Skill = require('../models/Skill');
const User = require('../models/User');
const Session = require('../models/Session');
const cache = require('../utils/cache');
exports.getSkills = async (req, res, next) => {
  try {
    const q = { type: 'teach' };
    if (req.query.status) q.status = req.query.status;
    const skills = await Skill.find(q).populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ skills });
  } catch (e) { next(e); }
};

exports.updateSkill = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    const skill = await Skill.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!skill) return res.status(404).json({ message: 'Skill not found' });
    await cache.del('admin:stats');
    res.json({ message: `Skill ${status}`, skill });
  } catch (e) { next(e); }
};

exports.getUsers = async (req, res, next) => {
  try {
    res.json({ users: await User.find().sort({ createdAt: -1 }) });
  } catch (e) { next(e); }
};

// AGGREGATION
exports.getStats = async (req, res, next) => {
  try {
    const hit = await cache.get('admin:stats');
    if (hit) return res.json({ ...hit, cached: true });

    const rows = await Skill.aggregate([
      { $match: { type: 'teach' } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const skills = { pending: 0, approved: 0, rejected: 0 };
    rows.forEach((r) => (skills[r._id] = r.count));

    const result = {
      users: await User.countDocuments(),
      sessions: await Session.countDocuments(),
      completed: await Session.countDocuments({ status: 'completed' }),
      skills,
    };

    await cache.set('admin:stats', result, 30);
    res.json(result);
  } catch (e) {
    next(e);
  }
};