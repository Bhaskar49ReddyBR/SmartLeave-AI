import mongoose from 'mongoose';

const leaveSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['annual', 'sick', 'personal', 'other'],
      default: 'annual',
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    reason: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    conflict: { type: Boolean, default: false },
    conflictMessage: { type: String, default: '' },
    autoApproved: { type: Boolean, default: false },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    recommendationSummary: { type: String, default: '' },
    aiInsight: { type: mongoose.Schema.Types.Mixed, default: null },
    teamSnapshot: { type: String, default: '' },
    departmentSnapshot: { type: String, default: '' },
  },
  { timestamps: true }
);

leaveSchema.index({ userId: 1, startDate: 1 });
leaveSchema.index({ teamSnapshot: 1, startDate: 1 });
leaveSchema.index({ departmentSnapshot: 1, startDate: 1 });
leaveSchema.index({ status: 1 });

export const Leave = mongoose.model('Leave', leaveSchema);
