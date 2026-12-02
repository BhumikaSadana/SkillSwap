const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    skillName: { type: String, required: true, trim: true },
    skillKey: { type: String, index: true },
    date: { type: String, required: [true, 'Date is required'] }, // YYYY-MM-DD
    time: { type: String, required: [true, 'Time is required'] }, // HH:mm
    meetLink: { type: String, required: [true, 'Meet link is required'], trim: true },
    status: { type: String, enum: ['open', 'booked', 'completed'], default: 'open' },
  },
  { timestamps: true }
);

// COMPOUND UNIQUE: teacher ka same date+time pe 2 slots nahi
sessionSchema.index({ teacher: 1, date: 1, time: 1 }, { unique: true });
sessionSchema.index({ status: 1, skillKey: 1 });

// VIRTUAL: DB mein save nahi hota
sessionSchema.virtual('dateTime').get(function () {
  return `${this.date} ${this.time}`;
});

// STATIC METHOD
sessionSchema.statics.findOpen = function (skillKey) {
  const q = { status: 'open' };
  if (skillKey) q.skillKey = skillKey;
  return this.find(q).populate('teacher', 'name').select('-meetLink').sort({ date: 1, time: 1 });
};

sessionSchema.pre('validate', function (next) {
  if (this.skillName) this.skillKey = this.skillName.toLowerCase();
  next();
});

sessionSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Session', sessionSchema);