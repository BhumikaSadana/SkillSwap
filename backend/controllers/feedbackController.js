const Feedback = require('../models/Feedback');
const Session = require('../models/Session');

// Learner, completed session, ek baar
exports.addFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body; 
    const sessionId = req.params.sessionId;
    const session = await Session.findOne({
      _id: sessionId,
      learner: req.user.id,
      status: 'completed',
    });
    if (!session) return res.status(400).json({ message: 'Only learner can rate a completed session' });

    const feedback = await Feedback.create({
      session: session.id,
      from: req.user.id,
      to: session.teacher,
      rating,
      comment,
    });
    res.status(201).json({ message: 'Feedback added', feedback });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already rated' });
    if (err.name === 'ValidationError')
      return res.status(400).json({ message: Object.values(err.errors)[0].message });
    next(err);
  }
};

// Teacher ke feedback + average (AGGREGATION)
exports.getFeedback = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    const teacherId = req.params.teacherId;
    const feedbacks = await Feedback.find({ to: teacherId })
      .populate('from', 'name')
      .sort({ createdAt: -1 });

    const [agg] = await Feedback.aggregate([
      { $match: { to: new mongoose.Types.ObjectId(teacherId) } },
      { $group: { _id: '$to', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    res.json({
      feedbacks,
      average: agg ? Number(agg.avg.toFixed(1)) : 0,
      count: agg ? agg.count : 0,
    });
  } catch (err) {
    next(err);
  }
};