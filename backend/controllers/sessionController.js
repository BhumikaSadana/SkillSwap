const Session = require('../models/Session');
const Skill = require('../models/Skill');
const User = require('../models/User');

// Teacher slot banata hai (sirf approved skill pe)
exports.addAvailability = async (req, res, next) => {
  try {
    const { skillName, date, time, meetLink } = req.body;
    const ok = await Skill.findOne({
      user: req.user.id,
      nameKey: (skillName || '').toLowerCase(),
      type: 'teach',
      status: 'approved',
    });
    if (!ok) return res.status(403).json({ message: 'Skill not approved by admin yet' });

    const session = await Session.create({ teacher: req.user.id, skillName: ok.name, date, time, meetLink });
    res.status(201).json({ message: 'Slot added', session });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'You already have a slot at this time' });
    if (err.name === 'ValidationError')
      return res.status(400).json({ message: Object.values(err.errors)[0].message });
    next(err);
  }
};

// Open slots (meetLink hidden)
exports.getAvailable = async (req, res, next) => {
  try {
    const { skill = '', date = '', page = 1, limit = 6 } = req.query;
    const q = { status: 'open', teacher: { $ne: req.user.id } };
    if (skill.trim()) q.skillKey = new RegExp(skill.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (date) q.date = date;

    const p = Math.max(parseInt(page) || 1, 1);
    const l = Math.min(parseInt(limit) || 6, 50);
    const [sessions, total] = await Promise.all([
      Session.find(q).populate('teacher', 'name').select('-meetLink')
        .sort({ date: 1, time: 1 }).skip((p - 1) * l).limit(l),
      Session.countDocuments(q),
    ]);
    res.json({ sessions, page: p, pages: Math.ceil(total / l), total });
  } catch (err) {
    next(err);
  }
};

// Book: credits >= 1, atomic (2 log same slot nahi le sakte)
exports.bookSession = async (req, res, next) => {
  try {
    const me = await User.findById(req.user.id);
    if (me.credits < 1) return res.status(400).json({ message: 'Not enough credits' });

    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, status: 'open', teacher: { $ne: req.user.id } },
      { status: 'booked', learner: req.user.id },
      { new: true }
    ).populate('teacher', 'name');
    if (!session) return res.status(400).json({ message: 'Slot not available' });

    res.json({ message: 'Booked', session }); // ab meetLink dikhega
  } catch (err) {
    next(err);
  }
};

// Complete: sirf teacher, sirf ek baar, credits transfer
exports.completeSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, teacher: req.user.id, status: 'booked' },
      { status: 'completed' },
      { new: true }
    );
    if (!session) return res.status(400).json({ message: 'Cannot complete this session' });

    await User.findByIdAndUpdate(session.learner, { $inc: { credits: -1 } });
    await User.findByIdAndUpdate(session.teacher, { $inc: { credits: 1 } });
    res.json({ message: 'Completed, credit transferred', session });
  } catch (err) {
    next(err);
  }
};

// Meri sessions (teacher ya learner)
exports.getMySessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({
      $or: [{ teacher: req.user.id }, { learner: req.user.id }],
    })
      .populate('teacher', 'name')
      .populate('learner', 'name')
      .sort({ date: 1, time: 1 });
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
};