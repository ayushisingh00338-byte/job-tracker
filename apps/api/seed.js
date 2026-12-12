import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './src/config/db.js';
import User from './src/modules/auth/User.js';
import Application from './src/modules/applications/Application.js';

dotenv.config();

const DEMO_USER = {
  name: 'Abhay Sharma',
  email: 'abhay@abhay-sharma.com.np',
  password: 'DemoPassword123!',
};

function hoursFromNow(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

function buildSeedApplications(userId) {
  return [
    {
      userId,
      company: 'CrowdStrike',
      role: 'SOC Analyst Intern (Threat Detection)',
      status: 'Interview',
      workMode: 'Remote',
      location: 'Bengaluru / Remote (India)',
      salaryRange: '₹45,000 - ₹55,000 / mo',
      jobUrl: 'https://www.crowdstrike.com/careers/',
      priority: 'High',
      tags: ['SOC', 'SIEM', 'MITRE ATT&CK', 'Splunk', 'Incident Response'],
      deadline: hoursFromNow(22),
      notes: `### Interview Prep & Contacts
- **Recruiter:** Priya Nair (priya.nair@crowdstrike-recruiting.example)
- **Round 2 (Technical Panel):** Triage exercise covering phishing headers, PowerShell obfuscation, and Splunk SPL queries.

### Checklist
- [x] Review MITRE ATT&CK Initial Access & Execution tactics
- [ ] Practice SPL queries for anomalous Windows Event IDs (4624, 4625, 4688)
- [ ] Prepare walkthrough of home-lab Wazuh + Suricata alert pipeline`,
      position: 0,
    },
    {
      userId,
      company: 'Razorpay',
      role: 'Full-Stack Developer Intern (Payments Platform)',
      status: 'Interview',
      workMode: 'Hybrid',
      location: 'Bengaluru, Karnataka',
      salaryRange: '₹40,000 / mo',
      jobUrl: 'https://razorpay.com/jobs/',
      priority: 'High',
      tags: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'REST APIs'],
      deadline: hoursFromNow(40),
      notes: `### System Design & Coding Round
- **Referral:** Atria CSE Alumni — Rohan Kulkarni (SDE-2)
- **Focus Topics:** Idempotency keys in payment webhooks, JWT rotation, React state optimization, and MongoDB indexing.

### Notes
- Highlight **Rupyo Digital Wallet** & **Job Tracker** full-stack architecture.`,
      position: 1,
    },
    {
      userId,
      company: 'Cloudflare',
      role: 'Application Security Engineering Intern',
      status: 'Applied',
      workMode: 'Remote',
      location: 'Remote (APAC)',
      salaryRange: '₹60,000 / mo',
      jobUrl: 'https://www.cloudflare.com/careers/',
      priority: 'High',
      tags: ['AppSec', 'OWASP Top 10', 'WAF', 'Node.js', 'TLS'],
      deadline: hoursFromNow(110),
      notes: `### Application Context
Submitted tailored AppSec resume highlighting OWASP remediation, Helmet/CSP hardening, and Express rate-limiting implementations.

- **Follow-up:** Send LinkedIn note to APAC University Recruiting if no update in 5 days.`,
      position: 0,
    },
    {
      userId,
      company: 'CRED',
      role: 'Software Engineer Intern — Backend & Security',
      status: 'Applied',
      workMode: 'Onsite',
      location: 'Indiranagar, Bengaluru',
      salaryRange: '₹50,000 / mo',
      jobUrl: 'https://careers.cred.club/',
      priority: 'Medium',
      tags: ['Node.js', 'Express', 'Redis', 'Security', 'Microservices'],
      deadline: hoursFromNow(-14),
      notes: `### Follow-up Needed (Overdue)
Online assessment link expires or follow-up reminder passed—check candidate portal and reply to recruiter email thread immediately.`,
      position: 1,
    },
    {
      userId,
      company: 'Palo Alto Networks',
      role: 'Junior Security Operations Engineer (Co-op)',
      status: 'Wishlist',
      workMode: 'Hybrid',
      location: 'Bellandur, Bengaluru',
      salaryRange: '₹48,000 / mo',
      jobUrl: 'https://jobs.paloaltonetworks.com/',
      priority: 'High',
      tags: ['SOC', 'XDR', 'Python', 'Threat Hunting', 'Firewall'],
      deadline: hoursFromNow(144),
      notes: `### Before Applying
- Tailor resume bullet points to emphasize Python log-parsing automation and Sigma rule authoring.
- Mention 3rd-year B.Tech CSE coursework at Atria Institute of Technology (Class of 2028).`,
      position: 0,
    },
    {
      userId,
      company: 'Postman',
      role: 'Software Engineering Intern (API Platform)',
      status: 'Wishlist',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      salaryRange: '₹45,000 / mo',
      jobUrl: 'https://www.postman.com/company/careers/',
      priority: 'Medium',
      tags: ['React', 'JavaScript', 'APIs', 'OpenAPI', 'Node.js'],
      deadline: null,
      notes: `### Target Role Notes
Great fit for API design & developer tooling passion. Build a small OpenAPI validator demo and link ` + '`abhay-sharma.com.np`' + ` in cover note.`,
      position: 1,
    },
    {
      userId,
      company: 'Zscaler',
      role: 'Security Research & Threat Intel Intern',
      status: 'Offer',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      salaryRange: '₹52,000 / mo + PPO Track',
      jobUrl: 'https://www.zscaler.com/careers',
      priority: 'High',
      tags: ['Threat Intel', 'AppSec', 'Zero Trust', 'Python', 'SOC'],
      deadline: hoursFromNow(160),
      notes: `### Offer Details
- **Stipend:** ₹52,000/month
- **Duration:** 6 months summer/pre-final year internship
- **Decision Deadline:** Confirm acceptance before next Friday after finishing CrowdStrike final round.`,
      position: 0,
    },
    {
      userId,
      company: 'Atlassian',
      role: 'Software Developer Intern (2027/2028 Batch)',
      status: 'Rejected',
      workMode: 'Remote',
      location: 'Bengaluru (Remote-first)',
      salaryRange: '₹80,000 / mo',
      jobUrl: 'https://www.atlassian.com/company/careers',
      priority: 'Low',
      tags: ['React', 'Java', 'DSA', 'Full-Stack'],
      deadline: null,
      notes: `### Post-Mortem
Cleared HackerRank OA (2/2 problems) but missed cutoff on graph DP follow-up. Re-apply next hiring cycle with stronger timed DP practice.`,
      position: 0,
    },
  ];
}

export async function seedDatabase({ closeConnection = true } = {}) {
  await connectDB(process.env.MONGO_URI);

  let user = await User.findOne({ email: DEMO_USER.email });
  if (!user) {
    const passwordHash = await bcrypt.hash(DEMO_USER.password, 12);
    user = await User.create({
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      passwordHash,
    });
    console.log(`Created demo user: ${DEMO_USER.email}`);
  } else {
    console.log(`Found existing demo user: ${DEMO_USER.email}`);
  }

  await Application.deleteMany({ userId: user._id });
  const seedDocs = buildSeedApplications(user._id);
  await Application.insertMany(seedDocs);

  console.log(`Seeded ${seedDocs.length} sample applications across all Kanban columns.`);
  console.log(`Demo Login -> Email: ${DEMO_USER.email} | Password: ${DEMO_USER.password}`);

  if (closeConnection) {
    await mongoose.connection.close();
  }
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
