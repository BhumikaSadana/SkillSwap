const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // REFERENCE
    name: { type: String, required: [true, 'Skill name is required'], trim: true, maxlength: 60 },
    nameKey: { type: String, index: true }, // lowercase copy, "Video Editing" == "video editing"
    type: { type: String, enum: ['teach', 'learn'], required: true },
    proofLink: { type: String, trim: true, default: '' },
    proofFile: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

// COMPOUND UNIQUE INDEX: ek user ek skill ek type mein ek hi baar
skillSchema.index({ user: 1, nameKey: 1, type: 1 }, { unique: true });

skillSchema.pre('validate', function (next) {
  if (this.name) this.nameKey = this.name.toLowerCase();
  next();
});

skillSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Skill', skillSchema);