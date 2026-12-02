const Skill = require('../models/Skill');

exports.addSkill = async (req, res, next) => {
  try {
    const { name, type, proofLink } = req.body;
    if (type === 'teach' && !proofLink && !req.file)
      return res.status(400).json({ message: 'Teach skill needs proof (link or file)' });

    const skill = await Skill.create({
      user: req.user.id,
      name,
      type,
      proofLink: proofLink || '',
      proofFile: req.file ? req.file.filename : '',
      status: type === 'teach' ? 'pending' : 'approved', // learn ko approval nahi chahiye
    });
    res.status(201).json({ message: 'Skill added', skill });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'You already added this skill' });
    if (err.name === 'ValidationError')
      return res.status(400).json({ message: Object.values(err.errors)[0].message });
    next(err);
  }
};

exports.getMySkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ skills });
  } catch (err) {
    next(err);
  }
};