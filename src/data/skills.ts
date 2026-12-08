import type { SkillModule, SkillPlan, SkillSyllabusEntry, SkillTopic } from '../types/app';
import { PRO_SKILL_SYLLABI } from './syllabi/proSyllabi';
import { TECH_SKILL_SYLLABI } from './syllabi/techSyllabi';

export interface SkillCategoryInfo {
  id: string;
  name: string;
  short: string;
  tagline: string;
  skillSlugs: string[];
}

export interface SkillDetailMeta {
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  demand: string;
  salary: string;
  duration: string;
  competencies: string[];
  recommendedCourses: string[];
}

export const SKILL_CATEGORIES: SkillCategoryInfo[] = [
  {
    "id": "programming",
    "name": "Programming",
    "short": "Code",
    "tagline": "The foundation under every software role — pick one language, go deep, and the rest get easier.",
    "skillSlugs": [
      "python",
      "java",
      "cpp",
      "javascript",
      "typescript"
    ]
  },
  {
    "id": "ai",
    "name": "Artificial Intelligence",
    "short": "AI",
    "tagline": "The fastest-growing hiring category in India — and the one where a strong portfolio outruns a degree.",
    "skillSlugs": [
      "machine-learning",
      "deep-learning",
      "prompt-engineering",
      "computer-vision"
    ]
  },
  {
    "id": "design",
    "name": "Design",
    "short": "Design",
    "tagline": "A portfolio decides these roles, not a certificate. Four tools cover almost every brief you will be handed.",
    "skillSlugs": [
      "figma",
      "photoshop",
      "illustrator",
      "canva"
    ]
  },
  {
    "id": "business",
    "name": "Business",
    "short": "Business",
    "tagline": "Commercial skills that transfer across every industry — and the ones most often missing from technical CVs.",
    "skillSlugs": [
      "marketing",
      "sales",
      "finance",
      "communication"
    ]
  },
  {
    "id": "soft-skills",
    "name": "Soft Skills",
    "short": "Human",
    "tagline": "What decides whether you get promoted after you have been hired. Harder to teach, harder still to fake.",
    "skillSlugs": [
      "leadership",
      "teamwork",
      "time-management",
      "public-speaking",
      "problem-solving"
    ]
  }
];

export const SKILL_TOPICS: SkillTopic[] = [
  {
    "slug": "python",
    "name": "Python",
    "category": "Programming",
    "summary": "The most forgiving first language and the default choice for automation, data work and AI. Readable enough to learn quickly, deep enough to build a career on.",
    "demandNote": "Demand: Very high · Indicative pay: ₹4.0 – 12.0 LPA · Beginner (3 months)",
    "estimatedHours": 90,
    "starterGoals": [
      "Master Core syntax",
      "Master Pandas & NumPy",
      "Master Automation scripting",
      "Master Flask / FastAPI",
      "Build job-ready portfolio in Python"
    ]
  },
  {
    "slug": "java",
    "name": "Java",
    "category": "Programming",
    "summary": "Still the backbone of banking, enterprise and Android systems in India. Verbose by design, which makes large codebases maintainable across big teams.",
    "demandNote": "Demand: High · Indicative pay: ₹4.5 – 14.0 LPA · Intermediate (4 months)",
    "estimatedHours": 120,
    "starterGoals": [
      "Master OOP fundamentals",
      "Master Collections framework",
      "Master Spring Boot",
      "Master JUnit testing",
      "Build job-ready portfolio in Java"
    ]
  },
  {
    "slug": "cpp",
    "name": "C++",
    "category": "Programming",
    "summary": "Where performance is non-negotiable — embedded systems, game engines and competitive programming. Teaches you what the machine is actually doing.",
    "demandNote": "Demand: Steady · Indicative pay: ₹5.0 – 16.0 LPA · Advanced (5 months)",
    "estimatedHours": 150,
    "starterGoals": [
      "Master Pointers & memory",
      "Master STL containers",
      "Master Templates",
      "Master Concurrency",
      "Build job-ready portfolio in C++"
    ]
  },
  {
    "slug": "javascript",
    "name": "JavaScript",
    "category": "Programming",
    "summary": "The only language that runs natively in every browser, and increasingly on the server too. The fastest route from learning to a visible, shareable project.",
    "demandNote": "Demand: Very high · Indicative pay: ₹3.6 – 11.0 LPA · Beginner (3 months)",
    "estimatedHours": 90,
    "starterGoals": [
      "Master DOM manipulation",
      "Master Async & promises",
      "Master ES2023 syntax",
      "Master Node.js basics",
      "Build job-ready portfolio in JavaScript"
    ]
  },
  {
    "slug": "typescript",
    "name": "TypeScript",
    "category": "Programming",
    "summary": "JavaScript with a type system bolted on — now the default for serious frontend work. Catches at compile time the bugs that used to reach production.",
    "demandNote": "Demand: Very high · Indicative pay: ₹5.0 – 15.0 LPA · Intermediate (2 months)",
    "estimatedHours": 60,
    "starterGoals": [
      "Master Type annotations",
      "Master Generics",
      "Master Utility types",
      "Master Typed React",
      "Build job-ready portfolio in TypeScript"
    ]
  },
  {
    "slug": "machine-learning",
    "name": "Machine Learning",
    "category": "Artificial Intelligence",
    "summary": "Train models that find patterns in data and predict outcomes. The groundwork every other AI specialization is built on top of.",
    "demandNote": "Demand: Very high · Indicative pay: ₹6.0 – 18.0 LPA · Intermediate (5 months)",
    "estimatedHours": 150,
    "starterGoals": [
      "Master Regression & classification",
      "Master Feature engineering",
      "Master Scikit-learn",
      "Master Model evaluation",
      "Build job-ready portfolio in Machine Learning"
    ]
  },
  {
    "slug": "deep-learning",
    "name": "Deep Learning",
    "category": "Artificial Intelligence",
    "summary": "Neural networks for problems too messy for classical methods — images, speech and language. Compute-hungry, but the results speak for themselves.",
    "demandNote": "Demand: Very high · Indicative pay: ₹8.0 – 24.0 LPA · Advanced (6 months)",
    "estimatedHours": 180,
    "starterGoals": [
      "Master Neural network architecture",
      "Master PyTorch",
      "Master Transfer learning",
      "Master Model fine-tuning",
      "Build job-ready portfolio in Deep Learning"
    ]
  },
  {
    "slug": "prompt-engineering",
    "name": "Prompt Engineering",
    "category": "Artificial Intelligence",
    "summary": "Get reliable, repeatable output from large language models. The lowest barrier to entry in AI, and increasingly a line item in non-technical job descriptions too.",
    "demandNote": "Demand: Very high · Indicative pay: ₹4.0 – 14.0 LPA · Beginner (6 weeks)",
    "estimatedHours": 48,
    "starterGoals": [
      "Master Prompt structure",
      "Master Few-shot examples",
      "Master Evaluation & testing",
      "Master RAG basics",
      "Build job-ready portfolio in Prompt Engineering"
    ]
  },
  {
    "slug": "computer-vision",
    "name": "Computer Vision",
    "category": "Artificial Intelligence",
    "summary": "Teach systems to interpret images and video — quality inspection on factory lines, document scanning, and safety monitoring on sites.",
    "demandNote": "Demand: High · Indicative pay: ₹7.0 – 20.0 LPA · Advanced (5 months)",
    "estimatedHours": 150,
    "starterGoals": [
      "Master OpenCV",
      "Master Object detection",
      "Master Image segmentation",
      "Master Dataset labeling",
      "Build job-ready portfolio in Computer Vision"
    ]
  },
  {
    "slug": "figma",
    "name": "Figma",
    "category": "Design",
    "summary": "The industry standard for interface design and prototyping. Collaborative by default, which is why nearly every product team in India has standardized on it.",
    "demandNote": "Demand: Very high · Indicative pay: ₹3.5 – 12.0 LPA · Beginner (2 months)",
    "estimatedHours": 60,
    "starterGoals": [
      "Master Auto-layout",
      "Master Components & variants",
      "Master Prototyping",
      "Master Developer handoff",
      "Build job-ready portfolio in Figma"
    ]
  },
  {
    "slug": "photoshop",
    "name": "Photoshop",
    "category": "Design",
    "summary": "Still unmatched for photo retouching, compositing and print-ready artwork. Essential for anyone working in advertising, e-commerce or photography.",
    "demandNote": "Demand: High · Indicative pay: ₹2.8 – 8.0 LPA · Intermediate (3 months)",
    "estimatedHours": 90,
    "starterGoals": [
      "Master Layer masking",
      "Master Retouching",
      "Master Color correction",
      "Master Print export",
      "Build job-ready portfolio in Photoshop"
    ]
  },
  {
    "slug": "illustrator",
    "name": "Illustrator",
    "category": "Design",
    "summary": "Vector work that scales from a business card to a hoarding without losing a pixel — logos, icons, packaging and illustration.",
    "demandNote": "Demand: High · Indicative pay: ₹3.0 – 9.0 LPA · Intermediate (3 months)",
    "estimatedHours": 90,
    "starterGoals": [
      "Master Pen tool mastery",
      "Master Logo construction",
      "Master Typography",
      "Master Print preparation",
      "Build job-ready portfolio in Illustrator"
    ]
  },
  {
    "slug": "canva",
    "name": "Canva",
    "category": "Design",
    "summary": "The fastest way to produce presentable marketing collateral without formal design training. Widely expected in small-business and social media roles.",
    "demandNote": "Demand: Steady · Indicative pay: ₹1.8 – 5.0 LPA · Beginner (3 weeks)",
    "estimatedHours": 24,
    "starterGoals": [
      "Master Template systems",
      "Master Brand kits",
      "Master Social formats",
      "Master Quick video edits",
      "Build job-ready portfolio in Canva"
    ]
  },
  {
    "slug": "marketing",
    "name": "Marketing",
    "category": "Business",
    "summary": "Understand who the customer is, where they are, and what makes them act. Digital channels have made the whole discipline measurable.",
    "demandNote": "Demand: Very high · Indicative pay: ₹3.0 – 12.0 LPA · Beginner (3 months)",
    "estimatedHours": 90,
    "starterGoals": [
      "Master Campaign planning",
      "Master SEO & content",
      "Master Paid ads",
      "Master Analytics",
      "Build job-ready portfolio in Marketing"
    ]
  },
  {
    "slug": "sales",
    "name": "Sales",
    "category": "Business",
    "summary": "The most consistently available entry-level career in India, and one of the few where performance visibly beats pedigree.",
    "demandNote": "Demand: Very high · Indicative pay: ₹2.4 – 10.0 LPA · Beginner (2 months)",
    "estimatedHours": 60,
    "starterGoals": [
      "Master Lead qualification",
      "Master Objection handling",
      "Master CRM discipline",
      "Master Negotiation",
      "Build job-ready portfolio in Sales"
    ]
  },
  {
    "slug": "finance",
    "name": "Finance",
    "category": "Business",
    "summary": "Read a balance sheet, build a budget, and understand where money actually goes. Useful in a finance role and indispensable in any leadership one.",
    "demandNote": "Demand: High · Indicative pay: ₹3.5 – 14.0 LPA · Intermediate (4 months)",
    "estimatedHours": 120,
    "starterGoals": [
      "Master Accounting basics",
      "Master Excel modeling",
      "Master GST & compliance",
      "Master Financial analysis",
      "Build job-ready portfolio in Finance"
    ]
  },
  {
    "slug": "communication",
    "name": "Communication",
    "category": "Business",
    "summary": "Write a clear email, run a useful meeting, and explain your work to someone outside your team. The skill most often cited in promotion decisions.",
    "demandNote": "Demand: Very high · Indicative pay: Applies across every role · Beginner (6 weeks)",
    "estimatedHours": 48,
    "starterGoals": [
      "Master Business writing",
      "Master Active listening",
      "Master Presentation structure",
      "Master Client email etiquette",
      "Build job-ready portfolio in Communication"
    ]
  },
  {
    "slug": "leadership",
    "name": "Leadership",
    "category": "Soft Skills",
    "summary": "Set direction, make decisions with incomplete information, and take responsibility for outcomes you did not personally produce.",
    "demandNote": "Demand: High · Indicative pay: Unlocks senior bands · Advanced (3 months)",
    "estimatedHours": 90,
    "starterGoals": [
      "Master Delegation",
      "Master Feedback conversations",
      "Master Decision-making",
      "Master Conflict resolution",
      "Build job-ready portfolio in Leadership"
    ]
  },
  {
    "slug": "teamwork",
    "name": "Teamwork",
    "category": "Soft Skills",
    "summary": "Do your part reliably, ask for help early, and make the people around you more effective. Every hiring manager screens for it.",
    "demandNote": "Demand: Very high · Indicative pay: Applies across every role · Beginner (4 weeks)",
    "estimatedHours": 32,
    "starterGoals": [
      "Master Collaboration tools",
      "Master Giving credit",
      "Master Handover discipline",
      "Master Cross-team coordination",
      "Build job-ready portfolio in Teamwork"
    ]
  },
  {
    "slug": "time-management",
    "name": "Time Management",
    "category": "Soft Skills",
    "summary": "Decide what actually matters this week and protect the hours to do it. The difference between busy and productive.",
    "demandNote": "Demand: Very high · Indicative pay: Applies across every role · Beginner (3 weeks)",
    "estimatedHours": 24,
    "starterGoals": [
      "Master Prioritization",
      "Master Deep work blocks",
      "Master Realistic estimation",
      "Master Saying no",
      "Build job-ready portfolio in Time Management"
    ]
  },
  {
    "slug": "public-speaking",
    "name": "Public Speaking",
    "category": "Soft Skills",
    "summary": "Hold a room, structure an argument, and survive the questions afterward. Compounding value in interviews, demos and client meetings.",
    "demandNote": "Demand: High · Indicative pay: Applies across every role · Intermediate (6 weeks)",
    "estimatedHours": 48,
    "starterGoals": [
      "Master Talk structure",
      "Master Stage presence",
      "Master Slide discipline",
      "Master Handling Q&A",
      "Build job-ready portfolio in Public Speaking"
    ]
  },
  {
    "slug": "problem-solving",
    "name": "Problem Solving",
    "category": "Soft Skills",
    "summary": "Break a vague complaint into a defined problem, test what you assume, and work toward a fix you can defend.",
    "demandNote": "Demand: Very high · Indicative pay: Applies across every role · Intermediate (6 weeks)",
    "estimatedHours": 48,
    "starterGoals": [
      "Master Root-cause analysis",
      "Master Structured thinking",
      "Master Hypothesis testing",
      "Master Trade-off reasoning",
      "Build job-ready portfolio in Problem Solving"
    ]
  }
];

export const SKILL_DETAILS: Record<string, SkillDetailMeta> = {
  "python": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "₹4.0 – 12.0 LPA",
    "duration": "3 months",
    "competencies": [
      "Core syntax",
      "Pandas & NumPy",
      "Automation scripting",
      "Flask / FastAPI"
    ],
    "recommendedCourses": [
      "Python for Absolute Beginners",
      "Automate Your Job with Python",
      "Data Analysis with Pandas"
    ]
  },
  "java": {
    "level": "Intermediate",
    "demand": "High",
    "salary": "₹4.5 – 14.0 LPA",
    "duration": "4 months",
    "competencies": [
      "OOP fundamentals",
      "Collections framework",
      "Spring Boot",
      "JUnit testing"
    ],
    "recommendedCourses": [
      "Java Fundamentals",
      "Spring Boot REST APIs",
      "Data Structures in Java"
    ]
  },
  "cpp": {
    "level": "Advanced",
    "demand": "Steady",
    "salary": "₹5.0 – 16.0 LPA",
    "duration": "5 months",
    "competencies": [
      "Pointers & memory",
      "STL containers",
      "Templates",
      "Concurrency"
    ],
    "recommendedCourses": [
      "Modern C++ Essentials",
      "DSA with C++",
      "Embedded C++ Basics"
    ]
  },
  "javascript": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "₹3.6 – 11.0 LPA",
    "duration": "3 months",
    "competencies": [
      "DOM manipulation",
      "Async & promises",
      "ES2023 syntax",
      "Node.js basics"
    ],
    "recommendedCourses": [
      "JavaScript from Scratch",
      "Async JavaScript Deep Dive",
      "Build 5 Browser Projects"
    ]
  },
  "typescript": {
    "level": "Intermediate",
    "demand": "Very high",
    "salary": "₹5.0 – 15.0 LPA",
    "duration": "2 months",
    "competencies": [
      "Type annotations",
      "Generics",
      "Utility types",
      "Typed React"
    ],
    "recommendedCourses": [
      "TypeScript for JavaScript Developers",
      "Typed React Patterns",
      "Advanced Generics"
    ]
  },
  "machine-learning": {
    "level": "Intermediate",
    "demand": "Very high",
    "salary": "₹6.0 – 18.0 LPA",
    "duration": "5 months",
    "competencies": [
      "Regression & classification",
      "Feature engineering",
      "Scikit-learn",
      "Model evaluation"
    ],
    "recommendedCourses": [
      "Machine Learning Foundations",
      "Applied ML with Scikit-learn",
      "Feature Engineering in Practice"
    ]
  },
  "deep-learning": {
    "level": "Advanced",
    "demand": "Very high",
    "salary": "₹8.0 – 24.0 LPA",
    "duration": "6 months",
    "competencies": [
      "Neural network architecture",
      "PyTorch",
      "Transfer learning",
      "Model fine-tuning"
    ],
    "recommendedCourses": [
      "Deep Learning with PyTorch",
      "Neural Networks from First Principles",
      "Fine-tuning Pretrained Models"
    ]
  },
  "prompt-engineering": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "₹4.0 – 14.0 LPA",
    "duration": "6 weeks",
    "competencies": [
      "Prompt structure",
      "Few-shot examples",
      "Evaluation & testing",
      "RAG basics"
    ],
    "recommendedCourses": [
      "Practical Prompt Engineering",
      "Building with LLM APIs",
      "Retrieval-Augmented Generation"
    ]
  },
  "computer-vision": {
    "level": "Advanced",
    "demand": "High",
    "salary": "₹7.0 – 20.0 LPA",
    "duration": "5 months",
    "competencies": [
      "OpenCV",
      "Object detection",
      "Image segmentation",
      "Dataset labeling"
    ],
    "recommendedCourses": [
      "Computer Vision with OpenCV",
      "Object Detection in Production",
      "Image Data Pipelines"
    ]
  },
  "figma": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "₹3.5 – 12.0 LPA",
    "duration": "2 months",
    "competencies": [
      "Auto-layout",
      "Components & variants",
      "Prototyping",
      "Developer handoff"
    ],
    "recommendedCourses": [
      "Figma Essentials",
      "Design Systems in Figma",
      "Prototyping for Handoff"
    ]
  },
  "photoshop": {
    "level": "Intermediate",
    "demand": "High",
    "salary": "₹2.8 – 8.0 LPA",
    "duration": "3 months",
    "competencies": [
      "Layer masking",
      "Retouching",
      "Color correction",
      "Print export"
    ],
    "recommendedCourses": [
      "Photoshop for Designers",
      "Product Photo Retouching",
      "Compositing Masterclass"
    ]
  },
  "illustrator": {
    "level": "Intermediate",
    "demand": "High",
    "salary": "₹3.0 – 9.0 LPA",
    "duration": "3 months",
    "competencies": [
      "Pen tool mastery",
      "Logo construction",
      "Typography",
      "Print preparation"
    ],
    "recommendedCourses": [
      "Illustrator Fundamentals",
      "Logo Design Practice",
      "Vector Illustration Studio"
    ]
  },
  "canva": {
    "level": "Beginner",
    "demand": "Steady",
    "salary": "₹1.8 – 5.0 LPA",
    "duration": "3 weeks",
    "competencies": [
      "Template systems",
      "Brand kits",
      "Social formats",
      "Quick video edits"
    ],
    "recommendedCourses": [
      "Canva for Social Media",
      "Brand Kits in Canva",
      "Presentation Design Basics"
    ]
  },
  "marketing": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "₹3.0 – 12.0 LPA",
    "duration": "3 months",
    "competencies": [
      "Campaign planning",
      "SEO & content",
      "Paid ads",
      "Analytics"
    ],
    "recommendedCourses": [
      "Digital Marketing Foundations",
      "Performance Marketing",
      "Content & SEO Strategy"
    ]
  },
  "sales": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "₹2.4 – 10.0 LPA",
    "duration": "2 months",
    "competencies": [
      "Lead qualification",
      "Objection handling",
      "CRM discipline",
      "Negotiation"
    ],
    "recommendedCourses": [
      "Field Sales Fundamentals",
      "B2B Sales Playbook",
      "Negotiation Skills"
    ]
  },
  "finance": {
    "level": "Intermediate",
    "demand": "High",
    "salary": "₹3.5 – 14.0 LPA",
    "duration": "4 months",
    "competencies": [
      "Accounting basics",
      "Excel modeling",
      "GST & compliance",
      "Financial analysis"
    ],
    "recommendedCourses": [
      "Accounting for Non-Accountants",
      "Financial Modeling in Excel",
      "GST Compliance Essentials"
    ]
  },
  "communication": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "Applies across every role",
    "duration": "6 weeks",
    "competencies": [
      "Business writing",
      "Active listening",
      "Presentation structure",
      "Client email etiquette"
    ],
    "recommendedCourses": [
      "Business Communication",
      "Writing That Gets Read",
      "Speaking to Stakeholders"
    ]
  },
  "leadership": {
    "level": "Advanced",
    "demand": "High",
    "salary": "Unlocks senior bands",
    "duration": "3 months",
    "competencies": [
      "Delegation",
      "Feedback conversations",
      "Decision-making",
      "Conflict resolution"
    ],
    "recommendedCourses": [
      "First-Time Managers",
      "Difficult Conversations",
      "Leading Without Authority"
    ]
  },
  "teamwork": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "Applies across every role",
    "duration": "4 weeks",
    "competencies": [
      "Collaboration tools",
      "Giving credit",
      "Handover discipline",
      "Cross-team coordination"
    ],
    "recommendedCourses": [
      "Working in Teams",
      "Collaboration Tools at Work",
      "Remote Team Etiquette"
    ]
  },
  "time-management": {
    "level": "Beginner",
    "demand": "Very high",
    "salary": "Applies across every role",
    "duration": "3 weeks",
    "competencies": [
      "Prioritization",
      "Deep work blocks",
      "Realistic estimation",
      "Saying no"
    ],
    "recommendedCourses": [
      "Productivity Fundamentals",
      "Planning Your Week",
      "Estimating Work Honestly"
    ]
  },
  "public-speaking": {
    "level": "Intermediate",
    "demand": "High",
    "salary": "Applies across every role",
    "duration": "6 weeks",
    "competencies": [
      "Talk structure",
      "Stage presence",
      "Slide discipline",
      "Handling Q&A"
    ],
    "recommendedCourses": [
      "Public Speaking Bootcamp",
      "Presenting with Confidence",
      "Storytelling for Work"
    ]
  },
  "problem-solving": {
    "level": "Intermediate",
    "demand": "Very high",
    "salary": "Applies across every role",
    "duration": "6 weeks",
    "competencies": [
      "Root-cause analysis",
      "Structured thinking",
      "Hypothesis testing",
      "Trade-off reasoning"
    ],
    "recommendedCourses": [
      "Structured Problem Solving",
      "Root Cause Analysis",
      "Critical Thinking at Work"
    ]
  }
};

export const SKILL_SYLLABI: Record<string, SkillSyllabusEntry> = {
  ...TECH_SKILL_SYLLABI,
  ...PRO_SKILL_SYLLABI,
};

export function normalizeSkillSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

export function hasBuiltInSkillSyllabus(slug: string): boolean {
  const cleanSlug = normalizeSkillSlug(slug);
  return Object.prototype.hasOwnProperty.call(SKILL_SYLLABI, cleanSlug);
}

export function getSkillSyllabus(slug: string): SkillSyllabusEntry | undefined {
  const cleanSlug = normalizeSkillSlug(slug);
  return hasBuiltInSkillSyllabus(cleanSlug) ? SKILL_SYLLABI[cleanSlug] : undefined;
}

export function getSkillTopicBySlug(slug: string): SkillTopic | undefined {
  const cleanSlug = normalizeSkillSlug(slug);
  return SKILL_TOPICS.find((t) => t.slug === cleanSlug);
}

function adaptPracticeTask(
  baseTask: string,
  level: 'beginner' | 'intermediate' | 'advanced',
  goal?: string
): string {
  const cleanGoal = goal?.trim();
  if (level === 'intermediate') {
    return `${baseTask} Extend it with realistic edge-case inputs and clean structure.${
      cleanGoal ? ` Align with: ${cleanGoal}.` : ''
    }`;
  }
  if (level === 'advanced') {
    return `${baseTask} Benchmark trade-offs, failure modes, and production-ready quality.${
      cleanGoal ? ` Target outcome: ${cleanGoal}.` : ''
    }`;
  }
  return `${baseTask}${cleanGoal ? ` Goal alignment: ${cleanGoal}.` : ''}`;
}

export function buildStarterSkillPlan(
  slug: string,
  level: 'beginner' | 'intermediate' | 'advanced' = 'beginner',
  goal?: string
): SkillPlan {
  const cleanSlug = normalizeSkillSlug(slug);
  const topic = getSkillTopicBySlug(cleanSlug);
  const details = SKILL_DETAILS[cleanSlug];
  const syllabus = getSkillSyllabus(cleanSlug);
  const name =
    topic?.name ?? cleanSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const cleanGoal = goal?.trim();

  if (syllabus) {
    const levelLabel =
      level === 'beginner'
        ? 'Beginner foundation track'
        : level === 'intermediate'
          ? 'Intermediate applied track'
          : 'Advanced mastery & edge-case track';

    const modules: SkillModule[] = syllabus.modules.map((mod, idx) => ({
      index: idx + 1,
      title: mod.title,
      minutes: mod.minutes,
      concept: mod.concept,
      topics: [...mod.topics],
      summaryNotes: [...mod.summaryNotes],
      exampleSnippet: mod.exampleSnippet,
      commonMistake: mod.commonMistake,
      practiceTask: adaptPracticeTask(mod.practiceTask, level, cleanGoal),
      checkQuestion: mod.checkQuestion,
    }));

    return {
      slug: cleanSlug,
      skill: name,
      level,
      goal: cleanGoal || undefined,
      overview: `${syllabus.overview} (${levelLabel}${cleanGoal ? ` · Goal: ${cleanGoal}` : ''})`,
      keyTopics: [...syllabus.keyTopics],
      summarySheet: [...syllabus.summarySheet],
      schemaVersion: 2,
      isAiCustom: false,
      modules,
      createdAt: new Date().toISOString(),
    };
  }

  const competencies = details?.competencies ?? [
    'Core concepts & terminology',
    'Essential tools & environment setup',
    'Repeatable core workflows',
    'Quality checks & debugging',
    'Applied capstone mini-project',
  ];

  const levelPrefix =
    level === 'beginner'
      ? 'Start from zero with clear mental models and small hands-on steps'
      : level === 'intermediate'
        ? 'Connect fundamentals to repeatable real-world workflows'
        : 'Master edge cases, performance trade-offs, and production standards';

  const customModules: SkillModule[] = [
    {
      index: 1,
      title: `${name} Foundations & Core Terminology`,
      minutes: 30,
      concept: `${levelPrefix}. Understand the core problems ${name} solves, the essential vocabulary practitioners use daily, and how beginners build intuition without memorizing blindly.`,
      topics: [
        `What ${name} is used for`,
        'Core vocabulary & mental models',
        'Inputs, outputs & success criteria',
        'Real-world industry use cases',
      ],
      summaryNotes: [
        `Define ${name} in terms of the problem it solves before learning advanced jargon.`,
        'Group unfamiliar terms into 3 buckets: inputs, process/rules, and final output.',
        'Study 2 real examples first so abstract principles stick to concrete patterns.',
        'Verify understanding by explaining the core loop in two plain sentences.',
      ],
      exampleSnippet: `# ${name} Quick Study Loop\n1. Define Goal -> What output proves this works?\n2. Identify Inputs -> What data/tools do I start with?\n3. Smallest Test -> Run a 10-minute minimal example\n4. Review -> What broke or surprised me?`,
      commonMistake: `Trying to memorize advanced ${name} terminology before practicing one simple end-to-end example.`,
      practiceTask: adaptPracticeTask(
        `Map out 3 practical scenarios where ${name} creates measurable value and identify the inputs and outputs for one of them.`,
        level,
        cleanGoal
      ),
      checkQuestion: `In two plain sentences, what problem does ${name} solve and how do you know an attempt succeeded?`,
    },
    {
      index: 2,
      title: 'Tools, Setup & First Guided Walkthrough',
      minutes: 35,
      concept: `Set up a friction-free practice environment for ${name} and run your first guided exercise so you can iterate quickly and get immediate feedback.`,
      topics: [
        'Free tools & workspace setup',
        'Starter project structure',
        'Fast feedback loop',
        'Reading outputs & errors',
      ],
      summaryNotes: [
        'Keep your starter workspace minimal so setup never blocks daily practice.',
        'Save a working baseline template before experimenting with variations.',
        'Change one variable or step at a time when learning how outputs respond.',
        'Keep a short scratchpad of commands, shortcuts, or checklists you reuse.',
      ],
      exampleSnippet: `Baseline Checklist for ${name}:\n- Workspace ready & reproducible\n- Minimal "Hello World" / starter artifact verified\n- Output checked against expected result`,
      commonMistake: 'Spending hours customizing advanced tools or plugins before finishing a single working starter exercise.',
      practiceTask: adaptPracticeTask(
        `Set up your ${name} workspace using free tools and complete one 15-minute starter exercise from scratch.`,
        level,
        cleanGoal
      ),
      checkQuestion: 'Which step in your setup gave you the clearest feedback, and how can you repeat it in under 2 minutes?',
    },
    {
      index: 3,
      title: `Core ${competencies[0] ?? 'Patterns'} & Repeatable Workflows`,
      minutes: 45,
      concept: `Practice the primary patterns used in ${name} until you can execute them cleanly from memory and adapt them to slightly new requirements.`,
      topics: [
        competencies[0] ?? 'Primary workflow patterns',
        competencies[1] ?? 'Structured execution',
        'Variation & adaptation',
        'Clarity & maintainability',
      ],
      summaryNotes: [
        `80% of everyday ${name} work relies on a small set of repeatable core patterns.`,
        'Rebuild a solved example without looking at the reference to reveal real gaps.',
        'Name every step clearly so another teammate can follow your work.',
        'Test normal inputs first, then immediately test one boundary or empty input.',
      ],
      exampleSnippet: `Pattern Practice Routine:\n1. Study reference -> 2. Close reference -> 3. Rebuild from memory -> 4. Modify 1 constraint -> 5. Verify output`,
      commonMistake: 'Passively reading or copying tutorials without rebuilding a variation independently.',
      practiceTask: adaptPracticeTask(
        `Build one clean example demonstrating core ${name} workflows, then modify two requirements without copying line-by-line.`,
        level,
        cleanGoal
      ),
      checkQuestion: 'What happens to your workflow if one key assumption or input changes unexpectedly?',
    },
    {
      index: 4,
      title: 'Quality Checks, Edge Cases & Debugging',
      minutes: 40,
      concept: `Reliable practitioners in ${name} stand out by catching edge cases early, diagnosing root causes systematically, and applying consistent quality standards.`,
      topics: [
        'Root-cause diagnosis',
        'Edge cases & constraints',
        'Verification checklists',
        'Performance & clarity review',
      ],
      summaryNotes: [
        'Reproduce an issue reliably with a minimal test case before trying random fixes.',
        'Inspect actual values or outputs instead of assuming what happened.',
        'Check boundary conditions: empty, maximum, invalid, or unexpected formats.',
        'Document every recurring bug and its fix in a personal notes log.',
      ],
      exampleSnippet: `3-Point Quality Gate:\n[ ] Correctness: Matches expected output on normal + edge inputs\n[ ] Clarity: Clean structure others can review in 2 minutes\n[ ] Resilience: Handles missing or malformed inputs gracefully`,
      commonMistake: 'Guessing fixes at random instead of isolating which exact step introduced the error.',
      practiceTask: adaptPracticeTask(
        `Audit your previous ${name} exercise with a 3-point checklist (correctness, edge cases, clarity) and fix at least two weak spots.`,
        level,
        cleanGoal
      ),
      checkQuestion: `What is one subtle failure mode in ${name} that looks fine at first glance but breaks in real use?`,
    },
    {
      index: 5,
      title: `Capstone Mini-Project in ${name}`,
      minutes: 55,
      concept: `Combine everything you learned into one concrete, shareable proof-of-work piece in ${name} that demonstrates end-to-end judgment rather than isolated theory.`,
      topics: [
        'Scoping a realistic deliverable',
        'End-to-end execution',
        'Self-review & polish',
        'Presenting outcomes clearly',
      ],
      summaryNotes: [
        'Pick a small, complete problem you can finish and polish rather than an oversized unfinished idea.',
        'Write a brief README or summary explaining the problem, approach, and result.',
        'Test the entire flow end-to-end as a first-time user or reviewer.',
        'Note 2 next improvements so your portfolio story shows engineering/craft awareness.',
      ],
      exampleSnippet: `Capstone Brief Template:\n- Problem: <1 sentence user/business need>\n- Scope: <3 concrete features/deliverables>\n- Proof: <demo, screenshots, metrics, or test output>\n- Next v2: <what you would improve next>`,
      commonMistake: 'Leaving a mini-project half-finished or undocumented so reviewers cannot see what problem it solves.',
      practiceTask: adaptPracticeTask(
        `Create a focused 1-page demo or working artifact in ${name} that solves a realistic problem end-to-end.`,
        level,
        cleanGoal
      ),
      checkQuestion: `If a hiring manager or client reviews your ${name} capstone for 2 minutes, what is the strongest proof of skill they will see?`,
    },
  ];

  const customKeyTopics = Array.from(
    new Set([
      ...competencies,
      `${name} mental models`,
      'Workspace & fast feedback',
      'Core workflow patterns',
      'Debugging & edge cases',
      'Quality checklists',
      'Capstone proof-of-work',
    ])
  ).slice(0, 10);

  const customSummarySheet = [
    `Anchor ${name} around concrete inputs, repeatable steps, and measurable outputs.`,
    'Practice in short build-and-verify loops instead of passive tutorial reading.',
    'Rebuild solved examples from memory with one changed constraint to test real mastery.',
    'Always verify edge cases and failure modes before calling a task complete.',
    `Finish with a documented mini-project in ${name} that proves end-to-end capability.`,
  ];

  return {
    slug: cleanSlug,
    skill: name,
    level,
    goal: cleanGoal || undefined,
    overview:
      topic?.summary ??
      `A structured 5-module ${level} syllabus for ${name}${cleanGoal ? ` focused on: ${cleanGoal}` : ''}. Progress from core mental models and setup to repeatable patterns, quality checks, and a shareable capstone.`,
    keyTopics: customKeyTopics,
    summarySheet: customSummarySheet,
    schemaVersion: 2,
    isAiCustom: false,
    modules: customModules,
    createdAt: new Date().toISOString(),
  };
}
