import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartleave',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  conflictTeamThreshold: parseInt(process.env.CONFLICT_TEAM_THRESHOLD || '3', 10),
  autoApproveMinReliability: parseInt(process.env.AUTO_APPROVE_MIN_RELIABILITY || '75', 10),
  plannedLeaveAdvanceDays: parseInt(process.env.PLANNED_LEAVE_ADVANCE_DAYS || '7', 10),
  aiServiceUrl: process.env.AI_SERVICE_URL || '',
};
