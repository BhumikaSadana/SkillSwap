const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, unique: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: [true, 'Rating is required'], min: [1, 'Min 1'], max: [5, 'Max 5'] },
    comment: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

feedbackSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Feedback', feedbackSchema);