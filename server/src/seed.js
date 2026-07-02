import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from './models/User.js';
import { config } from './config.js';

dotenv.config();

async function run() {
  await mongoose.connect(config.mongoUri);

  await User.deleteMany({ email: /@smartleave\.demo$/ });

  const pass = await bcrypt.hash('Demo123!', 10);

  const hr = await User.create({
    name: 'Alex HR',
    email: 'hr@smartleave.demo',
    passwordHash: pass,
    role: 'hr_admin',
    department: 'Human Resources',
    team: 'HQ',
    leaveBalance: { annual: 25, sick: 10, personal: 5, other: 5 },
    reliabilityScore: 90,
  });

  const mgr = await User.create({
    name: 'Morgan Manager',
    email: 'manager@smartleave.demo',
    passwordHash: pass,
    role: 'manager',
    department: 'Engineering',
    team: 'Team Alpha',
    managerId: null,
    leaveBalance: { annual: 22, sick: 10, personal: 5, other: 5 },
    reliabilityScore: 85,
  });

  for (let i = 1; i <= 5; i++) {
    await User.create({
      name: `Employee ${i}`,
      email: `emp${i}@smartleave.demo`,
      passwordHash: pass,
      role: 'employee',
      department: 'Engineering',
      team: 'Team Alpha',
      managerId: mgr._id,
      leaveBalance: { annual: 18 + i, sick: 10, personal: 5, other: 5 },
      reliabilityScore: 60 + i * 5,
    });
  }

  console.log('Seed complete.');
  console.log('HR: hr@smartleave.demo / Demo123!');
  console.log('Manager: manager@smartleave.demo / Demo123!');
  console.log('Employees: emp1@smartleave.demo … emp5@smartleave.demo / Demo123!');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
