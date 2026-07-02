import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['employee', 'manager', 'hr_admin'],
      default: 'employee',
    },
    department: { type: String, default: 'General', trim: true },
    team: { type: String, default: 'Team A', trim: true },
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    leaveBalance: {
      annual: { type: Number, default: 20 },
      sick: { type: Number, default: 10 },
      personal: { type: Number, default: 5 },
      other: { type: Number, default: 5 },
    },
    reliabilityScore: { type: Number, default: 70, min: 0, max: 100 },
    lastLeaveAt: { type: Date, default: null },
    hiredAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

userSchema.methods.toJSON = function toJSON() {
  const o = this.toObject();
  delete o.passwordHash;
  return o;
};

export const User = mongoose.model('User', userSchema);
