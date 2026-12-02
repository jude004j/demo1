import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB } from './config/db.js';
import AdminUser from './models/AdminUser.js';
import Agent from './models/Agent.js';
import Property from './models/Property.js';
import { SEED_AGENTS, SEED_PROPERTIES } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

export async function ensureSeeded() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@estatex.in').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const adminName = process.env.ADMIN_NAME || 'EstateX Administrator';

  const existingAdmin = await AdminUser.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await AdminUser.create({
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'superadmin',
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  let agentCount = await Agent.countDocuments();
  if (agentCount === 0) {
    await Agent.insertMany(SEED_AGENTS);
    agentCount = SEED_AGENTS.length;
    console.log(`Seeded ${agentCount} Chennai advisors`);
  }

  const propCount = await Property.countDocuments();
  if (propCount === 0) {
    const agents = await Agent.find();
    const agentByEmail = new Map(agents.map((a) => [a.email.toLowerCase(), a._id]));

    const docs = SEED_PROPERTIES.map(({ agentEmail, ...rest }) => ({
      ...rest,
      agent: agentByEmail.get(agentEmail?.toLowerCase()) || agents[0]?._id || null,
      viewsCount: 0,
      isSeedData: true,
    }));

    await Property.insertMany(docs);
    console.log(`Seeded ${docs.length} Chennai sample properties (viewsCount=0, real analytics enabled)`);
  }
}

// Run directly via `npm run seed`
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  connectDB(process.env.MONGODB_URI)
    .then(() => ensureSeeded())
    .then(() => {
      console.log('Seed completed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
