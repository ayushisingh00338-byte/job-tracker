export const DEVELOPER_INFO = {
  name: 'Abhay Sharma',
  education: '3rd-year B.Tech in Computer Science & Engineering',
  college: 'Atria Institute of Technology, Bengaluru (Class of 2028)',
  location: 'Bengaluru, India',
  focusAreas: [
    'Full-Stack Web Development',
    'Cybersecurity (SOC Analyst)',
    'Application Security',
  ],
  portfolioDisplay: 'abhay-sharma.com.np',
  portfolioUrl: 'https://abhay-sharma.com.np',
};

export const MAIN_COLUMNS = [
  {
    id: 'Wishlist',
    title: 'Wishlist',
    accent: 'border-slate-500/40',
    dot: 'bg-slate-400',
    badge: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
  {
    id: 'Applied',
    title: 'Applied',
    accent: 'border-sky-500/40',
    dot: 'bg-sky-400',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  {
    id: 'Interview',
    title: 'Interview',
    accent: 'border-indigo-500/40',
    dot: 'bg-indigo-400',
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
  {
    id: 'Offer',
    title: 'Offer',
    accent: 'border-emerald-500/40',
    dot: 'bg-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
];

export const REJECTED_COLUMN = {
  id: 'Rejected',
  title: 'Rejected',
  accent: 'border-rose-500/40',
  dot: 'bg-rose-400',
  badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export const ALL_STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

export const PRIORITY_STYLES = {
  High: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Low: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

export const WORK_MODE_STYLES = {
  Remote: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  Hybrid: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  Onsite: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
};

function offsetHoursIso(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

export function getStarterSampleApplications() {
  return [
    {
      company: 'CrowdStrike',
      role: 'SOC Analyst Intern (Threat Detection)',
      status: 'Interview',
      workMode: 'Remote',
      location: 'Bengaluru / Remote (India)',
      salaryRange: '₹45,000 - ₹55,000 / mo',
      jobUrl: 'https://www.crowdstrike.com/careers/',
      priority: 'High',
      tags: ['SOC', 'SIEM', 'MITRE ATT&CK', 'Splunk'],
      deadline: offsetHoursIso(22),
      notes: `### Interview Prep & Contacts\n- **Recruiter:** Priya Nair\n- **Round 2:** Triage exercise on phishing headers & Splunk SPL queries.`,
    },
    {
      company: 'Razorpay',
      role: 'Full-Stack Developer Intern (Payments)',
      status: 'Interview',
      workMode: 'Hybrid',
      location: 'Bengaluru, Karnataka',
      salaryRange: '₹40,000 / mo',
      jobUrl: 'https://razorpay.com/jobs/',
      priority: 'High',
      tags: ['React', 'Node.js', 'MongoDB', 'TypeScript'],
      deadline: offsetHoursIso(40),
      notes: `### System Design & Coding\n- Focus on webhook idempotency, JWT security, and MongoDB indexing.`,
    },
    {
      company: 'Cloudflare',
      role: 'Application Security Engineering Intern',
      status: 'Applied',
      workMode: 'Remote',
      location: 'Remote (APAC)',
      salaryRange: '₹60,000 / mo',
      jobUrl: 'https://www.cloudflare.com/careers/',
      priority: 'High',
      tags: ['AppSec', 'OWASP', 'WAF', 'Node.js'],
      deadline: offsetHoursIso(110),
      notes: `Submitted AppSec-tailored resume highlighting OWASP remediation and rate limiting.`,
    },
    {
      company: 'CRED',
      role: 'Software Engineer Intern — Backend & Security',
      status: 'Applied',
      workMode: 'Onsite',
      location: 'Indiranagar, Bengaluru',
      salaryRange: '₹50,000 / mo',
      jobUrl: 'https://careers.cred.club/',
      priority: 'Medium',
      tags: ['Node.js', 'Express', 'Security', 'Redis'],
      deadline: offsetHoursIso(-14),
      notes: `Follow up on online assessment portal and recruiter email thread.`,
    },
    {
      company: 'Palo Alto Networks',
      role: 'Junior Security Operations Engineer (Co-op)',
      status: 'Wishlist',
      workMode: 'Hybrid',
      location: 'Bellandur, Bengaluru',
      salaryRange: '₹48,000 / mo',
      jobUrl: 'https://jobs.paloaltonetworks.com/',
      priority: 'High',
      tags: ['SOC', 'XDR', 'Python', 'Threat Hunting'],
      deadline: offsetHoursIso(144),
      notes: `Tailor resume for Sigma rules & Python log automation before applying.`,
    },
    {
      company: 'Postman',
      role: 'Software Engineering Intern (API Platform)',
      status: 'Wishlist',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      salaryRange: '₹45,000 / mo',
      jobUrl: 'https://www.postman.com/company/careers/',
      priority: 'Medium',
      tags: ['React', 'JavaScript', 'APIs', 'OpenAPI'],
      deadline: null,
      notes: `Include portfolio link abhay-sharma.com.np in application cover note.`,
    },
    {
      company: 'Zscaler',
      role: 'Security Research & Threat Intel Intern',
      status: 'Offer',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      salaryRange: '₹52,000 / mo + PPO Track',
      jobUrl: 'https://www.zscaler.com/careers',
      priority: 'High',
      tags: ['Threat Intel', 'AppSec', 'Zero Trust', 'Python'],
      deadline: offsetHoursIso(160),
      notes: `### Offer Received\n- **Stipend:** ₹52,000/month\n- **Decision Deadline:** Next Friday.`,
    },
    {
      company: 'Atlassian',
      role: 'Software Developer Intern',
      status: 'Rejected',
      workMode: 'Remote',
      location: 'Bengaluru (Remote-first)',
      salaryRange: '₹80,000 / mo',
      jobUrl: 'https://www.atlassian.com/company/careers',
      priority: 'Low',
      tags: ['React', 'Java', 'DSA', 'Full-Stack'],
      deadline: null,
      notes: `Cleared OA 2/2, missed final cutoff on graph DP follow-up.`,
    },
  ];
}
