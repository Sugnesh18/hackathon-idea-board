import { PrismaClient } from '@prisma/client';
import { encodeTags } from '../src/lib/tags';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient();
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

const need = (map: Record<string, string>, key: string): string => {
  const v = map[key];
  if (!v) throw new Error('Seed reference missing: ' + key);
  return v;
};

const USERS = [
  {
    key: 'asha',
    name: 'Asha Raman',
    email: 'asha.raman@psg.example.edu',
    college: 'PSG College of Technology',
    githubUrl: 'https://github.com/asha-raman',
  },
  {
    key: 'karthik',
    name: 'Karthik Subramanian',
    email: 'karthik.s@cit.example.edu',
    college: 'Coimbatore Institute of Technology',
    githubUrl: 'https://github.com/karthik-s',
  },
  {
    key: 'meera',
    name: 'Meera Iyer',
    email: 'meera.iyer@nitt.example.edu',
    college: 'NIT Tiruchirappalli',
    githubUrl: 'https://github.com/meera-iyer',
  },
  {
    key: 'rahul',
    name: 'Rahul Verma',
    email: 'rahul.verma@vit.example.edu',
    college: 'VIT Vellore',
    githubUrl: 'https://github.com/rahul-verma',
  },
  {
    key: 'divya',
    name: 'Divya Menon',
    email: 'divya.menon@anna.example.edu',
    college: 'Anna University',
    githubUrl: 'https://github.com/divya-menon',
  },
  {
    key: 'arjun',
    name: 'Arjun Nair',
    email: 'arjun.nair@iitm.example.edu',
    college: 'IIT Madras',
    githubUrl: 'https://github.com/arjun-nair',
  },
  {
    key: 'sneha',
    name: 'Sneha Kulkarni',
    email: 'sneha.k@bits.example.edu',
    college: 'BITS Pilani',
    githubUrl: 'https://github.com/sneha-kulkarni',
  },
  {
    key: 'vikram',
    name: 'Vikram Reddy',
    email: 'vikram.reddy@srm.example.edu',
    college: 'SRM Institute of Science and Technology',
    githubUrl: 'https://github.com/vikram-reddy',
  },
];

type RoleSeed = { title: string; description: string; totalSlots: number };
type PitchSeed = {
  key: string;
  author: string;
  title: string;
  hackathonName: string;
  track: string;
  problemStatement: string;
  proposedSolution: string;
  tags: string[];
  demoUrl?: string;
  repoUrl?: string;
  age: number;
  upvoters: string[];
  roles: RoleSeed[];
};

const PITCHES: PitchSeed[] = [
  {
    key: 'agrosense',
    author: 'karthik',
    title: 'AgroSense: LoRa Soil-Moisture Network for Small Farms',
    hackathonName: 'Smart India Hackathon 2026',
    track: 'IoT/Embedded',
    problemStatement:
      'Small farmers over-irrigate or under-irrigate because soil moisture sensors are expensive and need cellular coverage that many villages lack.',
    proposedSolution:
      'Low-cost ESP32 + LoRa sensor nodes report to a single gateway; a mobile dashboard shows field-level moisture and triggers irrigation alerts.',
    tags: ['esp32', 'lora', 'flutter', 'python', 'mqtt'],
    repoUrl: 'https://github.com/example/agrosense',
    age: 9,
    upvoters: ['asha', 'meera', 'rahul', 'divya', 'arjun', 'sneha'],
    roles: [
      {
        title: 'Embedded Engineer',
        description: 'ESP32 firmware, LoRa radio drivers, low-power sleep cycles',
        totalSlots: 2,
      },
      {
        title: 'Mobile Dev',
        description: 'Flutter dashboard with offline cache',
        totalSlots: 1,
      },
      {
        title: 'Data Analyst',
        description: 'Irrigation threshold models from moisture time series',
        totalSlots: 1,
      },
    ],
  },
  {
    key: 'mediqueue',
    author: 'meera',
    title: 'MediQueue: Token-Based OPD Queue Without the Crowd',
    hackathonName: 'HackHealth 2026',
    track: 'HealthTech',
    problemStatement:
      'Government hospital outpatient departments have long physical queues and patients cannot tell how long they will wait.',
    proposedSolution:
      'Patients get a digital token by SMS, see live wait estimates, and doctors call the next token from a simple console.',
    tags: ['nextjs', 'typescript', 'postgres', 'sms', 'figma'],
    demoUrl: 'https://example.com/mediqueue-demo',
    age: 7,
    upvoters: ['karthik', 'asha', 'vikram'],
    roles: [
      {
        title: 'Full-Stack Dev',
        description: 'Token service, queue logic, doctor console',
        totalSlots: 2,
      },
      {
        title: 'UI/UX Designer',
        description: 'Accessible patient flow for low-literacy users',
        totalSlots: 1,
      },
      {
        title: 'ML Engineer',
        description: 'Wait-time estimation from historical visit durations',
        totalSlots: 1,
      },
    ],
  },
  {
    key: 'campuscarbon',
    author: 'divya',
    title: 'CampusCarbon: Live Carbon Footprint Dashboard for Campuses',
    hackathonName: 'GreenTech Hack 2026',
    track: 'Sustainability',
    problemStatement:
      'Colleges have electricity and transport data but no easy way to see their carbon footprint or compare departments.',
    proposedSolution:
      'Ingest meter CSVs and transport logs, convert to CO2e with published emission factors, and show department leaderboards and trends.',
    tags: ['react', 'node', 'd3', 'sqlite', 'csv'],
    repoUrl: 'https://github.com/example/campuscarbon',
    age: 6,
    upvoters: ['asha', 'karthik', 'meera', 'rahul', 'vikram', 'arjun', 'sneha'],
    roles: [
      {
        title: 'Frontend Dev',
        description: 'Dashboard UI and department comparison views',
        totalSlots: 1,
      },
      {
        title: 'Backend Dev',
        description: 'CSV ingestion and emission-factor engine',
        totalSlots: 1,
      },
      {
        title: 'Data Visualization',
        description: 'D3 charts for trends and leaderboards',
        totalSlots: 1,
      },
    ],
  },
  {
    key: 'legallens',
    author: 'arjun',
    title: 'LegalLens: Plain-Language Summaries of Rental Agreements',
    hackathonName: 'Build for Bharat 2026',
    track: 'AI/ML',
    problemStatement:
      'Tenants sign rental agreements full of legal terms they do not understand, and miss clauses about deposits and exit penalties.',
    proposedSolution:
      'Upload an agreement; a fine-tuned model highlights risky clauses and explains each in simple language with a confidence score.',
    tags: ['python', 'transformers', 'fastapi', 'react', 'nlp'],
    demoUrl: 'https://example.com/legallens-demo',
    age: 5,
    upvoters: ['asha', 'karthik', 'divya', 'sneha', 'vikram', 'rahul', 'meera'],
    roles: [
      {
        title: 'ML Engineer',
        description: 'Clause classification fine-tuning and evaluation',
        totalSlots: 2,
      },
      {
        title: 'NLP Researcher',
        description: 'Dataset curation and annotation guidelines',
        totalSlots: 1,
      },
      {
        title: 'Frontend Dev',
        description: 'Upload flow and highlighted-clause viewer',
        totalSlots: 1,
      },
    ],
  },
  {
    key: 'splitsmart',
    author: 'rahul',
    title: 'SplitSmart: One-Tap UPI Expense Splitting for Hostel Groups',
    hackathonName: 'FinHack 2026',
    track: 'FinTech',
    problemStatement:
      'Hostel groups share food, travel and subscriptions but settle up through messy chat threads and forgotten dues.',
    proposedSolution:
      'Create a group, log shared expenses, and generate minimal-transaction settlement with UPI deep links.',
    tags: ['kotlin', 'spring', 'upi', 'postgres'],
    repoUrl: 'https://github.com/example/splitsmart',
    age: 4,
    upvoters: ['asha', 'divya'],
    roles: [
      {
        title: 'Backend Dev',
        description: 'Settlement algorithm and REST API',
        totalSlots: 1,
      },
      {
        title: 'Mobile Dev',
        description: 'Android app with UPI intents',
        totalSlots: 1,
      },
    ],
  },
  {
    key: 'studysync',
    author: 'sneha',
    title: 'StudySync: Match Study Partners by Syllabus and Schedule',
    hackathonName: 'CodeSprint 2026',
    track: 'Web',
    problemStatement:
      'Students struggle to find peers preparing for the same exam at the same pace, so they study alone or in unfocused groups.',
    proposedSolution:
      'Students pick subjects and weekly availability; the app suggests compatible partners and schedules shared focus sessions.',
    tags: ['nextjs', 'prisma', 'tailwind', 'websocket'],
    age: 2,
    upvoters: ['karthik', 'meera', 'arjun'],
    roles: [
      {
        title: 'Frontend Dev',
        description: 'Matching UI and calendar view',
        totalSlots: 1,
      },
      {
        title: 'Backend Dev',
        description: 'Matching algorithm and session scheduling',
        totalSlots: 1,
      },
      {
        title: 'UI/UX Designer',
        description: 'Onboarding and session room design',
        totalSlots: 1,
      },
      {
        title: 'Pitch Presenter',
        description: 'Demo script and 3-minute pitch',
        totalSlots: 1,
      },
    ],
  },
];

type AppSeed = {
  pitch: string;
  role: string;
  user: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WAITLISTED';
  message: string;
};

const APPLICATIONS: AppSeed[] = [
  {
    pitch: 'agrosense',
    role: 'Embedded Engineer',
    user: 'asha',
    status: 'ACCEPTED',
    message:
      'I built an ESP32 weather node with deep sleep and have used SX1276 LoRa modules before.',
  },
  {
    pitch: 'agrosense',
    role: 'Embedded Engineer',
    user: 'rahul',
    status: 'ACCEPTED',
    message:
      'Comfortable with C on STM32 and ESP32; I can own the gateway firmware too.',
  },
  {
    pitch: 'agrosense',
    role: 'Embedded Engineer',
    user: 'divya',
    status: 'WAITLISTED',
    message:
      'Interested in the low-power design side; I have a battery-profiling project to show.',
  },
  {
    pitch: 'agrosense',
    role: 'Mobile Dev',
    user: 'meera',
    status: 'PENDING',
    message:
      'Two Flutter apps shipped with offline sync; happy to share the repos.',
  },
  {
    pitch: 'agrosense',
    role: 'Data Analyst',
    user: 'vikram',
    status: 'PENDING',
    message:
      'I have worked with sensor time-series and can build threshold models in pandas.',
  },
  {
    pitch: 'mediqueue',
    role: 'Full-Stack Dev',
    user: 'vikram',
    status: 'ACCEPTED',
    message:
      'Built a clinic booking app in Next.js and Postgres; can start immediately.',
  },
  {
    pitch: 'mediqueue',
    role: 'Full-Stack Dev',
    user: 'arjun',
    status: 'PENDING',
    message:
      'I can build the doctor console and the token API; strong TypeScript background.',
  },
  {
    pitch: 'mediqueue',
    role: 'UI/UX Designer',
    user: 'sneha',
    status: 'ACCEPTED',
    message:
      'I designed accessibility-first flows for a rural telehealth project.',
  },
  {
    pitch: 'mediqueue',
    role: 'ML Engineer',
    user: 'asha',
    status: 'PENDING',
    message:
      'I can model wait times with gradient boosting and give calibrated estimates.',
  },
  {
    pitch: 'campuscarbon',
    role: 'Backend Dev',
    user: 'karthik',
    status: 'PENDING',
    message:
      'Experienced with CSV pipelines and unit-conversion edge cases in Node.',
  },
  {
    pitch: 'campuscarbon',
    role: 'Frontend Dev',
    user: 'rahul',
    status: 'REJECTED',
    message: 'I like dashboards and can learn D3 quickly.',
  },
  {
    pitch: 'campuscarbon',
    role: 'Data Visualization',
    user: 'arjun',
    status: 'PENDING',
    message:
      'I made an interactive energy-usage explorer with D3 for a class project.',
  },
  {
    pitch: 'legallens',
    role: 'ML Engineer',
    user: 'asha',
    status: 'ACCEPTED',
    message:
      'Fine-tuned DistilBERT for classification on small datasets; can set up the eval harness.',
  },
  {
    pitch: 'legallens',
    role: 'ML Engineer',
    user: 'sneha',
    status: 'PENDING',
    message:
      'I have experience with weak supervision and annotation tooling.',
  },
  {
    pitch: 'legallens',
    role: 'NLP Researcher',
    user: 'divya',
    status: 'ACCEPTED',
    message:
      'I can lead dataset curation and write annotation guidelines for legal text.',
  },
  {
    pitch: 'legallens',
    role: 'NLP Researcher',
    user: 'meera',
    status: 'WAITLISTED',
    message: 'Studied legal NLP papers and can help with error analysis.',
  },
  {
    pitch: 'legallens',
    role: 'Frontend Dev',
    user: 'karthik',
    status: 'PENDING',
    message:
      'I can build the upload flow and a clause highlighter in React.',
  },
  {
    pitch: 'splitsmart',
    role: 'Backend Dev',
    user: 'vikram',
    status: 'ACCEPTED',
    message:
      'I have implemented debt-simplification graphs and know Spring well.',
  },
  {
    pitch: 'splitsmart',
    role: 'Mobile Dev',
    user: 'sneha',
    status: 'ACCEPTED',
    message:
      'Android with Kotlin and Compose; I have used UPI intents before.',
  },
  {
    pitch: 'splitsmart',
    role: 'Mobile Dev',
    user: 'karthik',
    status: 'WAITLISTED',
    message: 'Happy to join as a backup mobile dev if a slot opens.',
  },
  {
    pitch: 'studysync',
    role: 'Frontend Dev',
    user: 'asha',
    status: 'PENDING',
    message:
      'I enjoy building calendar UIs and have a Next.js scheduling project.',
  },
  {
    pitch: 'studysync',
    role: 'UI/UX Designer',
    user: 'divya',
    status: 'PENDING',
    message:
      'I can design onboarding and a distraction-free session room.',
  },
];

type CommentSeed = {
  pitch: string;
  user: string;
  body: string;
  replies: { user: string; body: string }[];
};

const COMMENTS: CommentSeed[] = [
  {
    pitch: 'agrosense',
    user: 'asha',
    body: 'What is the expected range between node and gateway in open farmland?',
    replies: [
      {
        user: 'karthik',
        body: 'Our tests show 2 to 3 km line-of-sight at SF9; we will publish the numbers in the repo.',
      },
    ],
  },
  {
    pitch: 'mediqueue',
    user: 'rahul',
    body: 'Will this work for patients without smartphones?',
    replies: [
      {
        user: 'meera',
        body: 'Yes, tokens are delivered by SMS and a kiosk printout is on the roadmap.',
      },
    ],
  },
  {
    pitch: 'campuscarbon',
    user: 'karthik',
    body: 'Which emission factors are you using for grid electricity?',
    replies: [
      {
        user: 'divya',
        body: 'We will use published national grid factors and make them configurable.',
      },
    ],
  },
  {
    pitch: 'legallens',
    user: 'meera',
    body: 'How do you plan to evaluate clause-risk accuracy?',
    replies: [
      {
        user: 'arjun',
        body: 'A hand-labelled set of 300 clauses with macro-F1 as the main metric.',
      },
      {
        user: 'asha',
        body: 'Happy to help with the eval harness.',
      },
    ],
  },
  {
    pitch: 'studysync',
    user: 'vikram',
    body: 'Is matching based on syllabus only, or also on learning pace?',
    replies: [],
  },
];

async function main() {
  await prisma.comment.deleteMany();
  await prisma.upvote.deleteMany();
  await prisma.application.deleteMany();
  await prisma.roleSlot.deleteMany();
  await prisma.pitch.deleteMany();
  await prisma.user.deleteMany();

  const defaultPasswordHash = hashPassword('password123');
  const userIds: Record<string, string> = {};
  for (const u of USERS) {
    const row = await prisma.user.create({
      data: {
        name: u.name,
        email: u.email,
        college: u.college,
        githubUrl: u.githubUrl,
        passwordHash: defaultPasswordHash,
      },
      select: { id: true },
    });
    userIds[u.key] = row.id;
  }

  const pitchIds: Record<string, string> = {};
  const roleIds: Record<string, string> = {}; // key: pitchKey|roleTitle
  for (const p of PITCHES) {
    const row = await prisma.pitch.create({
      data: {
        title: p.title,
        hackathonName: p.hackathonName,
        track: p.track,
        problemStatement: p.problemStatement,
        proposedSolution: p.proposedSolution,
        techStack: encodeTags(p.tags),
        demoUrl: p.demoUrl,
        repoUrl: p.repoUrl,
        authorId: need(userIds, p.author),
        createdAt: daysAgo(p.age),
        roles: {
          create: p.roles.map((r) => ({
            title: r.title,
            description: r.description,
            totalSlots: r.totalSlots,
          })),
        },
      },
      include: { roles: { select: { id: true, title: true } } },
    });
    pitchIds[p.key] = row.id;
    for (const r of row.roles) roleIds[p.key + '|' + r.title] = r.id;

    await prisma.upvote.createMany({
      data: p.upvoters.map((u) => ({
        userId: need(userIds, u),
        pitchId: row.id,
      })),
    });
  }

  await prisma.application.createMany({
    data: APPLICATIONS.map((a, i) => ({
      userId: need(userIds, a.user),
      pitchId: need(pitchIds, a.pitch),
      roleSlotId: need(roleIds, a.pitch + '|' + a.role),
      message: a.message,
      portfolioUrl: 'https://github.com/' + a.user + '-portfolio',
      status: a.status,
      createdAt: daysAgo(Math.max(1, 8 - (i % 7))),
      decidedAt: a.status === 'PENDING' ? null : daysAgo(1),
    })),
  });

  for (const c of COMMENTS) {
    const parent = await prisma.comment.create({
      data: {
        pitchId: need(pitchIds, c.pitch),
        authorId: need(userIds, c.user),
        body: c.body,
        createdAt: daysAgo(3),
      },
      select: { id: true },
    });
    for (const r of c.replies) {
      await prisma.comment.create({
        data: {
          pitchId: need(pitchIds, c.pitch),
          authorId: need(userIds, r.user),
          body: r.body,
          parentId: parent.id,
          createdAt: daysAgo(2),
        },
      });
    }
  }

  // Derive counters and statuses from real rows so invariants I1-I4 hold.
  const pitches = await prisma.pitch.findMany({
    select: { id: true, roles: { select: { id: true, totalSlots: true } } },
  });
  for (const p of pitches) {
    let allFull = p.roles.length > 0;
    for (const r of p.roles) {
      const filled = await prisma.application.count({
        where: { roleSlotId: r.id, status: 'ACCEPTED' },
      });
      const full = filled >= r.totalSlots;
      if (!full) allFull = false;
      await prisma.roleSlot.update({
        where: { id: r.id },
        data: { filledSlots: filled, status: full ? 'FULL' : 'OPEN' },
      });
    }
    const [upvoteCount, commentCount] = await Promise.all([
      prisma.upvote.count({ where: { pitchId: p.id } }),
      prisma.comment.count({ where: { pitchId: p.id } }),
    ]);
    await prisma.pitch.update({
      where: { id: p.id },
      data: {
        upvoteCount,
        commentCount,
        status: allFull ? 'FULL' : 'OPEN',
      },
    });
  }

  const counts = await Promise.all([
    prisma.user.count(),
    prisma.pitch.count(),
    prisma.roleSlot.count(),
    prisma.application.count(),
    prisma.upvote.count(),
    prisma.comment.count(),
  ]);
  console.log(
    'Seeded users=%d pitches=%d roles=%d applications=%d upvotes=%d comments=%d',
    ...counts
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
