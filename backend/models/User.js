const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // unique index banata hai
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // query mein by default password nahi aayega
    },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    credits: { type: Number, default: 2, min: 0 },
  },
  { timestamps: true }
);

// MIDDLEWARE: save hone se pehle password hash
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// INSTANCE METHOD: login pe password compare
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// JSON mein _id ki jagah id, aur password/__v hata do
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);