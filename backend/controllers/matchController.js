const Skill = require('../models/Skill');

exports.getMatches = async (req, res, next) => {
  try {
    const myLearn = await Skill.find({ user: req.user.id, type: 'learn' });
    const myTeach = await Skill.find({ user: req.user.id, type: 'teach', status: 'approved' });
    const learnKeys = myLearn.map((s) => s.nameKey);
    const teachKeys = myTeach.map((s) => s.nameKey);

    const teachers = await Skill.find({
      type: 'teach',
      status: 'approved',
      nameKey: { $in: learnKeys },
      user: { $ne: req.user.id },
    }).populate('user', 'name');

    // mutual: teacher bhi meri koi teach skill seekhna chahta hai
    const matches = await Promise.all(
      teachers.map(async (t) => {
        const mutual = !!(await Skill.exists({
          user: t.user._id,
          type: 'learn',
          nameKey: { $in: teachKeys },
        }));
        return { skill: t.name, teacher: t.user, mutual };
      })
    );
    matches.sort((a, b) => b.mutual - a.mutual);
    res.json({ matches });
  } catch (err) {
    next(err);
  }
};