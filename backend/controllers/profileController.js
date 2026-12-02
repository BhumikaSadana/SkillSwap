const mongoose = require('mongoose');
const User = require('../models/User');
const Skill = require('../models/Skill');
const Session = require('../models/Session');
const Feedback = require('../models/Feedback');

exports.getProfile = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.userId);
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const [skills, taught, learned, [rating]] = await Promise.all([
      Skill.find({ user: id }),
      Session.countDocuments({ teacher: id, status: 'completed' }),
      Session.countDocuments({ learner: id, status: 'completed' }),
      Feedback.aggregate([
        { $match: { to: id } },
        { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      user,
      skills,
      stats: {
        taught,
        learned,
        avgRating: rating ? Number(rating.avg.toFixed(1)) : 0,
        ratings: rating ? rating.count : 0,
      },
    });
  } catch (err) {
    next(err);
  }
};