import type { Course, CourseModule, CourseLesson } from '../types/app';

export interface CourseMeta {
  group: string;
  state: string;
  certification: string;
  placementAssistance: boolean;
  trainerName: string;
  trainerBio: string;
  projects: string[];
}

export const COURSE_GROUPS: readonly string[] = ["Technology", "Skilled Trades", "Business", "Creative Arts", "Healthcare", "Hospitality", "Competitive Exams"];
export const COURSE_CATEGORIES: readonly string[] = ["Banking", "Caregiver Training", "Carpentry", "Content Creation", "Customer Service", "Data & Operations", "Design & Creative", "Education & Training", "Electrical Technician", "Entrepreneurship", "Finance", "Food Service", "Front Office", "Healthcare", "Healthcare Support", "House Painting", "Housekeeping", "IT & Software", "Manufacturing", "Media & Content", "Medical Reception", "Motion Graphics", "Nursing Assistant", "Photography", "Plumbing", "Police", "Railway", "Renewable Energy", "Retail & Hospitality", "Retail Management", "Robotics & IoT", "SSC Preparation", "Sales", "Sales & Marketing", "Tourism", "UPSC Basics", "Welding"];
export const COURSE_CITIES: readonly string[] = ["Ahmedabad", "Bengaluru", "Chennai", "Jaipur", "Kolkata", "Mumbai", "New Delhi", "Pune"];

export const COURSES: Course[] = [
  {
    "slug": "course-prompt-engineering",
    "id": "course-prompt-engineering",
    "title": "Prompt Engineering for Generative AI",
    "category": "IT & Software",
    "provider": "Tech Mahindra SMART Academy",
    "city": "Online",
    "mode": "Online",
    "duration": "6 weeks · 8 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Get reliable, repeatable output from large language models instead of hoping for a good answer. You will learn prompt structure, evaluation and retrieval, then ship a working AI assistant of your own.",
    "outcomes": [
      "Write structured prompts that produce consistent output",
      "Evaluate and compare model responses against a test set",
      "Build a retrieval-augmented assistant over your own documents",
      "Estimate and control API token costs"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1737641624486-7846df8528dc?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-prompt-engineering-m1",
        "title": "Foundations",
        "lessons": [
          {
            "id": "course-prompt-engineering-m1-l1",
            "title": "How LLMs generate text",
            "duration": "18 min",
            "summary": "Covers How LLMs generate text in Foundations (Prompt Engineering for Generative AI).",
            "type": "video"
          },
          {
            "id": "course-prompt-engineering-m1-l2",
            "title": "Tokens and context windows",
            "duration": "14 min",
            "summary": "Covers Tokens and context windows in Foundations (Prompt Engineering for Generative AI).",
            "type": "reading"
          },
          {
            "id": "course-prompt-engineering-m1-l3",
            "title": "Zero-shot vs few-shot",
            "duration": "14 min",
            "summary": "Covers Zero-shot vs few-shot in Foundations (Prompt Engineering for Generative AI).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-prompt-engineering-m2",
        "title": "Structured prompting",
        "lessons": [
          {
            "id": "course-prompt-engineering-m2-l1",
            "title": "Role and task framing",
            "duration": "18 min",
            "summary": "Covers Role and task framing in Structured prompting (Prompt Engineering for Generative AI).",
            "type": "video"
          },
          {
            "id": "course-prompt-engineering-m2-l2",
            "title": "Output schemas",
            "duration": "14 min",
            "summary": "Covers Output schemas in Structured prompting (Prompt Engineering for Generative AI).",
            "type": "reading"
          },
          {
            "id": "course-prompt-engineering-m2-l3",
            "title": "Chain-of-thought patterns",
            "duration": "14 min",
            "summary": "Covers Chain-of-thought patterns in Structured prompting (Prompt Engineering for Generative AI).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-prompt-engineering-m3",
        "title": "Evaluation",
        "lessons": [
          {
            "id": "course-prompt-engineering-m3-l1",
            "title": "Building a test set",
            "duration": "18 min",
            "summary": "Covers Building a test set in Evaluation (Prompt Engineering for Generative AI).",
            "type": "video"
          },
          {
            "id": "course-prompt-engineering-m3-l2",
            "title": "Scoring rubrics",
            "duration": "14 min",
            "summary": "Covers Scoring rubrics in Evaluation (Prompt Engineering for Generative AI).",
            "type": "reading"
          },
          {
            "id": "course-prompt-engineering-m3-l3",
            "title": "Regression testing prompts",
            "duration": "14 min",
            "summary": "Covers Regression testing prompts in Evaluation (Prompt Engineering for Generative AI).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-prompt-engineering-m4",
        "title": "Building with APIs",
        "lessons": [
          {
            "id": "course-prompt-engineering-m4-l1",
            "title": "Calling model APIs",
            "duration": "18 min",
            "summary": "Covers Calling model APIs in Building with APIs (Prompt Engineering for Generative AI).",
            "type": "video"
          },
          {
            "id": "course-prompt-engineering-m4-l2",
            "title": "Retrieval-augmented generation",
            "duration": "14 min",
            "summary": "Covers Retrieval-augmented generation in Building with APIs (Prompt Engineering for Generative AI).",
            "type": "reading"
          },
          {
            "id": "course-prompt-engineering-m4-l3",
            "title": "Cost control",
            "duration": "25 min",
            "summary": "Covers Cost control in Building with APIs (Prompt Engineering for Generative AI).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-python-programming",
    "id": "course-python-programming",
    "title": "Python Programming for Beginners",
    "category": "IT & Software",
    "provider": "स्वYAM",
    "city": "Online",
    "mode": "Online",
    "duration": "About 16 hours · self-paced",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Learn Python from your very first line of code to small real projects. Every lesson shows working code with the output it really prints, and each module ends in a project you build yourself.",
    "outcomes": [
      "Write, run and debug Python programs on a computer or a phone",
      "Use loops, lists, dictionaries and functions to solve everyday problems",
      "Read and write files, CSV and JSON, and handle errors cleanly",
      "Build and share small projects such as a GST bill and a shop stock manager"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-python-programming-m1",
        "title": "Getting Started with Python",
        "lessons": [
          {
            "id": "course-python-programming-m1-l1",
            "title": "Your first program",
            "duration": "18 min",
            "summary": "Covers Your first program in Getting Started with Python (Python Programming for Beginners).",
            "type": "video"
          },
          {
            "id": "course-python-programming-m1-l2",
            "title": "Variables and types",
            "duration": "14 min",
            "summary": "Covers Variables and types in Getting Started with Python (Python Programming for Beginners).",
            "type": "reading"
          },
          {
            "id": "course-python-programming-m1-l3",
            "title": "Input, comments and errors",
            "duration": "14 min",
            "summary": "Covers Input, comments and errors in Getting Started with Python (Python Programming for Beginners).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-python-programming-m2",
        "title": "Making Decisions and Repeating Work",
        "lessons": [
          {
            "id": "course-python-programming-m2-l1",
            "title": "if, elif and else",
            "duration": "18 min",
            "summary": "Covers if, elif and else in Making Decisions and Repeating Work (Python Programming for Beginners).",
            "type": "video"
          },
          {
            "id": "course-python-programming-m2-l2",
            "title": "while and for loops",
            "duration": "14 min",
            "summary": "Covers while and for loops in Making Decisions and Repeating Work (Python Programming for Beginners).",
            "type": "reading"
          },
          {
            "id": "course-python-programming-m2-l3",
            "title": "break and continue",
            "duration": "14 min",
            "summary": "Covers break and continue in Making Decisions and Repeating Work (Python Programming for Beginners).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-python-programming-m3",
        "title": "Working with Collections of Data",
        "lessons": [
          {
            "id": "course-python-programming-m3-l1",
            "title": "Strings in depth",
            "duration": "18 min",
            "summary": "Covers Strings in depth in Working with Collections of Data (Python Programming for Beginners).",
            "type": "video"
          },
          {
            "id": "course-python-programming-m3-l2",
            "title": "Lists and comprehensions",
            "duration": "14 min",
            "summary": "Covers Lists and comprehensions in Working with Collections of Data (Python Programming for Beginners).",
            "type": "reading"
          },
          {
            "id": "course-python-programming-m3-l3",
            "title": "Tuples, sets and dictionaries",
            "duration": "14 min",
            "summary": "Covers Tuples, sets and dictionaries in Working with Collections of Data (Python Programming for Beginners).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-python-programming-m4",
        "title": "Functions and Modules",
        "lessons": [
          {
            "id": "course-python-programming-m4-l1",
            "title": "Writing functions",
            "duration": "18 min",
            "summary": "Covers Writing functions in Functions and Modules (Python Programming for Beginners).",
            "type": "video"
          },
          {
            "id": "course-python-programming-m4-l2",
            "title": "Scope",
            "duration": "14 min",
            "summary": "Covers Scope in Functions and Modules (Python Programming for Beginners).",
            "type": "reading"
          },
          {
            "id": "course-python-programming-m4-l3",
            "title": "math, random, datetime and pip",
            "duration": "14 min",
            "summary": "Covers math, random, datetime and pip in Functions and Modules (Python Programming for Beginners).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-python-programming-m5",
        "title": "Files, Errors and Objects",
        "lessons": [
          {
            "id": "course-python-programming-m5-l1",
            "title": "Text and CSV files",
            "duration": "18 min",
            "summary": "Covers Text and CSV files in Files, Errors and Objects (Python Programming for Beginners).",
            "type": "video"
          },
          {
            "id": "course-python-programming-m5-l2",
            "title": "try and except",
            "duration": "14 min",
            "summary": "Covers try and except in Files, Errors and Objects (Python Programming for Beginners).",
            "type": "reading"
          },
          {
            "id": "course-python-programming-m5-l3",
            "title": "Classes and inheritance",
            "duration": "14 min",
            "summary": "Covers Classes and inheritance in Files, Errors and Objects (Python Programming for Beginners).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-python-programming-m6",
        "title": "Real Projects and Next Steps",
        "lessons": [
          {
            "id": "course-python-programming-m6-l1",
            "title": "JSON and automation",
            "duration": "18 min",
            "summary": "Covers JSON and automation in Real Projects and Next Steps (Python Programming for Beginners).",
            "type": "video"
          },
          {
            "id": "course-python-programming-m6-l2",
            "title": "A first look at pandas",
            "duration": "14 min",
            "summary": "Covers A first look at pandas in Real Projects and Next Steps (Python Programming for Beginners).",
            "type": "reading"
          },
          {
            "id": "course-python-programming-m6-l3",
            "title": "Git, GitHub and a portfolio",
            "duration": "25 min",
            "summary": "Covers Git, GitHub and a portfolio in Real Projects and Next Steps (Python Programming for Beginners).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-full-stack",
    "id": "course-full-stack",
    "title": "Full Stack Web Development",
    "category": "IT & Software",
    "provider": "Nexus Web Solutions",
    "city": "Pune",
    "mode": "Hybrid",
    "duration": "6 months · 12 hrs/week",
    "level": "Intermediate",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Go from a blank editor to a deployed application. Frontend with React, a real API and database behind it, authentication that works, and a deploy pipeline you understand end to end.",
    "outcomes": [
      "Build responsive interfaces with React and TypeScript",
      "Design and expose a REST API backed by a database",
      "Implement authentication and protected routes",
      "Deploy and monitor a production application"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1534665482403-a909d0d97c67?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-full-stack-m1",
        "title": "Frontend core",
        "lessons": [
          {
            "id": "course-full-stack-m1-l1",
            "title": "HTML, CSS & responsive layout",
            "duration": "18 min",
            "summary": "Covers HTML, CSS & responsive layout in Frontend core (Full Stack Web Development).",
            "type": "video"
          },
          {
            "id": "course-full-stack-m1-l2",
            "title": "JavaScript essentials",
            "duration": "14 min",
            "summary": "Covers JavaScript essentials in Frontend core (Full Stack Web Development).",
            "type": "reading"
          },
          {
            "id": "course-full-stack-m1-l3",
            "title": "React components & state",
            "duration": "14 min",
            "summary": "Covers React components & state in Frontend core (Full Stack Web Development).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-full-stack-m2",
        "title": "TypeScript & tooling",
        "lessons": [
          {
            "id": "course-full-stack-m2-l1",
            "title": "Types and generics",
            "duration": "18 min",
            "summary": "Covers Types and generics in TypeScript & tooling (Full Stack Web Development).",
            "type": "video"
          },
          {
            "id": "course-full-stack-m2-l2",
            "title": "Build tools",
            "duration": "14 min",
            "summary": "Covers Build tools in TypeScript & tooling (Full Stack Web Development).",
            "type": "reading"
          },
          {
            "id": "course-full-stack-m2-l3",
            "title": "Git workflows",
            "duration": "14 min",
            "summary": "Covers Git workflows in TypeScript & tooling (Full Stack Web Development).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-full-stack-m3",
        "title": "Backend",
        "lessons": [
          {
            "id": "course-full-stack-m3-l1",
            "title": "REST API design",
            "duration": "18 min",
            "summary": "Covers REST API design in Backend (Full Stack Web Development).",
            "type": "video"
          },
          {
            "id": "course-full-stack-m3-l2",
            "title": "PostgreSQL & queries",
            "duration": "14 min",
            "summary": "Covers PostgreSQL & queries in Backend (Full Stack Web Development).",
            "type": "reading"
          },
          {
            "id": "course-full-stack-m3-l3",
            "title": "Authentication & sessions",
            "duration": "14 min",
            "summary": "Covers Authentication & sessions in Backend (Full Stack Web Development).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-full-stack-m4",
        "title": "Ship it",
        "lessons": [
          {
            "id": "course-full-stack-m4-l1",
            "title": "Testing",
            "duration": "18 min",
            "summary": "Covers Testing in Ship it (Full Stack Web Development).",
            "type": "video"
          },
          {
            "id": "course-full-stack-m4-l2",
            "title": "CI/CD pipelines",
            "duration": "14 min",
            "summary": "Covers CI/CD pipelines in Ship it (Full Stack Web Development).",
            "type": "reading"
          },
          {
            "id": "course-full-stack-m4-l3",
            "title": "Deployment & monitoring",
            "duration": "25 min",
            "summary": "Covers Deployment & monitoring in Ship it (Full Stack Web Development).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-uiux-figma",
    "id": "course-uiux-figma",
    "title": "UI/UX Design with Figma",
    "category": "Design & Creative",
    "provider": "Pixelwala Design Studio",
    "city": "Online",
    "mode": "Online",
    "duration": "3 months · 8 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Learn the craft behind interfaces people can actually use — research, wireframes, visual hierarchy and a design system — all built in Figma and handed off the way engineering teams expect.",
    "outcomes": [
      "Run lightweight user research and turn it into decisions",
      "Build reusable components with auto-layout and variants",
      "Prototype flows and test them with real users",
      "Prepare a developer-ready handoff"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1648109941110-d30f859426ea?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-uiux-figma-m1",
        "title": "Design foundations",
        "lessons": [
          {
            "id": "course-uiux-figma-m1-l1",
            "title": "Layout & spacing",
            "duration": "18 min",
            "summary": "Covers Layout & spacing in Design foundations (UI/UX Design with Figma).",
            "type": "video"
          },
          {
            "id": "course-uiux-figma-m1-l2",
            "title": "Typography",
            "duration": "14 min",
            "summary": "Covers Typography in Design foundations (UI/UX Design with Figma).",
            "type": "reading"
          },
          {
            "id": "course-uiux-figma-m1-l3",
            "title": "Color and contrast",
            "duration": "14 min",
            "summary": "Covers Color and contrast in Design foundations (UI/UX Design with Figma).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-uiux-figma-m2",
        "title": "Figma craft",
        "lessons": [
          {
            "id": "course-uiux-figma-m2-l1",
            "title": "Auto-layout",
            "duration": "18 min",
            "summary": "Covers Auto-layout in Figma craft (UI/UX Design with Figma).",
            "type": "video"
          },
          {
            "id": "course-uiux-figma-m2-l2",
            "title": "Components & variants",
            "duration": "14 min",
            "summary": "Covers Components & variants in Figma craft (UI/UX Design with Figma).",
            "type": "reading"
          },
          {
            "id": "course-uiux-figma-m2-l3",
            "title": "Design tokens",
            "duration": "14 min",
            "summary": "Covers Design tokens in Figma craft (UI/UX Design with Figma).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-uiux-figma-m3",
        "title": "UX process",
        "lessons": [
          {
            "id": "course-uiux-figma-m3-l1",
            "title": "User interviews",
            "duration": "18 min",
            "summary": "Covers User interviews in UX process (UI/UX Design with Figma).",
            "type": "video"
          },
          {
            "id": "course-uiux-figma-m3-l2",
            "title": "Wireframing",
            "duration": "14 min",
            "summary": "Covers Wireframing in UX process (UI/UX Design with Figma).",
            "type": "reading"
          },
          {
            "id": "course-uiux-figma-m3-l3",
            "title": "Usability testing",
            "duration": "14 min",
            "summary": "Covers Usability testing in UX process (UI/UX Design with Figma).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-uiux-figma-m4",
        "title": "Handoff",
        "lessons": [
          {
            "id": "course-uiux-figma-m4-l1",
            "title": "Prototyping",
            "duration": "18 min",
            "summary": "Covers Prototyping in Handoff (UI/UX Design with Figma).",
            "type": "video"
          },
          {
            "id": "course-uiux-figma-m4-l2",
            "title": "Spec annotation",
            "duration": "14 min",
            "summary": "Covers Spec annotation in Handoff (UI/UX Design with Figma).",
            "type": "reading"
          },
          {
            "id": "course-uiux-figma-m4-l3",
            "title": "Working with developers",
            "duration": "25 min",
            "summary": "Covers Working with developers in Handoff (UI/UX Design with Figma).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-data-analytics",
    "id": "course-data-analytics",
    "title": "Data Analytics (Excel, SQL & Power BI)",
    "category": "Data & Operations",
    "provider": "Tech Mahindra SMART Academy",
    "city": "Online",
    "mode": "Online",
    "duration": "4 months · 10 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "The three tools most analyst job descriptions actually ask for. Clean messy data in Excel, query it properly in SQL, and build dashboards in Power BI that someone will use every morning.",
    "outcomes": [
      "Clean and model data with advanced Excel functions",
      "Write SQL joins, aggregations and window functions",
      "Build interactive Power BI dashboards",
      "Present findings to a non-technical audience"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1762558978967-709b17a00415?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-data-analytics-m1",
        "title": "Excel for analysts",
        "lessons": [
          {
            "id": "course-data-analytics-m1-l1",
            "title": "Lookups & pivot tables",
            "duration": "18 min",
            "summary": "Covers Lookups & pivot tables in Excel for analysts (Data Analytics (Excel, SQL & Power BI)).",
            "type": "video"
          },
          {
            "id": "course-data-analytics-m1-l2",
            "title": "Power Query",
            "duration": "14 min",
            "summary": "Covers Power Query in Excel for analysts (Data Analytics (Excel, SQL & Power BI)).",
            "type": "reading"
          },
          {
            "id": "course-data-analytics-m1-l3",
            "title": "Data cleaning",
            "duration": "14 min",
            "summary": "Covers Data cleaning in Excel for analysts (Data Analytics (Excel, SQL & Power BI)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-data-analytics-m2",
        "title": "SQL",
        "lessons": [
          {
            "id": "course-data-analytics-m2-l1",
            "title": "SELECT & filtering",
            "duration": "18 min",
            "summary": "Covers SELECT & filtering in SQL (Data Analytics (Excel, SQL & Power BI)).",
            "type": "video"
          },
          {
            "id": "course-data-analytics-m2-l2",
            "title": "Joins",
            "duration": "14 min",
            "summary": "Covers Joins in SQL (Data Analytics (Excel, SQL & Power BI)).",
            "type": "reading"
          },
          {
            "id": "course-data-analytics-m2-l3",
            "title": "Window functions",
            "duration": "14 min",
            "summary": "Covers Window functions in SQL (Data Analytics (Excel, SQL & Power BI)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-data-analytics-m3",
        "title": "Power BI",
        "lessons": [
          {
            "id": "course-data-analytics-m3-l1",
            "title": "Data modeling",
            "duration": "18 min",
            "summary": "Covers Data modeling in Power BI (Data Analytics (Excel, SQL & Power BI)).",
            "type": "video"
          },
          {
            "id": "course-data-analytics-m3-l2",
            "title": "DAX basics",
            "duration": "14 min",
            "summary": "Covers DAX basics in Power BI (Data Analytics (Excel, SQL & Power BI)).",
            "type": "reading"
          },
          {
            "id": "course-data-analytics-m3-l3",
            "title": "Dashboard design",
            "duration": "14 min",
            "summary": "Covers Dashboard design in Power BI (Data Analytics (Excel, SQL & Power BI)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-data-analytics-m4",
        "title": "Communicating results",
        "lessons": [
          {
            "id": "course-data-analytics-m4-l1",
            "title": "Chart selection",
            "duration": "18 min",
            "summary": "Covers Chart selection in Communicating results (Data Analytics (Excel, SQL & Power BI)).",
            "type": "video"
          },
          {
            "id": "course-data-analytics-m4-l2",
            "title": "Executive summaries",
            "duration": "14 min",
            "summary": "Covers Executive summaries in Communicating results (Data Analytics (Excel, SQL & Power BI)).",
            "type": "reading"
          },
          {
            "id": "course-data-analytics-m4-l3",
            "title": "Storytelling with data",
            "duration": "25 min",
            "summary": "Covers Storytelling with data in Communicating results (Data Analytics (Excel, SQL & Power BI)).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-digital-marketing",
    "id": "course-digital-marketing",
    "title": "Digital Marketing & SEO",
    "category": "Sales & Marketing",
    "provider": "BrandBaaja Digital",
    "city": "Bengaluru",
    "mode": "Hybrid",
    "duration": "3 months · 8 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,499",
    "language": "English · हिन्दी UI",
    "description": "Plan campaigns that can be measured. Search, content, paid ads and analytics — taught on live brand accounts so you leave with numbers you can point at, not just theory.",
    "outcomes": [
      "Run keyword research and on-page SEO",
      "Plan and launch paid campaigns on Meta and Google",
      "Build a content calendar that ranks",
      "Report performance against real business goals"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1599658880436-c61792e70672?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-digital-marketing-m1",
        "title": "Foundations",
        "lessons": [
          {
            "id": "course-digital-marketing-m1-l1",
            "title": "Marketing funnels",
            "duration": "18 min",
            "summary": "Covers Marketing funnels in Foundations (Digital Marketing & SEO).",
            "type": "video"
          },
          {
            "id": "course-digital-marketing-m1-l2",
            "title": "Audience research",
            "duration": "14 min",
            "summary": "Covers Audience research in Foundations (Digital Marketing & SEO).",
            "type": "reading"
          },
          {
            "id": "course-digital-marketing-m1-l3",
            "title": "Positioning",
            "duration": "14 min",
            "summary": "Covers Positioning in Foundations (Digital Marketing & SEO).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-digital-marketing-m2",
        "title": "SEO",
        "lessons": [
          {
            "id": "course-digital-marketing-m2-l1",
            "title": "Keyword research",
            "duration": "18 min",
            "summary": "Covers Keyword research in SEO (Digital Marketing & SEO).",
            "type": "video"
          },
          {
            "id": "course-digital-marketing-m2-l2",
            "title": "On-page optimization",
            "duration": "14 min",
            "summary": "Covers On-page optimization in SEO (Digital Marketing & SEO).",
            "type": "reading"
          },
          {
            "id": "course-digital-marketing-m2-l3",
            "title": "Technical SEO basics",
            "duration": "14 min",
            "summary": "Covers Technical SEO basics in SEO (Digital Marketing & SEO).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-digital-marketing-m3",
        "title": "Paid media",
        "lessons": [
          {
            "id": "course-digital-marketing-m3-l1",
            "title": "Meta Ads",
            "duration": "18 min",
            "summary": "Covers Meta Ads in Paid media (Digital Marketing & SEO).",
            "type": "video"
          },
          {
            "id": "course-digital-marketing-m3-l2",
            "title": "Google Ads",
            "duration": "14 min",
            "summary": "Covers Google Ads in Paid media (Digital Marketing & SEO).",
            "type": "reading"
          },
          {
            "id": "course-digital-marketing-m3-l3",
            "title": "Budget & bidding",
            "duration": "14 min",
            "summary": "Covers Budget & bidding in Paid media (Digital Marketing & SEO).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-digital-marketing-m4",
        "title": "Measurement",
        "lessons": [
          {
            "id": "course-digital-marketing-m4-l1",
            "title": "GA4",
            "duration": "18 min",
            "summary": "Covers GA4 in Measurement (Digital Marketing & SEO).",
            "type": "video"
          },
          {
            "id": "course-digital-marketing-m4-l2",
            "title": "Attribution",
            "duration": "14 min",
            "summary": "Covers Attribution in Measurement (Digital Marketing & SEO).",
            "type": "reading"
          },
          {
            "id": "course-digital-marketing-m4-l3",
            "title": "Reporting to clients",
            "duration": "25 min",
            "summary": "Covers Reporting to clients in Measurement (Digital Marketing & SEO).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-financial-literacy",
    "id": "course-financial-literacy",
    "title": "Financial Literacy & Stock Market Investing",
    "category": "Finance",
    "provider": "Meridian Corporate Services",
    "city": "Online",
    "mode": "Online",
    "duration": "8 weeks · 6 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Understand where your money goes before you try to grow it. Budgeting, tax, insurance and debt first — then how equity markets, mutual funds and SIPs actually work, without the tips-and-tricks noise.",
    "outcomes": [
      "Build a personal budget and emergency fund",
      "Read a company balance sheet and P&L",
      "Understand risk, diversification and asset allocation",
      "Choose between direct equity, mutual funds and SIPs"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1645226880663-81561dcab0ae?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-financial-literacy-m1",
        "title": "Personal finance",
        "lessons": [
          {
            "id": "course-financial-literacy-m1-l1",
            "title": "Budgeting",
            "duration": "18 min",
            "summary": "Covers Budgeting in Personal finance (Financial Literacy & Stock Market Investing).",
            "type": "video"
          },
          {
            "id": "course-financial-literacy-m1-l2",
            "title": "Emergency funds",
            "duration": "14 min",
            "summary": "Covers Emergency funds in Personal finance (Financial Literacy & Stock Market Investing).",
            "type": "reading"
          },
          {
            "id": "course-financial-literacy-m1-l3",
            "title": "Insurance & tax basics",
            "duration": "14 min",
            "summary": "Covers Insurance & tax basics in Personal finance (Financial Literacy & Stock Market Investing).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-financial-literacy-m2",
        "title": "How markets work",
        "lessons": [
          {
            "id": "course-financial-literacy-m2-l1",
            "title": "Exchanges & brokers",
            "duration": "18 min",
            "summary": "Covers Exchanges & brokers in How markets work (Financial Literacy & Stock Market Investing).",
            "type": "video"
          },
          {
            "id": "course-financial-literacy-m2-l2",
            "title": "Order types",
            "duration": "14 min",
            "summary": "Covers Order types in How markets work (Financial Literacy & Stock Market Investing).",
            "type": "reading"
          },
          {
            "id": "course-financial-literacy-m2-l3",
            "title": "Indices",
            "duration": "14 min",
            "summary": "Covers Indices in How markets work (Financial Literacy & Stock Market Investing).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-financial-literacy-m3",
        "title": "Analyzing companies",
        "lessons": [
          {
            "id": "course-financial-literacy-m3-l1",
            "title": "Reading financial statements",
            "duration": "18 min",
            "summary": "Covers Reading financial statements in Analyzing companies (Financial Literacy & Stock Market Investing).",
            "type": "video"
          },
          {
            "id": "course-financial-literacy-m3-l2",
            "title": "Valuation basics",
            "duration": "14 min",
            "summary": "Covers Valuation basics in Analyzing companies (Financial Literacy & Stock Market Investing).",
            "type": "reading"
          },
          {
            "id": "course-financial-literacy-m3-l3",
            "title": "Red flags",
            "duration": "14 min",
            "summary": "Covers Red flags in Analyzing companies (Financial Literacy & Stock Market Investing).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-financial-literacy-m4",
        "title": "Building a portfolio",
        "lessons": [
          {
            "id": "course-financial-literacy-m4-l1",
            "title": "Risk & diversification",
            "duration": "18 min",
            "summary": "Covers Risk & diversification in Building a portfolio (Financial Literacy & Stock Market Investing).",
            "type": "video"
          },
          {
            "id": "course-financial-literacy-m4-l2",
            "title": "Mutual funds & SIPs",
            "duration": "14 min",
            "summary": "Covers Mutual funds & SIPs in Building a portfolio (Financial Literacy & Stock Market Investing).",
            "type": "reading"
          },
          {
            "id": "course-financial-literacy-m4-l3",
            "title": "Long-term discipline",
            "duration": "25 min",
            "summary": "Covers Long-term discipline in Building a portfolio (Financial Literacy & Stock Market Investing).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-video-editing",
    "id": "course-video-editing",
    "title": "Video Editing & Motion Graphics",
    "category": "Media & Content",
    "provider": "Reelworks Media",
    "city": "Mumbai",
    "mode": "Offline",
    "duration": "4 months · 10 hrs/week",
    "level": "Intermediate",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Cut footage that holds attention. Editing rhythm, color, sound design and motion graphics in Premiere Pro and After Effects, taught the way a production house actually works.",
    "outcomes": [
      "Assemble a rough cut from a director's brief",
      "Color grade and mix audio to broadcast standard",
      "Create motion graphics and animated titles",
      "Export correctly for every platform and aspect ratio"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1779896412277-c4fd15c7a89c?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-video-editing-m1",
        "title": "Editing craft",
        "lessons": [
          {
            "id": "course-video-editing-m1-l1",
            "title": "Timeline workflow",
            "duration": "18 min",
            "summary": "Covers Timeline workflow in Editing craft (Video Editing & Motion Graphics).",
            "type": "video"
          },
          {
            "id": "course-video-editing-m1-l2",
            "title": "Pacing & rhythm",
            "duration": "14 min",
            "summary": "Covers Pacing & rhythm in Editing craft (Video Editing & Motion Graphics).",
            "type": "reading"
          },
          {
            "id": "course-video-editing-m1-l3",
            "title": "Story structure",
            "duration": "14 min",
            "summary": "Covers Story structure in Editing craft (Video Editing & Motion Graphics).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-video-editing-m2",
        "title": "Premiere Pro",
        "lessons": [
          {
            "id": "course-video-editing-m2-l1",
            "title": "Multicam editing",
            "duration": "18 min",
            "summary": "Covers Multicam editing in Premiere Pro (Video Editing & Motion Graphics).",
            "type": "video"
          },
          {
            "id": "course-video-editing-m2-l2",
            "title": "Transitions",
            "duration": "14 min",
            "summary": "Covers Transitions in Premiere Pro (Video Editing & Motion Graphics).",
            "type": "reading"
          },
          {
            "id": "course-video-editing-m2-l3",
            "title": "Proxy workflows",
            "duration": "14 min",
            "summary": "Covers Proxy workflows in Premiere Pro (Video Editing & Motion Graphics).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-video-editing-m3",
        "title": "Color & sound",
        "lessons": [
          {
            "id": "course-video-editing-m3-l1",
            "title": "Color grading",
            "duration": "18 min",
            "summary": "Covers Color grading in Color & sound (Video Editing & Motion Graphics).",
            "type": "video"
          },
          {
            "id": "course-video-editing-m3-l2",
            "title": "Audio cleanup",
            "duration": "14 min",
            "summary": "Covers Audio cleanup in Color & sound (Video Editing & Motion Graphics).",
            "type": "reading"
          },
          {
            "id": "course-video-editing-m3-l3",
            "title": "Sound design",
            "duration": "14 min",
            "summary": "Covers Sound design in Color & sound (Video Editing & Motion Graphics).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-video-editing-m4",
        "title": "After Effects",
        "lessons": [
          {
            "id": "course-video-editing-m4-l1",
            "title": "Keyframes",
            "duration": "18 min",
            "summary": "Covers Keyframes in After Effects (Video Editing & Motion Graphics).",
            "type": "video"
          },
          {
            "id": "course-video-editing-m4-l2",
            "title": "Animated titles",
            "duration": "14 min",
            "summary": "Covers Animated titles in After Effects (Video Editing & Motion Graphics).",
            "type": "reading"
          },
          {
            "id": "course-video-editing-m4-l3",
            "title": "Basic compositing",
            "duration": "25 min",
            "summary": "Covers Basic compositing in After Effects (Video Editing & Motion Graphics).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-graphic-design",
    "id": "course-graphic-design",
    "title": "Graphic Design (Adobe Photoshop & Illustrator)",
    "category": "Design & Creative",
    "provider": "Pixelwala Design Studio",
    "city": "Bengaluru",
    "mode": "Hybrid",
    "duration": "4 months · 8 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,499",
    "language": "English · हिन्दी UI",
    "description": "The two tools every design brief still assumes you know. Raster work in Photoshop, vector work in Illustrator, and the typography and layout judgment that separates a designer from a tool operator.",
    "outcomes": [
      "Retouch and composite images to a professional standard",
      "Build logos and icons as clean, scalable vectors",
      "Apply typography and layout principles with intent",
      "Prepare artwork correctly for print and screen"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1572044162444-ad60f128bdea?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-graphic-design-m1",
        "title": "Design principles",
        "lessons": [
          {
            "id": "course-graphic-design-m1-l1",
            "title": "Composition",
            "duration": "18 min",
            "summary": "Covers Composition in Design principles (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "video"
          },
          {
            "id": "course-graphic-design-m1-l2",
            "title": "Color theory",
            "duration": "14 min",
            "summary": "Covers Color theory in Design principles (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "reading"
          },
          {
            "id": "course-graphic-design-m1-l3",
            "title": "Typography",
            "duration": "14 min",
            "summary": "Covers Typography in Design principles (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-graphic-design-m2",
        "title": "Photoshop",
        "lessons": [
          {
            "id": "course-graphic-design-m2-l1",
            "title": "Layers & masking",
            "duration": "18 min",
            "summary": "Covers Layers & masking in Photoshop (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "video"
          },
          {
            "id": "course-graphic-design-m2-l2",
            "title": "Retouching",
            "duration": "14 min",
            "summary": "Covers Retouching in Photoshop (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "reading"
          },
          {
            "id": "course-graphic-design-m2-l3",
            "title": "Compositing",
            "duration": "14 min",
            "summary": "Covers Compositing in Photoshop (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-graphic-design-m3",
        "title": "Illustrator",
        "lessons": [
          {
            "id": "course-graphic-design-m3-l1",
            "title": "Pen tool",
            "duration": "18 min",
            "summary": "Covers Pen tool in Illustrator (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "video"
          },
          {
            "id": "course-graphic-design-m3-l2",
            "title": "Logo construction",
            "duration": "14 min",
            "summary": "Covers Logo construction in Illustrator (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "reading"
          },
          {
            "id": "course-graphic-design-m3-l3",
            "title": "Iconography",
            "duration": "14 min",
            "summary": "Covers Iconography in Illustrator (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-graphic-design-m4",
        "title": "Production",
        "lessons": [
          {
            "id": "course-graphic-design-m4-l1",
            "title": "Print preparation",
            "duration": "18 min",
            "summary": "Covers Print preparation in Production (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "video"
          },
          {
            "id": "course-graphic-design-m4-l2",
            "title": "Export settings",
            "duration": "14 min",
            "summary": "Covers Export settings in Production (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "reading"
          },
          {
            "id": "course-graphic-design-m4-l3",
            "title": "Brand guidelines",
            "duration": "25 min",
            "summary": "Covers Brand guidelines in Production (Graphic Design (Adobe Photoshop & Illustrator)).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-public-speaking",
    "id": "course-public-speaking",
    "title": "Public Speaking & Professional Communication",
    "category": "Education & Training",
    "provider": "Meridian Corporate Services",
    "city": "Online",
    "mode": "Online",
    "duration": "6 weeks · 5 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Hold a room, write an email people act on, and survive the questions afterward. Structured practice with recorded feedback, because this is a skill you build by doing it badly first.",
    "outcomes": [
      "Structure a talk that holds attention",
      "Write clear, professional business emails",
      "Handle questions and pushback under pressure",
      "Present confidently to clients and leadership"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1715610258704-e8f9f5710fe0?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-public-speaking-m1",
        "title": "Speaking foundations",
        "lessons": [
          {
            "id": "course-public-speaking-m1-l1",
            "title": "Voice & pace",
            "duration": "18 min",
            "summary": "Covers Voice & pace in Speaking foundations (Public Speaking & Professional Communication).",
            "type": "video"
          },
          {
            "id": "course-public-speaking-m1-l2",
            "title": "Body language",
            "duration": "14 min",
            "summary": "Covers Body language in Speaking foundations (Public Speaking & Professional Communication).",
            "type": "reading"
          },
          {
            "id": "course-public-speaking-m1-l3",
            "title": "Managing nerves",
            "duration": "14 min",
            "summary": "Covers Managing nerves in Speaking foundations (Public Speaking & Professional Communication).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-public-speaking-m2",
        "title": "Structuring a talk",
        "lessons": [
          {
            "id": "course-public-speaking-m2-l1",
            "title": "Opening lines",
            "duration": "18 min",
            "summary": "Covers Opening lines in Structuring a talk (Public Speaking & Professional Communication).",
            "type": "video"
          },
          {
            "id": "course-public-speaking-m2-l2",
            "title": "Narrative arc",
            "duration": "14 min",
            "summary": "Covers Narrative arc in Structuring a talk (Public Speaking & Professional Communication).",
            "type": "reading"
          },
          {
            "id": "course-public-speaking-m2-l3",
            "title": "Closing with a call to action",
            "duration": "14 min",
            "summary": "Covers Closing with a call to action in Structuring a talk (Public Speaking & Professional Communication).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-public-speaking-m3",
        "title": "Business writing",
        "lessons": [
          {
            "id": "course-public-speaking-m3-l1",
            "title": "Email etiquette",
            "duration": "18 min",
            "summary": "Covers Email etiquette in Business writing (Public Speaking & Professional Communication).",
            "type": "video"
          },
          {
            "id": "course-public-speaking-m3-l2",
            "title": "Concise writing",
            "duration": "14 min",
            "summary": "Covers Concise writing in Business writing (Public Speaking & Professional Communication).",
            "type": "reading"
          },
          {
            "id": "course-public-speaking-m3-l3",
            "title": "Meeting notes",
            "duration": "14 min",
            "summary": "Covers Meeting notes in Business writing (Public Speaking & Professional Communication).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-public-speaking-m4",
        "title": "Under pressure",
        "lessons": [
          {
            "id": "course-public-speaking-m4-l1",
            "title": "Handling Q&A",
            "duration": "18 min",
            "summary": "Covers Handling Q&A in Under pressure (Public Speaking & Professional Communication).",
            "type": "video"
          },
          {
            "id": "course-public-speaking-m4-l2",
            "title": "Difficult conversations",
            "duration": "14 min",
            "summary": "Covers Difficult conversations in Under pressure (Public Speaking & Professional Communication).",
            "type": "reading"
          },
          {
            "id": "course-public-speaking-m4-l3",
            "title": "Interview answers",
            "duration": "25 min",
            "summary": "Covers Interview answers in Under pressure (Public Speaking & Professional Communication).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-entrepreneurship",
    "id": "course-entrepreneurship",
    "title": "Entrepreneurship & Startup Fundamentals",
    "category": "Entrepreneurship",
    "provider": "BrandBaaja Digital",
    "city": "Bengaluru",
    "mode": "Hybrid",
    "duration": "3 months · 7 hrs/week",
    "level": "Intermediate",
    "isFree": false,
    "priceLabel": "₹2,499",
    "language": "English · हिन्दी UI",
    "description": "Test an idea before you quit anything. Customer discovery, unit economics, registration and compliance in India, and how funding actually works — ending with a pitch you have defended in front of a panel.",
    "outcomes": [
      "Validate an idea through customer interviews",
      "Model unit economics and a realistic runway",
      "Register a company and understand basic compliance",
      "Build and deliver an investor pitch"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1753184863498-72e77c60888b?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-entrepreneurship-m1",
        "title": "Idea to validation",
        "lessons": [
          {
            "id": "course-entrepreneurship-m1-l1",
            "title": "Problem interviews",
            "duration": "18 min",
            "summary": "Covers Problem interviews in Idea to validation (Entrepreneurship & Startup Fundamentals).",
            "type": "video"
          },
          {
            "id": "course-entrepreneurship-m1-l2",
            "title": "Market sizing",
            "duration": "14 min",
            "summary": "Covers Market sizing in Idea to validation (Entrepreneurship & Startup Fundamentals).",
            "type": "reading"
          },
          {
            "id": "course-entrepreneurship-m1-l3",
            "title": "MVP scoping",
            "duration": "14 min",
            "summary": "Covers MVP scoping in Idea to validation (Entrepreneurship & Startup Fundamentals).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-entrepreneurship-m2",
        "title": "Business model",
        "lessons": [
          {
            "id": "course-entrepreneurship-m2-l1",
            "title": "Unit economics",
            "duration": "18 min",
            "summary": "Covers Unit economics in Business model (Entrepreneurship & Startup Fundamentals).",
            "type": "video"
          },
          {
            "id": "course-entrepreneurship-m2-l2",
            "title": "Pricing",
            "duration": "14 min",
            "summary": "Covers Pricing in Business model (Entrepreneurship & Startup Fundamentals).",
            "type": "reading"
          },
          {
            "id": "course-entrepreneurship-m2-l3",
            "title": "Runway planning",
            "duration": "14 min",
            "summary": "Covers Runway planning in Business model (Entrepreneurship & Startup Fundamentals).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-entrepreneurship-m3",
        "title": "Setting up in India",
        "lessons": [
          {
            "id": "course-entrepreneurship-m3-l1",
            "title": "Company registration",
            "duration": "18 min",
            "summary": "Covers Company registration in Setting up in India (Entrepreneurship & Startup Fundamentals).",
            "type": "video"
          },
          {
            "id": "course-entrepreneurship-m3-l2",
            "title": "GST & compliance",
            "duration": "14 min",
            "summary": "Covers GST & compliance in Setting up in India (Entrepreneurship & Startup Fundamentals).",
            "type": "reading"
          },
          {
            "id": "course-entrepreneurship-m3-l3",
            "title": "Founder agreements",
            "duration": "14 min",
            "summary": "Covers Founder agreements in Setting up in India (Entrepreneurship & Startup Fundamentals).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-entrepreneurship-m4",
        "title": "Raising money",
        "lessons": [
          {
            "id": "course-entrepreneurship-m4-l1",
            "title": "Bootstrapping vs funding",
            "duration": "18 min",
            "summary": "Covers Bootstrapping vs funding in Raising money (Entrepreneurship & Startup Fundamentals).",
            "type": "video"
          },
          {
            "id": "course-entrepreneurship-m4-l2",
            "title": "Pitch decks",
            "duration": "14 min",
            "summary": "Covers Pitch decks in Raising money (Entrepreneurship & Startup Fundamentals).",
            "type": "reading"
          },
          {
            "id": "course-entrepreneurship-m4-l3",
            "title": "Investor conversations",
            "duration": "25 min",
            "summary": "Covers Investor conversations in Raising money (Entrepreneurship & Startup Fundamentals).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-robotics-iot",
    "id": "course-robotics-iot",
    "title": "Robotics & IoT using Arduino/ESP32",
    "category": "Robotics & IoT",
    "provider": "Bharat Precision Components",
    "city": "New Delhi",
    "mode": "Offline",
    "duration": "5 months · 10 hrs/week",
    "level": "Intermediate",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Build things that move and things that report. Sensors, motors, microcontroller programming and cloud connectivity — every module ends with hardware on your desk that works.",
    "outcomes": [
      "Program Arduino and ESP32 boards in embedded C",
      "Wire and calibrate sensors and motor drivers",
      "Connect devices to the cloud over Wi-Fi and MQTT",
      "Design and build a working robot from scratch"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1604177091072-b7b677a077f6?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-robotics-iot-m1",
        "title": "Electronics basics",
        "lessons": [
          {
            "id": "course-robotics-iot-m1-l1",
            "title": "Circuits & breadboarding",
            "duration": "18 min",
            "summary": "Covers Circuits & breadboarding in Electronics basics (Robotics & IoT using Arduino/ESP32).",
            "type": "video"
          },
          {
            "id": "course-robotics-iot-m1-l2",
            "title": "Reading datasheets",
            "duration": "14 min",
            "summary": "Covers Reading datasheets in Electronics basics (Robotics & IoT using Arduino/ESP32).",
            "type": "reading"
          },
          {
            "id": "course-robotics-iot-m1-l3",
            "title": "Power management",
            "duration": "14 min",
            "summary": "Covers Power management in Electronics basics (Robotics & IoT using Arduino/ESP32).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-robotics-iot-m2",
        "title": "Microcontrollers",
        "lessons": [
          {
            "id": "course-robotics-iot-m2-l1",
            "title": "Arduino programming",
            "duration": "18 min",
            "summary": "Covers Arduino programming in Microcontrollers (Robotics & IoT using Arduino/ESP32).",
            "type": "video"
          },
          {
            "id": "course-robotics-iot-m2-l2",
            "title": "ESP32 & Wi-Fi",
            "duration": "14 min",
            "summary": "Covers ESP32 & Wi-Fi in Microcontrollers (Robotics & IoT using Arduino/ESP32).",
            "type": "reading"
          },
          {
            "id": "course-robotics-iot-m2-l3",
            "title": "Interrupts & timers",
            "duration": "14 min",
            "summary": "Covers Interrupts & timers in Microcontrollers (Robotics & IoT using Arduino/ESP32).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-robotics-iot-m3",
        "title": "Sensors & actuators",
        "lessons": [
          {
            "id": "course-robotics-iot-m3-l1",
            "title": "Sensor calibration",
            "duration": "18 min",
            "summary": "Covers Sensor calibration in Sensors & actuators (Robotics & IoT using Arduino/ESP32).",
            "type": "video"
          },
          {
            "id": "course-robotics-iot-m3-l2",
            "title": "Motor drivers",
            "duration": "14 min",
            "summary": "Covers Motor drivers in Sensors & actuators (Robotics & IoT using Arduino/ESP32).",
            "type": "reading"
          },
          {
            "id": "course-robotics-iot-m3-l3",
            "title": "Servo control",
            "duration": "14 min",
            "summary": "Covers Servo control in Sensors & actuators (Robotics & IoT using Arduino/ESP32).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-robotics-iot-m4",
        "title": "IoT & robotics",
        "lessons": [
          {
            "id": "course-robotics-iot-m4-l1",
            "title": "MQTT & cloud dashboards",
            "duration": "18 min",
            "summary": "Covers MQTT & cloud dashboards in IoT & robotics (Robotics & IoT using Arduino/ESP32).",
            "type": "video"
          },
          {
            "id": "course-robotics-iot-m4-l2",
            "title": "Line-following logic",
            "duration": "14 min",
            "summary": "Covers Line-following logic in IoT & robotics (Robotics & IoT using Arduino/ESP32).",
            "type": "reading"
          },
          {
            "id": "course-robotics-iot-m4-l3",
            "title": "Enclosure design",
            "duration": "25 min",
            "summary": "Covers Enclosure design in IoT & robotics (Robotics & IoT using Arduino/ESP32).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-3d-printing",
    "id": "course-3d-printing",
    "title": "3D Printing & Product Design",
    "category": "Manufacturing",
    "provider": "Bharat Precision Components",
    "city": "New Delhi",
    "mode": "Offline",
    "duration": "4 months · 9 hrs/week",
    "level": "Intermediate",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Take a product from sketch to a part you can hold. CAD modeling, design for manufacturability, slicing and printing — plus the finishing work that separates a prototype from a demo piece.",
    "outcomes": [
      "Model parts in parametric CAD",
      "Design for additive manufacturing constraints",
      "Slice, print and troubleshoot FDM and resin jobs",
      "Finish and assemble a multi-part prototype"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1741437137939-e5d4b5a29be5?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-3d-printing-m1",
        "title": "Design thinking",
        "lessons": [
          {
            "id": "course-3d-printing-m1-l1",
            "title": "Sketching",
            "duration": "18 min",
            "summary": "Covers Sketching in Design thinking (3D Printing & Product Design).",
            "type": "video"
          },
          {
            "id": "course-3d-printing-m1-l2",
            "title": "User needs",
            "duration": "14 min",
            "summary": "Covers User needs in Design thinking (3D Printing & Product Design).",
            "type": "reading"
          },
          {
            "id": "course-3d-printing-m1-l3",
            "title": "Iteration",
            "duration": "14 min",
            "summary": "Covers Iteration in Design thinking (3D Printing & Product Design).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-3d-printing-m2",
        "title": "CAD modeling",
        "lessons": [
          {
            "id": "course-3d-printing-m2-l1",
            "title": "Parametric design",
            "duration": "18 min",
            "summary": "Covers Parametric design in CAD modeling (3D Printing & Product Design).",
            "type": "video"
          },
          {
            "id": "course-3d-printing-m2-l2",
            "title": "Assemblies",
            "duration": "14 min",
            "summary": "Covers Assemblies in CAD modeling (3D Printing & Product Design).",
            "type": "reading"
          },
          {
            "id": "course-3d-printing-m2-l3",
            "title": "Tolerances",
            "duration": "14 min",
            "summary": "Covers Tolerances in CAD modeling (3D Printing & Product Design).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-3d-printing-m3",
        "title": "Printing",
        "lessons": [
          {
            "id": "course-3d-printing-m3-l1",
            "title": "FDM vs resin",
            "duration": "18 min",
            "summary": "Covers FDM vs resin in Printing (3D Printing & Product Design).",
            "type": "video"
          },
          {
            "id": "course-3d-printing-m3-l2",
            "title": "Slicing settings",
            "duration": "14 min",
            "summary": "Covers Slicing settings in Printing (3D Printing & Product Design).",
            "type": "reading"
          },
          {
            "id": "course-3d-printing-m3-l3",
            "title": "Troubleshooting failures",
            "duration": "14 min",
            "summary": "Covers Troubleshooting failures in Printing (3D Printing & Product Design).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-3d-printing-m4",
        "title": "Finishing",
        "lessons": [
          {
            "id": "course-3d-printing-m4-l1",
            "title": "Post-processing",
            "duration": "18 min",
            "summary": "Covers Post-processing in Finishing (3D Printing & Product Design).",
            "type": "video"
          },
          {
            "id": "course-3d-printing-m4-l2",
            "title": "Painting",
            "duration": "14 min",
            "summary": "Covers Painting in Finishing (3D Printing & Product Design).",
            "type": "reading"
          },
          {
            "id": "course-3d-printing-m4-l3",
            "title": "Assembly & testing",
            "duration": "25 min",
            "summary": "Covers Assembly & testing in Finishing (3D Printing & Product Design).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-solar-energy",
    "id": "course-solar-energy",
    "title": "Renewable Energy & Solar Technology",
    "category": "Renewable Energy",
    "provider": "Tata Power Renewables",
    "city": "Jaipur",
    "mode": "Offline",
    "duration": "5 months · 12 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "One of the fastest-hiring trades in the country. Site survey, system sizing, mounting, wiring and commissioning — taught on live rigs, with height and electrical safety treated as non-negotiable.",
    "outcomes": [
      "Survey a site and size a rooftop solar system",
      "Install mounting structures, panels and inverters",
      "Complete DC and AC wiring safely to code",
      "Commission a system and hand it over to a customer"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1569173675610-42c361a86e37?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-solar-energy-m1",
        "title": "Solar fundamentals",
        "lessons": [
          {
            "id": "course-solar-energy-m1-l1",
            "title": "PV physics",
            "duration": "18 min",
            "summary": "Covers PV physics in Solar fundamentals (Renewable Energy & Solar Technology).",
            "type": "video"
          },
          {
            "id": "course-solar-energy-m1-l2",
            "title": "System types",
            "duration": "14 min",
            "summary": "Covers System types in Solar fundamentals (Renewable Energy & Solar Technology).",
            "type": "reading"
          },
          {
            "id": "course-solar-energy-m1-l3",
            "title": "Site survey",
            "duration": "14 min",
            "summary": "Covers Site survey in Solar fundamentals (Renewable Energy & Solar Technology).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-solar-energy-m2",
        "title": "System design",
        "lessons": [
          {
            "id": "course-solar-energy-m2-l1",
            "title": "Load calculation",
            "duration": "18 min",
            "summary": "Covers Load calculation in System design (Renewable Energy & Solar Technology).",
            "type": "video"
          },
          {
            "id": "course-solar-energy-m2-l2",
            "title": "String sizing",
            "duration": "14 min",
            "summary": "Covers String sizing in System design (Renewable Energy & Solar Technology).",
            "type": "reading"
          },
          {
            "id": "course-solar-energy-m2-l3",
            "title": "Inverter selection",
            "duration": "14 min",
            "summary": "Covers Inverter selection in System design (Renewable Energy & Solar Technology).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-solar-energy-m3",
        "title": "Installation",
        "lessons": [
          {
            "id": "course-solar-energy-m3-l1",
            "title": "Mounting structures",
            "duration": "18 min",
            "summary": "Covers Mounting structures in Installation (Renewable Energy & Solar Technology).",
            "type": "video"
          },
          {
            "id": "course-solar-energy-m3-l2",
            "title": "DC/AC wiring",
            "duration": "14 min",
            "summary": "Covers DC/AC wiring in Installation (Renewable Energy & Solar Technology).",
            "type": "reading"
          },
          {
            "id": "course-solar-energy-m3-l3",
            "title": "Earthing",
            "duration": "14 min",
            "summary": "Covers Earthing in Installation (Renewable Energy & Solar Technology).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-solar-energy-m4",
        "title": "Commissioning & safety",
        "lessons": [
          {
            "id": "course-solar-energy-m4-l1",
            "title": "Testing",
            "duration": "18 min",
            "summary": "Covers Testing in Commissioning & safety (Renewable Energy & Solar Technology).",
            "type": "video"
          },
          {
            "id": "course-solar-energy-m4-l2",
            "title": "Work-at-height safety",
            "duration": "14 min",
            "summary": "Covers Work-at-height safety in Commissioning & safety (Renewable Energy & Solar Technology).",
            "type": "reading"
          },
          {
            "id": "course-solar-energy-m4-l3",
            "title": "Customer handover",
            "duration": "25 min",
            "summary": "Covers Customer handover in Commissioning & safety (Renewable Energy & Solar Technology).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-hospitality",
    "id": "course-hospitality",
    "title": "Hotel & Hospitality Management",
    "category": "Retail & Hospitality",
    "provider": "Brew Corner Cafe",
    "city": "Bengaluru",
    "mode": "Offline",
    "duration": "6 months · 10 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Front office, food and beverage service, housekeeping standards and guest recovery. A practical grounding for hotel, restaurant and cruise roles, with a supervised industry attachment at the end.",
    "outcomes": [
      "Run front-office check-in, billing and guest requests",
      "Deliver food and beverage service to hotel standard",
      "Apply housekeeping and hygiene protocols",
      "Handle complaints and service recovery calmly"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1742203106871-e38c00104c40?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-hospitality-m1",
        "title": "Front office",
        "lessons": [
          {
            "id": "course-hospitality-m1-l1",
            "title": "Reservations",
            "duration": "18 min",
            "summary": "Covers Reservations in Front office (Hotel & Hospitality Management).",
            "type": "video"
          },
          {
            "id": "course-hospitality-m1-l2",
            "title": "Check-in & billing",
            "duration": "14 min",
            "summary": "Covers Check-in & billing in Front office (Hotel & Hospitality Management).",
            "type": "reading"
          },
          {
            "id": "course-hospitality-m1-l3",
            "title": "Guest relations",
            "duration": "14 min",
            "summary": "Covers Guest relations in Front office (Hotel & Hospitality Management).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-hospitality-m2",
        "title": "Food & beverage",
        "lessons": [
          {
            "id": "course-hospitality-m2-l1",
            "title": "Service styles",
            "duration": "18 min",
            "summary": "Covers Service styles in Food & beverage (Hotel & Hospitality Management).",
            "type": "video"
          },
          {
            "id": "course-hospitality-m2-l2",
            "title": "Menu knowledge",
            "duration": "14 min",
            "summary": "Covers Menu knowledge in Food & beverage (Hotel & Hospitality Management).",
            "type": "reading"
          },
          {
            "id": "course-hospitality-m2-l3",
            "title": "Table setup",
            "duration": "14 min",
            "summary": "Covers Table setup in Food & beverage (Hotel & Hospitality Management).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-hospitality-m3",
        "title": "Housekeeping",
        "lessons": [
          {
            "id": "course-hospitality-m3-l1",
            "title": "Room standards",
            "duration": "18 min",
            "summary": "Covers Room standards in Housekeeping (Hotel & Hospitality Management).",
            "type": "video"
          },
          {
            "id": "course-hospitality-m3-l2",
            "title": "Hygiene protocols",
            "duration": "14 min",
            "summary": "Covers Hygiene protocols in Housekeeping (Hotel & Hospitality Management).",
            "type": "reading"
          },
          {
            "id": "course-hospitality-m3-l3",
            "title": "Inventory",
            "duration": "14 min",
            "summary": "Covers Inventory in Housekeeping (Hotel & Hospitality Management).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-hospitality-m4",
        "title": "Guest experience",
        "lessons": [
          {
            "id": "course-hospitality-m4-l1",
            "title": "Complaint handling",
            "duration": "18 min",
            "summary": "Covers Complaint handling in Guest experience (Hotel & Hospitality Management).",
            "type": "video"
          },
          {
            "id": "course-hospitality-m4-l2",
            "title": "Upselling",
            "duration": "14 min",
            "summary": "Covers Upselling in Guest experience (Hotel & Hospitality Management).",
            "type": "reading"
          },
          {
            "id": "course-hospitality-m4-l3",
            "title": "Industry attachment",
            "duration": "25 min",
            "summary": "Covers Industry attachment in Guest experience (Hotel & Hospitality Management).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-healthcare-firstaid",
    "id": "course-healthcare-firstaid",
    "title": "Healthcare & First Aid Certification",
    "category": "Healthcare",
    "provider": "Aarogya Multispeciality Clinic",
    "city": "Pune",
    "mode": "Hybrid",
    "duration": "10 weeks · 8 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Know what to do in the first ten minutes. CPR, bleeding control, burns, fractures and emergency response, plus the patient-care and infection-control basics every clinic support role expects.",
    "outcomes": [
      "Perform CPR and use an AED confidently",
      "Manage bleeding, burns, fractures and shock",
      "Follow infection control and hygiene protocols",
      "Record vitals and assist with basic patient care"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1666718623430-da207b018ea3?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-healthcare-firstaid-m1",
        "title": "Emergency response",
        "lessons": [
          {
            "id": "course-healthcare-firstaid-m1-l1",
            "title": "Scene assessment",
            "duration": "18 min",
            "summary": "Covers Scene assessment in Emergency response (Healthcare & First Aid Certification).",
            "type": "video"
          },
          {
            "id": "course-healthcare-firstaid-m1-l2",
            "title": "CPR & AED",
            "duration": "14 min",
            "summary": "Covers CPR & AED in Emergency response (Healthcare & First Aid Certification).",
            "type": "reading"
          },
          {
            "id": "course-healthcare-firstaid-m1-l3",
            "title": "Recovery position",
            "duration": "14 min",
            "summary": "Covers Recovery position in Emergency response (Healthcare & First Aid Certification).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-healthcare-firstaid-m2",
        "title": "Common injuries",
        "lessons": [
          {
            "id": "course-healthcare-firstaid-m2-l1",
            "title": "Bleeding control",
            "duration": "18 min",
            "summary": "Covers Bleeding control in Common injuries (Healthcare & First Aid Certification).",
            "type": "video"
          },
          {
            "id": "course-healthcare-firstaid-m2-l2",
            "title": "Burns",
            "duration": "14 min",
            "summary": "Covers Burns in Common injuries (Healthcare & First Aid Certification).",
            "type": "reading"
          },
          {
            "id": "course-healthcare-firstaid-m2-l3",
            "title": "Fractures & splinting",
            "duration": "14 min",
            "summary": "Covers Fractures & splinting in Common injuries (Healthcare & First Aid Certification).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-healthcare-firstaid-m3",
        "title": "Patient care",
        "lessons": [
          {
            "id": "course-healthcare-firstaid-m3-l1",
            "title": "Recording vitals",
            "duration": "18 min",
            "summary": "Covers Recording vitals in Patient care (Healthcare & First Aid Certification).",
            "type": "video"
          },
          {
            "id": "course-healthcare-firstaid-m3-l2",
            "title": "Mobility assistance",
            "duration": "14 min",
            "summary": "Covers Mobility assistance in Patient care (Healthcare & First Aid Certification).",
            "type": "reading"
          },
          {
            "id": "course-healthcare-firstaid-m3-l3",
            "title": "Communication with patients",
            "duration": "14 min",
            "summary": "Covers Communication with patients in Patient care (Healthcare & First Aid Certification).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-healthcare-firstaid-m4",
        "title": "Clinical hygiene",
        "lessons": [
          {
            "id": "course-healthcare-firstaid-m4-l1",
            "title": "Infection control",
            "duration": "18 min",
            "summary": "Covers Infection control in Clinical hygiene (Healthcare & First Aid Certification).",
            "type": "video"
          },
          {
            "id": "course-healthcare-firstaid-m4-l2",
            "title": "Waste handling",
            "duration": "14 min",
            "summary": "Covers Waste handling in Clinical hygiene (Healthcare & First Aid Certification).",
            "type": "reading"
          },
          {
            "id": "course-healthcare-firstaid-m4-l3",
            "title": "PPE protocols",
            "duration": "25 min",
            "summary": "Covers PPE protocols in Clinical hygiene (Healthcare & First Aid Certification).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-plumbing",
    "id": "course-plumbing",
    "title": "Plumbing Technician",
    "category": "Plumbing",
    "provider": "NSTI Delhi — National Skill Training Institute",
    "city": "New Delhi",
    "mode": "Offline",
    "duration": "4 months · 12 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Pipe fitting, fixture installation and leak diagnosis for homes and small commercial sites. Every module ends on a live rig, and the trade license paperwork is walked through at the end.",
    "outcomes": [
      "Cut, thread and join PVC, CPVC and GI pipe correctly",
      "Install and service taps, cisterns, geysers and drainage",
      "Diagnose leaks, blockages and low-pressure faults"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1742934027823-7ab9021e470e?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-plumbing-m1",
        "title": "Materials & tools",
        "lessons": [
          {
            "id": "course-plumbing-m1-l1",
            "title": "Pipe types",
            "duration": "18 min",
            "summary": "Covers Pipe types in Materials & tools (Plumbing Technician).",
            "type": "video"
          },
          {
            "id": "course-plumbing-m1-l2",
            "title": "Threading & jointing",
            "duration": "14 min",
            "summary": "Covers Threading & jointing in Materials & tools (Plumbing Technician).",
            "type": "reading"
          },
          {
            "id": "course-plumbing-m1-l3",
            "title": "Tool safety",
            "duration": "14 min",
            "summary": "Covers Tool safety in Materials & tools (Plumbing Technician).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-plumbing-m2",
        "title": "Installation",
        "lessons": [
          {
            "id": "course-plumbing-m2-l1",
            "title": "Water supply lines",
            "duration": "18 min",
            "summary": "Covers Water supply lines in Installation (Plumbing Technician).",
            "type": "video"
          },
          {
            "id": "course-plumbing-m2-l2",
            "title": "Sanitary fixtures",
            "duration": "14 min",
            "summary": "Covers Sanitary fixtures in Installation (Plumbing Technician).",
            "type": "reading"
          },
          {
            "id": "course-plumbing-m2-l3",
            "title": "Geyser fitting",
            "duration": "14 min",
            "summary": "Covers Geyser fitting in Installation (Plumbing Technician).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-plumbing-m3",
        "title": "Repair & service",
        "lessons": [
          {
            "id": "course-plumbing-m3-l1",
            "title": "Leak detection",
            "duration": "18 min",
            "summary": "Covers Leak detection in Repair & service (Plumbing Technician).",
            "type": "video"
          },
          {
            "id": "course-plumbing-m3-l2",
            "title": "Drain clearing",
            "duration": "14 min",
            "summary": "Covers Drain clearing in Repair & service (Plumbing Technician).",
            "type": "reading"
          },
          {
            "id": "course-plumbing-m3-l3",
            "title": "Costing a job",
            "duration": "25 min",
            "summary": "Covers Costing a job in Repair & service (Plumbing Technician).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-carpentry",
    "id": "course-carpentry",
    "title": "Carpentry & Furniture Making",
    "category": "Carpentry",
    "provider": "NSTI Delhi — National Skill Training Institute",
    "city": "New Delhi",
    "mode": "Offline",
    "duration": "5 months · 12 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,499",
    "language": "English · हिन्दी UI",
    "description": "Joinery, finishing and modular furniture work. You learn on hand tools first, then power tools, and finish with a piece you keep.",
    "outcomes": [
      "Cut accurate joints by hand and with power tools",
      "Read furniture drawings and produce a cutting list",
      "Sand, stain and finish surfaces to sale quality"
    ],
    "thumbnailUrl": "https://images.unsplash.com/flagged/photo-1576485436509-a7d286952b65?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-carpentry-m1",
        "title": "Hand tools",
        "lessons": [
          {
            "id": "course-carpentry-m1-l1",
            "title": "Measuring & marking",
            "duration": "18 min",
            "summary": "Covers Measuring & marking in Hand tools (Carpentry & Furniture Making).",
            "type": "video"
          },
          {
            "id": "course-carpentry-m1-l2",
            "title": "Sawing",
            "duration": "14 min",
            "summary": "Covers Sawing in Hand tools (Carpentry & Furniture Making).",
            "type": "reading"
          },
          {
            "id": "course-carpentry-m1-l3",
            "title": "Chisel work",
            "duration": "14 min",
            "summary": "Covers Chisel work in Hand tools (Carpentry & Furniture Making).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-carpentry-m2",
        "title": "Joinery",
        "lessons": [
          {
            "id": "course-carpentry-m2-l1",
            "title": "Mortise & tenon",
            "duration": "18 min",
            "summary": "Covers Mortise & tenon in Joinery (Carpentry & Furniture Making).",
            "type": "video"
          },
          {
            "id": "course-carpentry-m2-l2",
            "title": "Dovetails",
            "duration": "14 min",
            "summary": "Covers Dovetails in Joinery (Carpentry & Furniture Making).",
            "type": "reading"
          },
          {
            "id": "course-carpentry-m2-l3",
            "title": "Dowel joints",
            "duration": "14 min",
            "summary": "Covers Dowel joints in Joinery (Carpentry & Furniture Making).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-carpentry-m3",
        "title": "Finishing",
        "lessons": [
          {
            "id": "course-carpentry-m3-l1",
            "title": "Sanding",
            "duration": "18 min",
            "summary": "Covers Sanding in Finishing (Carpentry & Furniture Making).",
            "type": "video"
          },
          {
            "id": "course-carpentry-m3-l2",
            "title": "Staining & polish",
            "duration": "14 min",
            "summary": "Covers Staining & polish in Finishing (Carpentry & Furniture Making).",
            "type": "reading"
          },
          {
            "id": "course-carpentry-m3-l3",
            "title": "Hardware fitting",
            "duration": "25 min",
            "summary": "Covers Hardware fitting in Finishing (Carpentry & Furniture Making).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-electrical-technician",
    "id": "course-electrical-technician",
    "title": "Electrical Technician",
    "category": "Electrical Technician",
    "provider": "Tata Power Renewables",
    "city": "Mumbai",
    "mode": "Offline",
    "duration": "5 months · 12 hrs/week",
    "level": "Intermediate",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Domestic and light commercial wiring done to code. Load calculation, distribution boards, earthing and fault finding — with electrical safety treated as the first subject, not the last.",
    "outcomes": [
      "Wire a distribution board and size protective devices",
      "Calculate load and select correct cable ratings",
      "Trace and repair faults with a multimeter and megger"
    ],
    "thumbnailUrl": "https://images.unsplash.com/flagged/photo-1574097656146-0b43b7660cb6?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-electrical-technician-m1",
        "title": "Fundamentals",
        "lessons": [
          {
            "id": "course-electrical-technician-m1-l1",
            "title": "Ohm's law in practice",
            "duration": "18 min",
            "summary": "Covers Ohm's law in practice in Fundamentals (Electrical Technician).",
            "type": "video"
          },
          {
            "id": "course-electrical-technician-m1-l2",
            "title": "AC circuits",
            "duration": "14 min",
            "summary": "Covers AC circuits in Fundamentals (Electrical Technician).",
            "type": "reading"
          },
          {
            "id": "course-electrical-technician-m1-l3",
            "title": "Safety & lockout",
            "duration": "14 min",
            "summary": "Covers Safety & lockout in Fundamentals (Electrical Technician).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-electrical-technician-m2",
        "title": "Installation",
        "lessons": [
          {
            "id": "course-electrical-technician-m2-l1",
            "title": "Conduit & wiring",
            "duration": "18 min",
            "summary": "Covers Conduit & wiring in Installation (Electrical Technician).",
            "type": "video"
          },
          {
            "id": "course-electrical-technician-m2-l2",
            "title": "Distribution boards",
            "duration": "14 min",
            "summary": "Covers Distribution boards in Installation (Electrical Technician).",
            "type": "reading"
          },
          {
            "id": "course-electrical-technician-m2-l3",
            "title": "Earthing",
            "duration": "14 min",
            "summary": "Covers Earthing in Installation (Electrical Technician).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-electrical-technician-m3",
        "title": "Fault finding",
        "lessons": [
          {
            "id": "course-electrical-technician-m3-l1",
            "title": "Multimeter use",
            "duration": "18 min",
            "summary": "Covers Multimeter use in Fault finding (Electrical Technician).",
            "type": "video"
          },
          {
            "id": "course-electrical-technician-m3-l2",
            "title": "Insulation testing",
            "duration": "14 min",
            "summary": "Covers Insulation testing in Fault finding (Electrical Technician).",
            "type": "reading"
          },
          {
            "id": "course-electrical-technician-m3-l3",
            "title": "Load balancing",
            "duration": "25 min",
            "summary": "Covers Load balancing in Fault finding (Electrical Technician).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-welding",
    "id": "course-welding",
    "title": "Welding & Fabrication",
    "category": "Welding",
    "provider": "Bharat Precision Components",
    "city": "New Delhi",
    "mode": "Offline",
    "duration": "4 months · 14 hrs/week",
    "level": "Intermediate",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Arc, MIG and TIG welding on mild steel and stainless, plus the fabrication math behind a clean joint. Weld quality is assessed against visual inspection standards, not opinion.",
    "outcomes": [
      "Produce sound butt and fillet welds in multiple positions",
      "Set current, gas and travel speed for the material",
      "Read fabrication drawings and mark out accurately"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1741437137939-e5d4b5a29be5?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-welding-m1",
        "title": "Safety & setup",
        "lessons": [
          {
            "id": "course-welding-m1-l1",
            "title": "PPE",
            "duration": "18 min",
            "summary": "Covers PPE in Safety & setup (Welding & Fabrication).",
            "type": "video"
          },
          {
            "id": "course-welding-m1-l2",
            "title": "Fume control",
            "duration": "14 min",
            "summary": "Covers Fume control in Safety & setup (Welding & Fabrication).",
            "type": "reading"
          },
          {
            "id": "course-welding-m1-l3",
            "title": "Machine setup",
            "duration": "14 min",
            "summary": "Covers Machine setup in Safety & setup (Welding & Fabrication).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-welding-m2",
        "title": "Processes",
        "lessons": [
          {
            "id": "course-welding-m2-l1",
            "title": "Shielded metal arc",
            "duration": "18 min",
            "summary": "Covers Shielded metal arc in Processes (Welding & Fabrication).",
            "type": "video"
          },
          {
            "id": "course-welding-m2-l2",
            "title": "MIG",
            "duration": "14 min",
            "summary": "Covers MIG in Processes (Welding & Fabrication).",
            "type": "reading"
          },
          {
            "id": "course-welding-m2-l3",
            "title": "TIG on stainless",
            "duration": "14 min",
            "summary": "Covers TIG on stainless in Processes (Welding & Fabrication).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-welding-m3",
        "title": "Fabrication",
        "lessons": [
          {
            "id": "course-welding-m3-l1",
            "title": "Drawing interpretation",
            "duration": "18 min",
            "summary": "Covers Drawing interpretation in Fabrication (Welding & Fabrication).",
            "type": "video"
          },
          {
            "id": "course-welding-m3-l2",
            "title": "Marking out",
            "duration": "14 min",
            "summary": "Covers Marking out in Fabrication (Welding & Fabrication).",
            "type": "reading"
          },
          {
            "id": "course-welding-m3-l3",
            "title": "Weld inspection",
            "duration": "25 min",
            "summary": "Covers Weld inspection in Fabrication (Welding & Fabrication).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-house-painting",
    "id": "course-house-painting",
    "title": "House Painting & Surface Finishing",
    "category": "House Painting",
    "provider": "NSTI Delhi — National Skill Training Institute",
    "city": "New Delhi",
    "mode": "Offline",
    "duration": "3 months · 10 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Surface preparation, putty work, texture finishes and spray application. Includes estimating paint quantity and quoting a room, which is where most independent painters lose money.",
    "outcomes": [
      "Prepare and prime walls to a defect-free finish",
      "Apply emulsion, enamel and texture coatings evenly",
      "Estimate material quantity and quote a job accurately"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1666718621307-1e864744cfef?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-house-painting-m1",
        "title": "Preparation",
        "lessons": [
          {
            "id": "course-house-painting-m1-l1",
            "title": "Surface cleaning",
            "duration": "18 min",
            "summary": "Covers Surface cleaning in Preparation (House Painting & Surface Finishing).",
            "type": "video"
          },
          {
            "id": "course-house-painting-m1-l2",
            "title": "Putty & sanding",
            "duration": "14 min",
            "summary": "Covers Putty & sanding in Preparation (House Painting & Surface Finishing).",
            "type": "reading"
          },
          {
            "id": "course-house-painting-m1-l3",
            "title": "Priming",
            "duration": "14 min",
            "summary": "Covers Priming in Preparation (House Painting & Surface Finishing).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-house-painting-m2",
        "title": "Application",
        "lessons": [
          {
            "id": "course-house-painting-m2-l1",
            "title": "Brush & roller technique",
            "duration": "18 min",
            "summary": "Covers Brush & roller technique in Application (House Painting & Surface Finishing).",
            "type": "video"
          },
          {
            "id": "course-house-painting-m2-l2",
            "title": "Spray guns",
            "duration": "14 min",
            "summary": "Covers Spray guns in Application (House Painting & Surface Finishing).",
            "type": "reading"
          },
          {
            "id": "course-house-painting-m2-l3",
            "title": "Texture finishes",
            "duration": "14 min",
            "summary": "Covers Texture finishes in Application (House Painting & Surface Finishing).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-house-painting-m3",
        "title": "Running the job",
        "lessons": [
          {
            "id": "course-house-painting-m3-l1",
            "title": "Quantity estimation",
            "duration": "18 min",
            "summary": "Covers Quantity estimation in Running the job (House Painting & Surface Finishing).",
            "type": "video"
          },
          {
            "id": "course-house-painting-m3-l2",
            "title": "Quoting",
            "duration": "14 min",
            "summary": "Covers Quoting in Running the job (House Painting & Surface Finishing).",
            "type": "reading"
          },
          {
            "id": "course-house-painting-m3-l3",
            "title": "Site safety",
            "duration": "25 min",
            "summary": "Covers Site safety in Running the job (House Painting & Surface Finishing).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-sales",
    "id": "course-sales",
    "title": "Sales & Business Development",
    "category": "Sales",
    "provider": "Suraksha Insurance Advisors",
    "city": "Mumbai",
    "mode": "Hybrid",
    "duration": "2 months · 6 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹1,999",
    "language": "English · हिन्दी UI",
    "description": "Prospecting, qualification, objection handling and closing — taught with real call recordings and live role-play rather than scripts to memorize.",
    "outcomes": [
      "Qualify leads against a repeatable framework",
      "Handle price and trust objections without discounting",
      "Run a disciplined pipeline in a CRM"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1572521165329-b197f9ea3da6?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-sales-m1",
        "title": "Prospecting",
        "lessons": [
          {
            "id": "course-sales-m1-l1",
            "title": "Lead sourcing",
            "duration": "18 min",
            "summary": "Covers Lead sourcing in Prospecting (Sales & Business Development).",
            "type": "video"
          },
          {
            "id": "course-sales-m1-l2",
            "title": "Cold calling",
            "duration": "14 min",
            "summary": "Covers Cold calling in Prospecting (Sales & Business Development).",
            "type": "reading"
          },
          {
            "id": "course-sales-m1-l3",
            "title": "First meetings",
            "duration": "14 min",
            "summary": "Covers First meetings in Prospecting (Sales & Business Development).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-sales-m2",
        "title": "Selling",
        "lessons": [
          {
            "id": "course-sales-m2-l1",
            "title": "Discovery questions",
            "duration": "18 min",
            "summary": "Covers Discovery questions in Selling (Sales & Business Development).",
            "type": "video"
          },
          {
            "id": "course-sales-m2-l2",
            "title": "Objection handling",
            "duration": "14 min",
            "summary": "Covers Objection handling in Selling (Sales & Business Development).",
            "type": "reading"
          },
          {
            "id": "course-sales-m2-l3",
            "title": "Negotiation",
            "duration": "14 min",
            "summary": "Covers Negotiation in Selling (Sales & Business Development).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-sales-m3",
        "title": "Discipline",
        "lessons": [
          {
            "id": "course-sales-m3-l1",
            "title": "CRM hygiene",
            "duration": "18 min",
            "summary": "Covers CRM hygiene in Discipline (Sales & Business Development).",
            "type": "video"
          },
          {
            "id": "course-sales-m3-l2",
            "title": "Forecasting",
            "duration": "14 min",
            "summary": "Covers Forecasting in Discipline (Sales & Business Development).",
            "type": "reading"
          },
          {
            "id": "course-sales-m3-l3",
            "title": "Follow-up cadence",
            "duration": "25 min",
            "summary": "Covers Follow-up cadence in Discipline (Sales & Business Development).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-retail-management",
    "id": "course-retail-management",
    "title": "Retail Store Management",
    "category": "Retail Management",
    "provider": "Greenmart Supermarket",
    "city": "Ahmedabad",
    "mode": "Hybrid",
    "duration": "3 months · 8 hrs/week",
    "level": "Intermediate",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Running a store floor: stock control, shrinkage, staff rostering, visual merchandising and daily reconciliation. Built from how supermarket branches actually operate.",
    "outcomes": [
      "Manage inventory levels and control shrinkage",
      "Roster staff against footfall patterns",
      "Merchandise a floor to lift basket size"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1704433725206-d447f91447e6?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-retail-management-m1",
        "title": "Stock",
        "lessons": [
          {
            "id": "course-retail-management-m1-l1",
            "title": "Inventory systems",
            "duration": "18 min",
            "summary": "Covers Inventory systems in Stock (Retail Store Management).",
            "type": "video"
          },
          {
            "id": "course-retail-management-m1-l2",
            "title": "Shrinkage control",
            "duration": "14 min",
            "summary": "Covers Shrinkage control in Stock (Retail Store Management).",
            "type": "reading"
          },
          {
            "id": "course-retail-management-m1-l3",
            "title": "Supplier returns",
            "duration": "14 min",
            "summary": "Covers Supplier returns in Stock (Retail Store Management).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-retail-management-m2",
        "title": "People",
        "lessons": [
          {
            "id": "course-retail-management-m2-l1",
            "title": "Rostering",
            "duration": "18 min",
            "summary": "Covers Rostering in People (Retail Store Management).",
            "type": "video"
          },
          {
            "id": "course-retail-management-m2-l2",
            "title": "Floor supervision",
            "duration": "14 min",
            "summary": "Covers Floor supervision in People (Retail Store Management).",
            "type": "reading"
          },
          {
            "id": "course-retail-management-m2-l3",
            "title": "Shift handover",
            "duration": "14 min",
            "summary": "Covers Shift handover in People (Retail Store Management).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-retail-management-m3",
        "title": "Sales floor",
        "lessons": [
          {
            "id": "course-retail-management-m3-l1",
            "title": "Visual merchandising",
            "duration": "18 min",
            "summary": "Covers Visual merchandising in Sales floor (Retail Store Management).",
            "type": "video"
          },
          {
            "id": "course-retail-management-m3-l2",
            "title": "Promotions",
            "duration": "14 min",
            "summary": "Covers Promotions in Sales floor (Retail Store Management).",
            "type": "reading"
          },
          {
            "id": "course-retail-management-m3-l3",
            "title": "Daily reconciliation",
            "duration": "25 min",
            "summary": "Covers Daily reconciliation in Sales floor (Retail Store Management).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-customer-service",
    "id": "course-customer-service",
    "title": "Customer Service Excellence",
    "category": "Customer Service",
    "provider": "Tech Mahindra SMART Academy",
    "city": "Online",
    "mode": "Online",
    "duration": "6 weeks · 8 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Voice and chat support done well — de-escalation, accurate logging and the judgment to know when to escalate. Includes call quality scoring against real rubrics.",
    "outcomes": [
      "De-escalate an angry customer without conceding policy",
      "Log interactions so the next agent needs no context",
      "Meet resolution-time and quality targets consistently"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1637589308599-3478cc55510d?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-customer-service-m1",
        "title": "Foundations",
        "lessons": [
          {
            "id": "course-customer-service-m1-l1",
            "title": "Active listening",
            "duration": "18 min",
            "summary": "Covers Active listening in Foundations (Customer Service Excellence).",
            "type": "video"
          },
          {
            "id": "course-customer-service-m1-l2",
            "title": "Tone control",
            "duration": "14 min",
            "summary": "Covers Tone control in Foundations (Customer Service Excellence).",
            "type": "reading"
          },
          {
            "id": "course-customer-service-m1-l3",
            "title": "Process knowledge",
            "duration": "14 min",
            "summary": "Covers Process knowledge in Foundations (Customer Service Excellence).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-customer-service-m2",
        "title": "Difficult calls",
        "lessons": [
          {
            "id": "course-customer-service-m2-l1",
            "title": "De-escalation",
            "duration": "18 min",
            "summary": "Covers De-escalation in Difficult calls (Customer Service Excellence).",
            "type": "video"
          },
          {
            "id": "course-customer-service-m2-l2",
            "title": "Saying no clearly",
            "duration": "14 min",
            "summary": "Covers Saying no clearly in Difficult calls (Customer Service Excellence).",
            "type": "reading"
          },
          {
            "id": "course-customer-service-m2-l3",
            "title": "Escalation rules",
            "duration": "14 min",
            "summary": "Covers Escalation rules in Difficult calls (Customer Service Excellence).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-customer-service-m3",
        "title": "Quality",
        "lessons": [
          {
            "id": "course-customer-service-m3-l1",
            "title": "CRM logging",
            "duration": "18 min",
            "summary": "Covers CRM logging in Quality (Customer Service Excellence).",
            "type": "video"
          },
          {
            "id": "course-customer-service-m3-l2",
            "title": "Scoring rubrics",
            "duration": "14 min",
            "summary": "Covers Scoring rubrics in Quality (Customer Service Excellence).",
            "type": "reading"
          },
          {
            "id": "course-customer-service-m3-l3",
            "title": "Resolution metrics",
            "duration": "25 min",
            "summary": "Covers Resolution metrics in Quality (Customer Service Excellence).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-photography",
    "id": "course-photography",
    "title": "Photography & Photo Editing",
    "category": "Photography",
    "provider": "Shubh Moments Photography",
    "city": "Chennai",
    "mode": "Hybrid",
    "duration": "3 months · 8 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,499",
    "language": "English · हिन्दी UI",
    "description": "Exposure, composition and light — then Lightroom. Weighted toward event and portrait work, because that is where the paying jobs are for new photographers in India.",
    "outcomes": [
      "Shoot confidently in manual across changing light",
      "Light a portrait with one flash and a reflector",
      "Edit and deliver a consistent gallery in Lightroom"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1524069290683-0457abfe42c3?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-photography-m1",
        "title": "Camera craft",
        "lessons": [
          {
            "id": "course-photography-m1-l1",
            "title": "Exposure triangle",
            "duration": "18 min",
            "summary": "Covers Exposure triangle in Camera craft (Photography & Photo Editing).",
            "type": "video"
          },
          {
            "id": "course-photography-m1-l2",
            "title": "Focus modes",
            "duration": "14 min",
            "summary": "Covers Focus modes in Camera craft (Photography & Photo Editing).",
            "type": "reading"
          },
          {
            "id": "course-photography-m1-l3",
            "title": "Lens choice",
            "duration": "14 min",
            "summary": "Covers Lens choice in Camera craft (Photography & Photo Editing).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-photography-m2",
        "title": "Light",
        "lessons": [
          {
            "id": "course-photography-m2-l1",
            "title": "Natural light",
            "duration": "18 min",
            "summary": "Covers Natural light in Light (Photography & Photo Editing).",
            "type": "video"
          },
          {
            "id": "course-photography-m2-l2",
            "title": "Single-flash portraits",
            "duration": "14 min",
            "summary": "Covers Single-flash portraits in Light (Photography & Photo Editing).",
            "type": "reading"
          },
          {
            "id": "course-photography-m2-l3",
            "title": "Event lighting",
            "duration": "14 min",
            "summary": "Covers Event lighting in Light (Photography & Photo Editing).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-photography-m3",
        "title": "Post",
        "lessons": [
          {
            "id": "course-photography-m3-l1",
            "title": "Lightroom catalog",
            "duration": "18 min",
            "summary": "Covers Lightroom catalog in Post (Photography & Photo Editing).",
            "type": "video"
          },
          {
            "id": "course-photography-m3-l2",
            "title": "Color consistency",
            "duration": "14 min",
            "summary": "Covers Color consistency in Post (Photography & Photo Editing).",
            "type": "reading"
          },
          {
            "id": "course-photography-m3-l3",
            "title": "Client delivery",
            "duration": "25 min",
            "summary": "Covers Client delivery in Post (Photography & Photo Editing).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-motion-graphics",
    "id": "course-motion-graphics",
    "title": "Motion Graphics with After Effects",
    "category": "Motion Graphics",
    "provider": "Reelworks Media",
    "city": "Online",
    "mode": "Online",
    "duration": "3 months · 9 hrs/week",
    "level": "Intermediate",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Animation principles applied to real deliverables — logo stings, explainer sequences and social templates that hold up at speed.",
    "outcomes": [
      "Animate with easing that reads as intentional",
      "Build reusable templates with expressions",
      "Render efficiently for every delivery format"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1742203101775-d2344f8ecd3d?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-motion-graphics-m1",
        "title": "Principles",
        "lessons": [
          {
            "id": "course-motion-graphics-m1-l1",
            "title": "Timing & spacing",
            "duration": "18 min",
            "summary": "Covers Timing & spacing in Principles (Motion Graphics with After Effects).",
            "type": "video"
          },
          {
            "id": "course-motion-graphics-m1-l2",
            "title": "Easing curves",
            "duration": "14 min",
            "summary": "Covers Easing curves in Principles (Motion Graphics with After Effects).",
            "type": "reading"
          },
          {
            "id": "course-motion-graphics-m1-l3",
            "title": "Anticipation",
            "duration": "14 min",
            "summary": "Covers Anticipation in Principles (Motion Graphics with After Effects).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-motion-graphics-m2",
        "title": "After Effects",
        "lessons": [
          {
            "id": "course-motion-graphics-m2-l1",
            "title": "Shape layers",
            "duration": "18 min",
            "summary": "Covers Shape layers in After Effects (Motion Graphics with After Effects).",
            "type": "video"
          },
          {
            "id": "course-motion-graphics-m2-l2",
            "title": "Masks & mattes",
            "duration": "14 min",
            "summary": "Covers Masks & mattes in After Effects (Motion Graphics with After Effects).",
            "type": "reading"
          },
          {
            "id": "course-motion-graphics-m2-l3",
            "title": "Expressions",
            "duration": "14 min",
            "summary": "Covers Expressions in After Effects (Motion Graphics with After Effects).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-motion-graphics-m3",
        "title": "Delivery",
        "lessons": [
          {
            "id": "course-motion-graphics-m3-l1",
            "title": "Template building",
            "duration": "18 min",
            "summary": "Covers Template building in Delivery (Motion Graphics with After Effects).",
            "type": "video"
          },
          {
            "id": "course-motion-graphics-m3-l2",
            "title": "Render settings",
            "duration": "14 min",
            "summary": "Covers Render settings in Delivery (Motion Graphics with After Effects).",
            "type": "reading"
          },
          {
            "id": "course-motion-graphics-m3-l3",
            "title": "Handoff",
            "duration": "25 min",
            "summary": "Covers Handoff in Delivery (Motion Graphics with After Effects).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-content-creation",
    "id": "course-content-creation",
    "title": "Content Creation for Social Media",
    "category": "Content Creation",
    "provider": "BrandBaaja Digital",
    "city": "Online",
    "mode": "Online",
    "duration": "6 weeks · 6 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,499",
    "language": "English · हिन्दी UI",
    "description": "Scripting, shooting and editing short-form video on a phone, plus the distribution habits that decide whether anyone sees it. Built for creators and small-business owners alike.",
    "outcomes": [
      "Script hooks that survive the first three seconds",
      "Shoot and edit publishable video on a phone",
      "Read analytics and adjust what you publish next"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1741183396027-543ebe665c5b?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-content-creation-m1",
        "title": "Ideas",
        "lessons": [
          {
            "id": "course-content-creation-m1-l1",
            "title": "Hook writing",
            "duration": "18 min",
            "summary": "Covers Hook writing in Ideas (Content Creation for Social Media).",
            "type": "video"
          },
          {
            "id": "course-content-creation-m1-l2",
            "title": "Content pillars",
            "duration": "14 min",
            "summary": "Covers Content pillars in Ideas (Content Creation for Social Media).",
            "type": "reading"
          },
          {
            "id": "course-content-creation-m1-l3",
            "title": "Batching",
            "duration": "14 min",
            "summary": "Covers Batching in Ideas (Content Creation for Social Media).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-content-creation-m2",
        "title": "Production",
        "lessons": [
          {
            "id": "course-content-creation-m2-l1",
            "title": "Phone cinematography",
            "duration": "18 min",
            "summary": "Covers Phone cinematography in Production (Content Creation for Social Media).",
            "type": "video"
          },
          {
            "id": "course-content-creation-m2-l2",
            "title": "Lighting on a budget",
            "duration": "14 min",
            "summary": "Covers Lighting on a budget in Production (Content Creation for Social Media).",
            "type": "reading"
          },
          {
            "id": "course-content-creation-m2-l3",
            "title": "Mobile editing",
            "duration": "14 min",
            "summary": "Covers Mobile editing in Production (Content Creation for Social Media).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-content-creation-m3",
        "title": "Distribution",
        "lessons": [
          {
            "id": "course-content-creation-m3-l1",
            "title": "Posting cadence",
            "duration": "18 min",
            "summary": "Covers Posting cadence in Distribution (Content Creation for Social Media).",
            "type": "video"
          },
          {
            "id": "course-content-creation-m3-l2",
            "title": "Analytics",
            "duration": "14 min",
            "summary": "Covers Analytics in Distribution (Content Creation for Social Media).",
            "type": "reading"
          },
          {
            "id": "course-content-creation-m3-l3",
            "title": "Community replies",
            "duration": "25 min",
            "summary": "Covers Community replies in Distribution (Content Creation for Social Media).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-caregiver",
    "id": "course-caregiver",
    "title": "Caregiver & Home Attendant Training",
    "category": "Caregiver Training",
    "provider": "Aarogya Multispeciality Clinic",
    "city": "Pune",
    "mode": "Hybrid",
    "duration": "3 months · 10 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Elderly and post-operative home care — mobility support, medication schedules, hygiene and the communication skills that make a family trust you in their home.",
    "outcomes": [
      "Assist safely with mobility, bathing and feeding",
      "Follow medication schedules and spot warning signs",
      "Communicate clearly with families and doctors"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1551731409-43eb3e517a1a?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-caregiver-m1",
        "title": "Daily care",
        "lessons": [
          {
            "id": "course-caregiver-m1-l1",
            "title": "Mobility assistance",
            "duration": "18 min",
            "summary": "Covers Mobility assistance in Daily care (Caregiver & Home Attendant Training).",
            "type": "video"
          },
          {
            "id": "course-caregiver-m1-l2",
            "title": "Personal hygiene",
            "duration": "14 min",
            "summary": "Covers Personal hygiene in Daily care (Caregiver & Home Attendant Training).",
            "type": "reading"
          },
          {
            "id": "course-caregiver-m1-l3",
            "title": "Nutrition",
            "duration": "14 min",
            "summary": "Covers Nutrition in Daily care (Caregiver & Home Attendant Training).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-caregiver-m2",
        "title": "Clinical basics",
        "lessons": [
          {
            "id": "course-caregiver-m2-l1",
            "title": "Vitals",
            "duration": "18 min",
            "summary": "Covers Vitals in Clinical basics (Caregiver & Home Attendant Training).",
            "type": "video"
          },
          {
            "id": "course-caregiver-m2-l2",
            "title": "Medication schedules",
            "duration": "14 min",
            "summary": "Covers Medication schedules in Clinical basics (Caregiver & Home Attendant Training).",
            "type": "reading"
          },
          {
            "id": "course-caregiver-m2-l3",
            "title": "Warning signs",
            "duration": "14 min",
            "summary": "Covers Warning signs in Clinical basics (Caregiver & Home Attendant Training).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-caregiver-m3",
        "title": "In the home",
        "lessons": [
          {
            "id": "course-caregiver-m3-l1",
            "title": "Family communication",
            "duration": "18 min",
            "summary": "Covers Family communication in In the home (Caregiver & Home Attendant Training).",
            "type": "video"
          },
          {
            "id": "course-caregiver-m3-l2",
            "title": "Record keeping",
            "duration": "14 min",
            "summary": "Covers Record keeping in In the home (Caregiver & Home Attendant Training).",
            "type": "reading"
          },
          {
            "id": "course-caregiver-m3-l3",
            "title": "Boundaries",
            "duration": "25 min",
            "summary": "Covers Boundaries in In the home (Caregiver & Home Attendant Training).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-nursing-assistant",
    "id": "course-nursing-assistant",
    "title": "Nursing Assistant (GDA)",
    "category": "Nursing Assistant",
    "provider": "Aarogya Multispeciality Clinic",
    "city": "Pune",
    "mode": "Offline",
    "duration": "6 months · 14 hrs/week",
    "level": "Intermediate",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "The General Duty Assistant pathway — ward support, patient positioning, infection control and specimen handling, with a supervised hospital attachment.",
    "outcomes": [
      "Support ward routines and patient positioning safely",
      "Follow infection-control and biomedical waste protocols",
      "Record observations accurately for the nursing team"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1666718623430-da207b018ea3?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-nursing-assistant-m1",
        "title": "Ward support",
        "lessons": [
          {
            "id": "course-nursing-assistant-m1-l1",
            "title": "Patient positioning",
            "duration": "18 min",
            "summary": "Covers Patient positioning in Ward support (Nursing Assistant (GDA)).",
            "type": "video"
          },
          {
            "id": "course-nursing-assistant-m1-l2",
            "title": "Bed making",
            "duration": "14 min",
            "summary": "Covers Bed making in Ward support (Nursing Assistant (GDA)).",
            "type": "reading"
          },
          {
            "id": "course-nursing-assistant-m1-l3",
            "title": "Mobility aids",
            "duration": "14 min",
            "summary": "Covers Mobility aids in Ward support (Nursing Assistant (GDA)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-nursing-assistant-m2",
        "title": "Safety",
        "lessons": [
          {
            "id": "course-nursing-assistant-m2-l1",
            "title": "Infection control",
            "duration": "18 min",
            "summary": "Covers Infection control in Safety (Nursing Assistant (GDA)).",
            "type": "video"
          },
          {
            "id": "course-nursing-assistant-m2-l2",
            "title": "Waste segregation",
            "duration": "14 min",
            "summary": "Covers Waste segregation in Safety (Nursing Assistant (GDA)).",
            "type": "reading"
          },
          {
            "id": "course-nursing-assistant-m2-l3",
            "title": "PPE",
            "duration": "14 min",
            "summary": "Covers PPE in Safety (Nursing Assistant (GDA)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-nursing-assistant-m3",
        "title": "Clinical support",
        "lessons": [
          {
            "id": "course-nursing-assistant-m3-l1",
            "title": "Vitals charting",
            "duration": "18 min",
            "summary": "Covers Vitals charting in Clinical support (Nursing Assistant (GDA)).",
            "type": "video"
          },
          {
            "id": "course-nursing-assistant-m3-l2",
            "title": "Specimen handling",
            "duration": "14 min",
            "summary": "Covers Specimen handling in Clinical support (Nursing Assistant (GDA)).",
            "type": "reading"
          },
          {
            "id": "course-nursing-assistant-m3-l3",
            "title": "Handover",
            "duration": "25 min",
            "summary": "Covers Handover in Clinical support (Nursing Assistant (GDA)).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-medical-reception",
    "id": "course-medical-reception",
    "title": "Medical Reception & Records",
    "category": "Medical Reception",
    "provider": "Aarogya Multispeciality Clinic",
    "city": "Pune",
    "mode": "Hybrid",
    "duration": "2 months · 8 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹1,999",
    "language": "English · हिन्दी UI",
    "description": "Front desk work in a clinic: appointment flow, patient registration, insurance paperwork and medical records handling under confidentiality rules.",
    "outcomes": [
      "Run an appointment queue without losing walk-ins",
      "Register patients and maintain accurate records",
      "Handle billing and insurance documentation"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1666718623429-4d0fe8a1662c?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-medical-reception-m1",
        "title": "Front desk",
        "lessons": [
          {
            "id": "course-medical-reception-m1-l1",
            "title": "Appointment systems",
            "duration": "18 min",
            "summary": "Covers Appointment systems in Front desk (Medical Reception & Records).",
            "type": "video"
          },
          {
            "id": "course-medical-reception-m1-l2",
            "title": "Queue management",
            "duration": "14 min",
            "summary": "Covers Queue management in Front desk (Medical Reception & Records).",
            "type": "reading"
          },
          {
            "id": "course-medical-reception-m1-l3",
            "title": "Phone handling",
            "duration": "14 min",
            "summary": "Covers Phone handling in Front desk (Medical Reception & Records).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-medical-reception-m2",
        "title": "Records",
        "lessons": [
          {
            "id": "course-medical-reception-m2-l1",
            "title": "Patient registration",
            "duration": "18 min",
            "summary": "Covers Patient registration in Records (Medical Reception & Records).",
            "type": "video"
          },
          {
            "id": "course-medical-reception-m2-l2",
            "title": "Confidentiality",
            "duration": "14 min",
            "summary": "Covers Confidentiality in Records (Medical Reception & Records).",
            "type": "reading"
          },
          {
            "id": "course-medical-reception-m2-l3",
            "title": "Filing systems",
            "duration": "14 min",
            "summary": "Covers Filing systems in Records (Medical Reception & Records).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-medical-reception-m3",
        "title": "Money",
        "lessons": [
          {
            "id": "course-medical-reception-m3-l1",
            "title": "Billing entries",
            "duration": "18 min",
            "summary": "Covers Billing entries in Money (Medical Reception & Records).",
            "type": "video"
          },
          {
            "id": "course-medical-reception-m3-l2",
            "title": "Insurance paperwork",
            "duration": "14 min",
            "summary": "Covers Insurance paperwork in Money (Medical Reception & Records).",
            "type": "reading"
          },
          {
            "id": "course-medical-reception-m3-l3",
            "title": "Daily reconciliation",
            "duration": "25 min",
            "summary": "Covers Daily reconciliation in Money (Medical Reception & Records).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-healthcare-support",
    "id": "course-healthcare-support",
    "title": "Healthcare Support Services",
    "category": "Healthcare Support",
    "provider": "Aarogya Multispeciality Clinic",
    "city": "Pune",
    "mode": "Offline",
    "duration": "3 months · 10 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "The support functions a hospital runs on — sterilization, sample transport, equipment handling and patient movement — plus the safety rules governing each.",
    "outcomes": [
      "Handle sterilization and equipment protocols correctly",
      "Transport samples and patients safely",
      "Work within hospital safety and hygiene standards"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1604177091072-b7b677a077f6?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-healthcare-support-m1",
        "title": "Hygiene",
        "lessons": [
          {
            "id": "course-healthcare-support-m1-l1",
            "title": "Sterilization",
            "duration": "18 min",
            "summary": "Covers Sterilization in Hygiene (Healthcare Support Services).",
            "type": "video"
          },
          {
            "id": "course-healthcare-support-m1-l2",
            "title": "Cleaning protocols",
            "duration": "14 min",
            "summary": "Covers Cleaning protocols in Hygiene (Healthcare Support Services).",
            "type": "reading"
          },
          {
            "id": "course-healthcare-support-m1-l3",
            "title": "Waste handling",
            "duration": "14 min",
            "summary": "Covers Waste handling in Hygiene (Healthcare Support Services).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-healthcare-support-m2",
        "title": "Logistics",
        "lessons": [
          {
            "id": "course-healthcare-support-m2-l1",
            "title": "Sample transport",
            "duration": "18 min",
            "summary": "Covers Sample transport in Logistics (Healthcare Support Services).",
            "type": "video"
          },
          {
            "id": "course-healthcare-support-m2-l2",
            "title": "Patient movement",
            "duration": "14 min",
            "summary": "Covers Patient movement in Logistics (Healthcare Support Services).",
            "type": "reading"
          },
          {
            "id": "course-healthcare-support-m2-l3",
            "title": "Equipment care",
            "duration": "14 min",
            "summary": "Covers Equipment care in Logistics (Healthcare Support Services).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-healthcare-support-m3",
        "title": "Safety",
        "lessons": [
          {
            "id": "course-healthcare-support-m3-l1",
            "title": "Manual handling",
            "duration": "18 min",
            "summary": "Covers Manual handling in Safety (Healthcare Support Services).",
            "type": "video"
          },
          {
            "id": "course-healthcare-support-m3-l2",
            "title": "Emergency codes",
            "duration": "14 min",
            "summary": "Covers Emergency codes in Safety (Healthcare Support Services).",
            "type": "reading"
          },
          {
            "id": "course-healthcare-support-m3-l3",
            "title": "Reporting",
            "duration": "25 min",
            "summary": "Covers Reporting in Safety (Healthcare Support Services).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-food-service",
    "id": "course-food-service",
    "title": "Food & Beverage Service",
    "category": "Food Service",
    "provider": "Brew Corner Cafe",
    "city": "Bengaluru",
    "mode": "Offline",
    "duration": "3 months · 10 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,999",
    "language": "English · हिन्दी UI",
    "description": "Restaurant and banquet service — table setup, order taking, service sequence and upselling — taught on a live floor rather than from a manual.",
    "outcomes": [
      "Run a section through a full service without prompting",
      "Take and relay orders accurately at peak",
      "Upsell naturally without pressuring a guest"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1742203106871-e38c00104c40?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-food-service-m1",
        "title": "Setup",
        "lessons": [
          {
            "id": "course-food-service-m1-l1",
            "title": "Table settings",
            "duration": "18 min",
            "summary": "Covers Table settings in Setup (Food & Beverage Service).",
            "type": "video"
          },
          {
            "id": "course-food-service-m1-l2",
            "title": "Mise en place",
            "duration": "14 min",
            "summary": "Covers Mise en place in Setup (Food & Beverage Service).",
            "type": "reading"
          },
          {
            "id": "course-food-service-m1-l3",
            "title": "Menu knowledge",
            "duration": "14 min",
            "summary": "Covers Menu knowledge in Setup (Food & Beverage Service).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-food-service-m2",
        "title": "Service",
        "lessons": [
          {
            "id": "course-food-service-m2-l1",
            "title": "Order taking",
            "duration": "18 min",
            "summary": "Covers Order taking in Service (Food & Beverage Service).",
            "type": "video"
          },
          {
            "id": "course-food-service-m2-l2",
            "title": "Service sequence",
            "duration": "14 min",
            "summary": "Covers Service sequence in Service (Food & Beverage Service).",
            "type": "reading"
          },
          {
            "id": "course-food-service-m2-l3",
            "title": "Wine & beverage basics",
            "duration": "14 min",
            "summary": "Covers Wine & beverage basics in Service (Food & Beverage Service).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-food-service-m3",
        "title": "Guest experience",
        "lessons": [
          {
            "id": "course-food-service-m3-l1",
            "title": "Upselling",
            "duration": "18 min",
            "summary": "Covers Upselling in Guest experience (Food & Beverage Service).",
            "type": "video"
          },
          {
            "id": "course-food-service-m3-l2",
            "title": "Complaint handling",
            "duration": "14 min",
            "summary": "Covers Complaint handling in Guest experience (Food & Beverage Service).",
            "type": "reading"
          },
          {
            "id": "course-food-service-m3-l3",
            "title": "Billing",
            "duration": "25 min",
            "summary": "Covers Billing in Guest experience (Food & Beverage Service).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-front-office",
    "id": "course-front-office",
    "title": "Hotel Front Office Operations",
    "category": "Front Office",
    "provider": "Brew Corner Cafe",
    "city": "Bengaluru",
    "mode": "Hybrid",
    "duration": "4 months · 10 hrs/week",
    "level": "Intermediate",
    "isFree": false,
    "priceLabel": "₹2,499",
    "language": "English · हिन्दी UI",
    "description": "Reservations, check-in, guest relations and night audit on a property management system. The desk sets a guest's impression, and this course treats it that way.",
    "outcomes": [
      "Handle reservations and check-in on a PMS",
      "Manage guest requests and complaints at the desk",
      "Complete a night audit and shift handover"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1703745006226-98d4b948dc41?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-front-office-m1",
        "title": "Reservations",
        "lessons": [
          {
            "id": "course-front-office-m1-l1",
            "title": "PMS basics",
            "duration": "18 min",
            "summary": "Covers PMS basics in Reservations (Hotel Front Office Operations).",
            "type": "video"
          },
          {
            "id": "course-front-office-m1-l2",
            "title": "Rate plans",
            "duration": "14 min",
            "summary": "Covers Rate plans in Reservations (Hotel Front Office Operations).",
            "type": "reading"
          },
          {
            "id": "course-front-office-m1-l3",
            "title": "Overbooking policy",
            "duration": "14 min",
            "summary": "Covers Overbooking policy in Reservations (Hotel Front Office Operations).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-front-office-m2",
        "title": "The desk",
        "lessons": [
          {
            "id": "course-front-office-m2-l1",
            "title": "Check-in & check-out",
            "duration": "18 min",
            "summary": "Covers Check-in & check-out in The desk (Hotel Front Office Operations).",
            "type": "video"
          },
          {
            "id": "course-front-office-m2-l2",
            "title": "Guest relations",
            "duration": "14 min",
            "summary": "Covers Guest relations in The desk (Hotel Front Office Operations).",
            "type": "reading"
          },
          {
            "id": "course-front-office-m2-l3",
            "title": "Concierge basics",
            "duration": "14 min",
            "summary": "Covers Concierge basics in The desk (Hotel Front Office Operations).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-front-office-m3",
        "title": "Controls",
        "lessons": [
          {
            "id": "course-front-office-m3-l1",
            "title": "Night audit",
            "duration": "18 min",
            "summary": "Covers Night audit in Controls (Hotel Front Office Operations).",
            "type": "video"
          },
          {
            "id": "course-front-office-m3-l2",
            "title": "Cash handling",
            "duration": "14 min",
            "summary": "Covers Cash handling in Controls (Hotel Front Office Operations).",
            "type": "reading"
          },
          {
            "id": "course-front-office-m3-l3",
            "title": "Shift handover",
            "duration": "25 min",
            "summary": "Covers Shift handover in Controls (Hotel Front Office Operations).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-housekeeping",
    "id": "course-housekeeping",
    "title": "Housekeeping & Facility Standards",
    "category": "Housekeeping",
    "provider": "Brew Corner Cafe",
    "city": "Bengaluru",
    "mode": "Offline",
    "duration": "3 months · 10 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Room servicing to hotel standard, linen and laundry control, chemical safety and inspection checklists — the operational backbone of any property.",
    "outcomes": [
      "Service a room to inspection standard within time",
      "Handle cleaning chemicals and equipment safely",
      "Run linen, laundry and amenity inventory"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1737825101103-c35677e6bd45?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-housekeeping-m1",
        "title": "Room service",
        "lessons": [
          {
            "id": "course-housekeeping-m1-l1",
            "title": "Cleaning sequence",
            "duration": "18 min",
            "summary": "Covers Cleaning sequence in Room service (Housekeeping & Facility Standards).",
            "type": "video"
          },
          {
            "id": "course-housekeeping-m1-l2",
            "title": "Bed making",
            "duration": "14 min",
            "summary": "Covers Bed making in Room service (Housekeeping & Facility Standards).",
            "type": "reading"
          },
          {
            "id": "course-housekeeping-m1-l3",
            "title": "Bathroom standards",
            "duration": "14 min",
            "summary": "Covers Bathroom standards in Room service (Housekeeping & Facility Standards).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-housekeeping-m2",
        "title": "Safety",
        "lessons": [
          {
            "id": "course-housekeeping-m2-l1",
            "title": "Chemical handling",
            "duration": "18 min",
            "summary": "Covers Chemical handling in Safety (Housekeeping & Facility Standards).",
            "type": "video"
          },
          {
            "id": "course-housekeeping-m2-l2",
            "title": "Equipment care",
            "duration": "14 min",
            "summary": "Covers Equipment care in Safety (Housekeeping & Facility Standards).",
            "type": "reading"
          },
          {
            "id": "course-housekeeping-m2-l3",
            "title": "Guest privacy",
            "duration": "14 min",
            "summary": "Covers Guest privacy in Safety (Housekeeping & Facility Standards).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-housekeeping-m3",
        "title": "Control",
        "lessons": [
          {
            "id": "course-housekeeping-m3-l1",
            "title": "Linen inventory",
            "duration": "18 min",
            "summary": "Covers Linen inventory in Control (Housekeeping & Facility Standards).",
            "type": "video"
          },
          {
            "id": "course-housekeeping-m3-l2",
            "title": "Laundry flow",
            "duration": "14 min",
            "summary": "Covers Laundry flow in Control (Housekeeping & Facility Standards).",
            "type": "reading"
          },
          {
            "id": "course-housekeeping-m3-l3",
            "title": "Inspection checklists",
            "duration": "25 min",
            "summary": "Covers Inspection checklists in Control (Housekeeping & Facility Standards).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-tourism",
    "id": "course-tourism",
    "title": "Tourism & Travel Operations",
    "category": "Tourism",
    "provider": "Utsav Event Managers",
    "city": "Kolkata",
    "mode": "Hybrid",
    "duration": "4 months · 8 hrs/week",
    "level": "Beginner",
    "isFree": false,
    "priceLabel": "₹2,499",
    "language": "English · हिन्दी UI",
    "description": "Itinerary planning, ticketing, group handling and destination knowledge for Indian and inbound travel, including the paperwork that trips up new agents.",
    "outcomes": [
      "Build and cost a multi-day itinerary",
      "Handle ticketing, visas and travel documentation",
      "Manage a group tour on the ground"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1594233666755-d1cb282abd25?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-tourism-m1",
        "title": "Planning",
        "lessons": [
          {
            "id": "course-tourism-m1-l1",
            "title": "Itinerary design",
            "duration": "18 min",
            "summary": "Covers Itinerary design in Planning (Tourism & Travel Operations).",
            "type": "video"
          },
          {
            "id": "course-tourism-m1-l2",
            "title": "Costing",
            "duration": "14 min",
            "summary": "Covers Costing in Planning (Tourism & Travel Operations).",
            "type": "reading"
          },
          {
            "id": "course-tourism-m1-l3",
            "title": "Supplier negotiation",
            "duration": "14 min",
            "summary": "Covers Supplier negotiation in Planning (Tourism & Travel Operations).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-tourism-m2",
        "title": "Documentation",
        "lessons": [
          {
            "id": "course-tourism-m2-l1",
            "title": "Ticketing systems",
            "duration": "18 min",
            "summary": "Covers Ticketing systems in Documentation (Tourism & Travel Operations).",
            "type": "video"
          },
          {
            "id": "course-tourism-m2-l2",
            "title": "Visa basics",
            "duration": "14 min",
            "summary": "Covers Visa basics in Documentation (Tourism & Travel Operations).",
            "type": "reading"
          },
          {
            "id": "course-tourism-m2-l3",
            "title": "Travel insurance",
            "duration": "14 min",
            "summary": "Covers Travel insurance in Documentation (Tourism & Travel Operations).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-tourism-m3",
        "title": "On tour",
        "lessons": [
          {
            "id": "course-tourism-m3-l1",
            "title": "Group handling",
            "duration": "18 min",
            "summary": "Covers Group handling in On tour (Tourism & Travel Operations).",
            "type": "video"
          },
          {
            "id": "course-tourism-m3-l2",
            "title": "Destination briefing",
            "duration": "14 min",
            "summary": "Covers Destination briefing in On tour (Tourism & Travel Operations).",
            "type": "reading"
          },
          {
            "id": "course-tourism-m3-l3",
            "title": "Incident management",
            "duration": "25 min",
            "summary": "Covers Incident management in On tour (Tourism & Travel Operations).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-ssc-prep",
    "id": "course-ssc-prep",
    "title": "SSC CGL & CHSL Preparation",
    "category": "SSC Preparation",
    "provider": "Meridian Corporate Services",
    "city": "Online",
    "mode": "Online",
    "duration": "6 months · 15 hrs/week",
    "level": "Intermediate",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Full syllabus coverage for SSC CGL and CHSL — quantitative aptitude, reasoning, English and general awareness — with weekly full-length mocks and analysis.",
    "outcomes": [
      "Cover the complete SSC quantitative and reasoning syllabus",
      "Build accuracy under sectional time pressure",
      "Analyze mock performance and fix weak areas"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1637589316488-6d4c41b335cd?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-ssc-prep-m1",
        "title": "Quantitative aptitude",
        "lessons": [
          {
            "id": "course-ssc-prep-m1-l1",
            "title": "Arithmetic",
            "duration": "18 min",
            "summary": "Covers Arithmetic in Quantitative aptitude (SSC CGL & CHSL Preparation).",
            "type": "video"
          },
          {
            "id": "course-ssc-prep-m1-l2",
            "title": "Algebra & geometry",
            "duration": "14 min",
            "summary": "Covers Algebra & geometry in Quantitative aptitude (SSC CGL & CHSL Preparation).",
            "type": "reading"
          },
          {
            "id": "course-ssc-prep-m1-l3",
            "title": "Data interpretation",
            "duration": "14 min",
            "summary": "Covers Data interpretation in Quantitative aptitude (SSC CGL & CHSL Preparation).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-ssc-prep-m2",
        "title": "Reasoning & English",
        "lessons": [
          {
            "id": "course-ssc-prep-m2-l1",
            "title": "Verbal reasoning",
            "duration": "18 min",
            "summary": "Covers Verbal reasoning in Reasoning & English (SSC CGL & CHSL Preparation).",
            "type": "video"
          },
          {
            "id": "course-ssc-prep-m2-l2",
            "title": "Non-verbal series",
            "duration": "14 min",
            "summary": "Covers Non-verbal series in Reasoning & English (SSC CGL & CHSL Preparation).",
            "type": "reading"
          },
          {
            "id": "course-ssc-prep-m2-l3",
            "title": "Grammar & vocabulary",
            "duration": "14 min",
            "summary": "Covers Grammar & vocabulary in Reasoning & English (SSC CGL & CHSL Preparation).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-ssc-prep-m3",
        "title": "General awareness",
        "lessons": [
          {
            "id": "course-ssc-prep-m3-l1",
            "title": "Polity & history",
            "duration": "18 min",
            "summary": "Covers Polity & history in General awareness (SSC CGL & CHSL Preparation).",
            "type": "video"
          },
          {
            "id": "course-ssc-prep-m3-l2",
            "title": "Current affairs",
            "duration": "14 min",
            "summary": "Covers Current affairs in General awareness (SSC CGL & CHSL Preparation).",
            "type": "reading"
          },
          {
            "id": "course-ssc-prep-m3-l3",
            "title": "Static GK",
            "duration": "25 min",
            "summary": "Covers Static GK in General awareness (SSC CGL & CHSL Preparation).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-banking-exams",
    "id": "course-banking-exams",
    "title": "Banking Exams (IBPS & SBI PO)",
    "category": "Banking",
    "provider": "Meridian Corporate Services",
    "city": "Online",
    "mode": "Online",
    "duration": "6 months · 15 hrs/week",
    "level": "Intermediate",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Prelims and mains preparation for IBPS PO, Clerk and SBI — reasoning, quantitative aptitude, English and banking awareness, plus interview practice for the final stage.",
    "outcomes": [
      "Clear prelims-level sectional cutoffs consistently",
      "Handle mains-level data interpretation and puzzles",
      "Prepare for the descriptive paper and interview"
    ],
    "thumbnailUrl": "https://images.unsplash.com/flagged/photo-1576485436509-a7d286952b65?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-banking-exams-m1",
        "title": "Quantitative",
        "lessons": [
          {
            "id": "course-banking-exams-m1-l1",
            "title": "Data interpretation",
            "duration": "18 min",
            "summary": "Covers Data interpretation in Quantitative (Banking Exams (IBPS & SBI PO)).",
            "type": "video"
          },
          {
            "id": "course-banking-exams-m1-l2",
            "title": "Arithmetic",
            "duration": "14 min",
            "summary": "Covers Arithmetic in Quantitative (Banking Exams (IBPS & SBI PO)).",
            "type": "reading"
          },
          {
            "id": "course-banking-exams-m1-l3",
            "title": "Speed techniques",
            "duration": "14 min",
            "summary": "Covers Speed techniques in Quantitative (Banking Exams (IBPS & SBI PO)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-banking-exams-m2",
        "title": "Reasoning",
        "lessons": [
          {
            "id": "course-banking-exams-m2-l1",
            "title": "Puzzles & seating",
            "duration": "18 min",
            "summary": "Covers Puzzles & seating in Reasoning (Banking Exams (IBPS & SBI PO)).",
            "type": "video"
          },
          {
            "id": "course-banking-exams-m2-l2",
            "title": "Syllogism",
            "duration": "14 min",
            "summary": "Covers Syllogism in Reasoning (Banking Exams (IBPS & SBI PO)).",
            "type": "reading"
          },
          {
            "id": "course-banking-exams-m2-l3",
            "title": "Input-output",
            "duration": "14 min",
            "summary": "Covers Input-output in Reasoning (Banking Exams (IBPS & SBI PO)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-banking-exams-m3",
        "title": "Banking & English",
        "lessons": [
          {
            "id": "course-banking-exams-m3-l1",
            "title": "Banking awareness",
            "duration": "18 min",
            "summary": "Covers Banking awareness in Banking & English (Banking Exams (IBPS & SBI PO)).",
            "type": "video"
          },
          {
            "id": "course-banking-exams-m3-l2",
            "title": "Reading comprehension",
            "duration": "14 min",
            "summary": "Covers Reading comprehension in Banking & English (Banking Exams (IBPS & SBI PO)).",
            "type": "reading"
          },
          {
            "id": "course-banking-exams-m3-l3",
            "title": "Descriptive writing",
            "duration": "25 min",
            "summary": "Covers Descriptive writing in Banking & English (Banking Exams (IBPS & SBI PO)).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-railway-exams",
    "id": "course-railway-exams",
    "title": "Railway Exams (RRB NTPC & Group D)",
    "category": "Railway",
    "provider": "Meridian Corporate Services",
    "city": "Online",
    "mode": "Online",
    "duration": "5 months · 12 hrs/week",
    "level": "Beginner",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Targeted preparation for RRB NTPC and Group D — mathematics, general intelligence, general science and awareness — with practice calibrated to the actual paper pattern.",
    "outcomes": [
      "Cover the RRB mathematics and reasoning syllabus",
      "Revise general science to the required depth",
      "Manage time across the full CBT paper"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1495995424756-6a5a3f9e7543?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-railway-exams-m1",
        "title": "Mathematics",
        "lessons": [
          {
            "id": "course-railway-exams-m1-l1",
            "title": "Number system",
            "duration": "18 min",
            "summary": "Covers Number system in Mathematics (Railway Exams (RRB NTPC & Group D)).",
            "type": "video"
          },
          {
            "id": "course-railway-exams-m1-l2",
            "title": "Percentage & ratio",
            "duration": "14 min",
            "summary": "Covers Percentage & ratio in Mathematics (Railway Exams (RRB NTPC & Group D)).",
            "type": "reading"
          },
          {
            "id": "course-railway-exams-m1-l3",
            "title": "Mensuration",
            "duration": "14 min",
            "summary": "Covers Mensuration in Mathematics (Railway Exams (RRB NTPC & Group D)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-railway-exams-m2",
        "title": "General intelligence",
        "lessons": [
          {
            "id": "course-railway-exams-m2-l1",
            "title": "Analogies",
            "duration": "18 min",
            "summary": "Covers Analogies in General intelligence (Railway Exams (RRB NTPC & Group D)).",
            "type": "video"
          },
          {
            "id": "course-railway-exams-m2-l2",
            "title": "Coding-decoding",
            "duration": "14 min",
            "summary": "Covers Coding-decoding in General intelligence (Railway Exams (RRB NTPC & Group D)).",
            "type": "reading"
          },
          {
            "id": "course-railway-exams-m2-l3",
            "title": "Series",
            "duration": "14 min",
            "summary": "Covers Series in General intelligence (Railway Exams (RRB NTPC & Group D)).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-railway-exams-m3",
        "title": "Science & awareness",
        "lessons": [
          {
            "id": "course-railway-exams-m3-l1",
            "title": "Physics & chemistry basics",
            "duration": "18 min",
            "summary": "Covers Physics & chemistry basics in Science & awareness (Railway Exams (RRB NTPC & Group D)).",
            "type": "video"
          },
          {
            "id": "course-railway-exams-m3-l2",
            "title": "Biology",
            "duration": "14 min",
            "summary": "Covers Biology in Science & awareness (Railway Exams (RRB NTPC & Group D)).",
            "type": "reading"
          },
          {
            "id": "course-railway-exams-m3-l3",
            "title": "Current affairs",
            "duration": "25 min",
            "summary": "Covers Current affairs in Science & awareness (Railway Exams (RRB NTPC & Group D)).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-police-exams",
    "id": "course-police-exams",
    "title": "Police & Defence Recruitment Prep",
    "category": "Police",
    "provider": "Meridian Corporate Services",
    "city": "Jaipur",
    "mode": "Hybrid",
    "duration": "5 months · 14 hrs/week",
    "level": "Intermediate",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "Written preparation for state police and constable recruitment, combined with a structured physical training plan for the PET and PST stages.",
    "outcomes": [
      "Cover the written syllabus for state police recruitment",
      "Train systematically for running, jumping and endurance standards",
      "Understand the document verification process"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1594233666755-d1cb282abd25?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-police-exams-m1",
        "title": "Written paper",
        "lessons": [
          {
            "id": "course-police-exams-m1-l1",
            "title": "General knowledge",
            "duration": "18 min",
            "summary": "Covers General knowledge in Written paper (Police & Defence Recruitment Prep).",
            "type": "video"
          },
          {
            "id": "course-police-exams-m1-l2",
            "title": "Reasoning",
            "duration": "14 min",
            "summary": "Covers Reasoning in Written paper (Police & Defence Recruitment Prep).",
            "type": "reading"
          },
          {
            "id": "course-police-exams-m1-l3",
            "title": "Numerical ability",
            "duration": "14 min",
            "summary": "Covers Numerical ability in Written paper (Police & Defence Recruitment Prep).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-police-exams-m2",
        "title": "Physical standards",
        "lessons": [
          {
            "id": "course-police-exams-m2-l1",
            "title": "Running program",
            "duration": "18 min",
            "summary": "Covers Running program in Physical standards (Police & Defence Recruitment Prep).",
            "type": "video"
          },
          {
            "id": "course-police-exams-m2-l2",
            "title": "Strength training",
            "duration": "14 min",
            "summary": "Covers Strength training in Physical standards (Police & Defence Recruitment Prep).",
            "type": "reading"
          },
          {
            "id": "course-police-exams-m2-l3",
            "title": "Injury prevention",
            "duration": "14 min",
            "summary": "Covers Injury prevention in Physical standards (Police & Defence Recruitment Prep).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-police-exams-m3",
        "title": "Process",
        "lessons": [
          {
            "id": "course-police-exams-m3-l1",
            "title": "Application steps",
            "duration": "18 min",
            "summary": "Covers Application steps in Process (Police & Defence Recruitment Prep).",
            "type": "video"
          },
          {
            "id": "course-police-exams-m3-l2",
            "title": "Document verification",
            "duration": "14 min",
            "summary": "Covers Document verification in Process (Police & Defence Recruitment Prep).",
            "type": "reading"
          },
          {
            "id": "course-police-exams-m3-l3",
            "title": "Medical standards",
            "duration": "25 min",
            "summary": "Covers Medical standards in Process (Police & Defence Recruitment Prep).",
            "type": "practice"
          }
        ]
      }
    ]
  },
  {
    "slug": "course-upsc-basics",
    "id": "course-upsc-basics",
    "title": "UPSC Civil Services — Foundation",
    "category": "UPSC Basics",
    "provider": "Meridian Corporate Services",
    "city": "Online",
    "mode": "Online",
    "duration": "8 months · 18 hrs/week",
    "level": "Advanced",
    "isFree": true,
    "priceLabel": "Free",
    "language": "English · हिन्दी UI",
    "description": "An honest starting point for the civil services attempt — how the exam is structured, what the prelims syllabus really demands, and how to build a newspaper and note-making habit that survives two years.",
    "outcomes": [
      "Understand the prelims, mains and interview structure",
      "Build a sustainable newspaper and note-making routine",
      "Cover NCERT-level polity, history, geography and economy"
    ],
    "thumbnailUrl": "https://images.unsplash.com/photo-1741183397580-3b16cbf6995c?auto=format&fit=crop&w=1200&q=70",
    "modules": [
      {
        "id": "course-upsc-basics-m1",
        "title": "Orientation",
        "lessons": [
          {
            "id": "course-upsc-basics-m1-l1",
            "title": "Exam structure",
            "duration": "18 min",
            "summary": "Covers Exam structure in Orientation (UPSC Civil Services — Foundation).",
            "type": "video"
          },
          {
            "id": "course-upsc-basics-m1-l2",
            "title": "Optional subject choice",
            "duration": "14 min",
            "summary": "Covers Optional subject choice in Orientation (UPSC Civil Services — Foundation).",
            "type": "reading"
          },
          {
            "id": "course-upsc-basics-m1-l3",
            "title": "Study planning",
            "duration": "14 min",
            "summary": "Covers Study planning in Orientation (UPSC Civil Services — Foundation).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-upsc-basics-m2",
        "title": "Core syllabus",
        "lessons": [
          {
            "id": "course-upsc-basics-m2-l1",
            "title": "Polity",
            "duration": "18 min",
            "summary": "Covers Polity in Core syllabus (UPSC Civil Services — Foundation).",
            "type": "video"
          },
          {
            "id": "course-upsc-basics-m2-l2",
            "title": "Modern history",
            "duration": "14 min",
            "summary": "Covers Modern history in Core syllabus (UPSC Civil Services — Foundation).",
            "type": "reading"
          },
          {
            "id": "course-upsc-basics-m2-l3",
            "title": "Geography & economy",
            "duration": "14 min",
            "summary": "Covers Geography & economy in Core syllabus (UPSC Civil Services — Foundation).",
            "type": "reading"
          }
        ]
      },
      {
        "id": "course-upsc-basics-m3",
        "title": "Method",
        "lessons": [
          {
            "id": "course-upsc-basics-m3-l1",
            "title": "Newspaper reading",
            "duration": "18 min",
            "summary": "Covers Newspaper reading in Method (UPSC Civil Services — Foundation).",
            "type": "video"
          },
          {
            "id": "course-upsc-basics-m3-l2",
            "title": "Note making",
            "duration": "14 min",
            "summary": "Covers Note making in Method (UPSC Civil Services — Foundation).",
            "type": "reading"
          },
          {
            "id": "course-upsc-basics-m3-l3",
            "title": "Answer writing basics",
            "duration": "25 min",
            "summary": "Covers Answer writing basics in Method (UPSC Civil Services — Foundation).",
            "type": "practice"
          }
        ]
      }
    ]
  },
];

export const COURSE_META: Record<string, CourseMeta> = {
  "course-prompt-engineering": {
    "group": "Technology",
    "state": "Telangana",
    "certification": "स्वYAM — Generative AI Practitioner",
    "placementAssistance": true,
    "trainerName": "Ananya Rao",
    "trainerBio": "Applied AI lead with six years building LLM features for Indian fintech and edtech products.",
    "projects": [
      "A domain-specific FAQ assistant",
      "A prompt evaluation harness",
      "A resume-review bot"
    ]
  },
  "course-python-programming": {
    "group": "Technology",
    "state": "Haryana",
    "certification": "स्वYAM — Python Programming (Beginner)",
    "placementAssistance": false,
    "trainerName": "स्वYAM Learning Team",
    "trainerBio": "Written and tested by the स्वYAM team. Every code example in the course was run, and the output you see is the output it printed.",
    "projects": [
      "A mobile recharge bill",
      "A class marks report",
      "A shop bill calculator with GST",
      "An expense tracker saved to CSV",
      "A kirana shop stock manager"
    ]
  },
  "course-full-stack": {
    "group": "Technology",
    "state": "Maharashtra",
    "certification": "NSQF Level 5 — Full Stack Developer",
    "placementAssistance": true,
    "trainerName": "Rahul Menon",
    "trainerBio": "Staff engineer who has shipped logistics and fintech products used by millions of users.",
    "projects": [
      "A job board with search and auth",
      "A REST API with role-based access",
      "A deployed portfolio site"
    ]
  },
  "course-uiux-figma": {
    "group": "Technology",
    "state": "Karnataka",
    "certification": "स्वYAM — Certified UI/UX Designer",
    "placementAssistance": true,
    "trainerName": "Sanya Kapoor",
    "trainerBio": "Product designer who has built design systems for D2C and SaaS teams across India.",
    "projects": [
      "A mobile app redesign",
      "A reusable design system",
      "A tested checkout flow"
    ]
  },
  "course-data-analytics": {
    "group": "Technology",
    "state": "Telangana",
    "certification": "NSQF Level 4 — Data Analytics Associate",
    "placementAssistance": true,
    "trainerName": "Vikram Desai",
    "trainerBio": "Analytics lead who has built reporting for retail and logistics operations teams.",
    "projects": [
      "A sales performance dashboard",
      "A SQL analysis of delivery delays",
      "A cleaned survey dataset"
    ]
  },
  "course-digital-marketing": {
    "group": "Technology",
    "state": "Karnataka",
    "certification": "स्वYAM — Digital Marketing Specialist",
    "placementAssistance": true,
    "trainerName": "Neha Bhatt",
    "trainerBio": "Performance marketer managing paid budgets for consumer brands across India.",
    "projects": [
      "An SEO audit of a live site",
      "A paid campaign with a real budget",
      "A monthly performance report"
    ]
  },
  "course-financial-literacy": {
    "group": "Business",
    "state": "Delhi",
    "certification": "स्वYAM — Financial Literacy Certificate",
    "placementAssistance": false,
    "trainerName": "Arjun Iyer",
    "trainerBio": "SEBI-registered investment adviser with a decade in equity research.",
    "projects": [
      "A personal budget and savings plan",
      "A company analysis note",
      "A model long-term portfolio"
    ]
  },
  "course-video-editing": {
    "group": "Creative Arts",
    "state": "Maharashtra",
    "certification": "स्वYAM — Video Editor (Professional)",
    "placementAssistance": true,
    "trainerName": "Kabir Sen",
    "trainerBio": "Editor on advertising and documentary work for streaming platforms.",
    "projects": [
      "A 60-second brand film",
      "An animated title sequence",
      "A short-form social edit pack"
    ]
  },
  "course-graphic-design": {
    "group": "Creative Arts",
    "state": "Karnataka",
    "certification": "NSQF Level 4 — Graphic Designer",
    "placementAssistance": true,
    "trainerName": "Meera Joshi",
    "trainerBio": "Brand designer working on packaging and identity for consumer companies.",
    "projects": [
      "A complete brand identity",
      "A packaging design",
      "A retouched product catalog"
    ]
  },
  "course-public-speaking": {
    "group": "Business",
    "state": "Delhi",
    "certification": "स्वYAM — Professional Communication Certificate",
    "placementAssistance": false,
    "trainerName": "Deepa Krishnan",
    "trainerBio": "Communication coach who trains graduate hires at IT and consulting firms.",
    "projects": [
      "A recorded five-minute talk",
      "A written client proposal",
      "A mock interview session"
    ]
  },
  "course-entrepreneurship": {
    "group": "Business",
    "state": "Karnataka",
    "certification": "स्वYAM — Startup Fundamentals Certificate",
    "placementAssistance": false,
    "trainerName": "Rohan Gupta",
    "trainerBio": "Founder of two bootstrapped businesses and a mentor at state startup incubators.",
    "projects": [
      "A validated problem statement",
      "A financial model",
      "A ten-slide pitch deck"
    ]
  },
  "course-robotics-iot": {
    "group": "Technology",
    "state": "Delhi",
    "certification": "NSQF Level 5 — IoT & Robotics Technician",
    "placementAssistance": true,
    "trainerName": "Suresh Patel",
    "trainerBio": "Embedded systems engineer with fifteen years in industrial automation.",
    "projects": [
      "A line-following robot",
      "A cloud-connected weather station",
      "A smart home automation node"
    ]
  },
  "course-3d-printing": {
    "group": "Technology",
    "state": "Delhi",
    "certification": "NSQF Level 4 — Additive Manufacturing Technician",
    "placementAssistance": true,
    "trainerName": "Kavita Rao",
    "trainerBio": "Product designer running a rapid prototyping workshop for hardware startups.",
    "projects": [
      "A functional enclosure",
      "A multi-part mechanical assembly",
      "A finished product prototype"
    ]
  },
  "course-solar-energy": {
    "group": "Skilled Trades",
    "state": "Rajasthan",
    "certification": "NSQF Level 4 — Solar PV Installer (Suryamitra)",
    "placementAssistance": true,
    "trainerName": "Manish Yadav",
    "trainerBio": "Commissioning engineer who has delivered over 400 rooftop installations across north India.",
    "projects": [
      "A full rooftop system design",
      "A live installation on a training rig",
      "A commissioning report"
    ]
  },
  "course-hospitality": {
    "group": "Hospitality",
    "state": "Karnataka",
    "certification": "NSQF Level 4 — Hospitality Operations Associate",
    "placementAssistance": true,
    "trainerName": "Rakesh Nambiar",
    "trainerBio": "Former front-office manager at a five-star property, now training hospitality entrants.",
    "projects": [
      "A front-office simulation",
      "A banquet service plan",
      "A supervised industry attachment"
    ]
  },
  "course-healthcare-firstaid": {
    "group": "Healthcare",
    "state": "Maharashtra",
    "certification": "NSQF Level 3 — First Aid & Patient Care Assistant",
    "placementAssistance": true,
    "trainerName": "Dr. Leena Fernandes",
    "trainerBio": "Emergency physician who runs first-responder training for schools and workplaces.",
    "projects": [
      "A supervised CPR assessment",
      "An emergency response drill",
      "A workplace first-aid audit"
    ]
  },
  "course-plumbing": {
    "group": "Skilled Trades",
    "state": "Delhi",
    "certification": "NSQF Level 4 — Plumber (General)",
    "placementAssistance": true,
    "trainerName": "Ramesh Chauhan",
    "trainerBio": "Master plumber with twenty years on residential and hotel projects across Delhi NCR.",
    "projects": [
      "A full bathroom supply-and-drain layout",
      "A supervised live repair callout"
    ]
  },
  "course-carpentry": {
    "group": "Skilled Trades",
    "state": "Delhi",
    "certification": "NSQF Level 4 — Carpenter (Wooden Furniture)",
    "placementAssistance": true,
    "trainerName": "Anil Kumbhar",
    "trainerBio": "Furniture maker running a modular workshop supplying builders in Pune.",
    "projects": [
      "A jointed side table",
      "A modular wardrobe shutter set"
    ]
  },
  "course-electrical-technician": {
    "group": "Skilled Trades",
    "state": "Maharashtra",
    "certification": "NSQF Level 4 — Electrician (Domestic)",
    "placementAssistance": true,
    "trainerName": "Sandeep Rathore",
    "trainerBio": "Licensed electrical supervisor who has commissioned commercial installations for fifteen years.",
    "projects": [
      "A wired demonstration panel",
      "A supervised domestic rewiring job"
    ]
  },
  "course-welding": {
    "group": "Skilled Trades",
    "state": "Delhi",
    "certification": "NSQF Level 4 — Welder (Gas & Arc)",
    "placementAssistance": true,
    "trainerName": "Gurpreet Singh",
    "trainerBio": "Certified welding inspector who trains fabricators for structural and pressure work.",
    "projects": [
      "A welded steel frame to drawing",
      "A stainless joint passing visual inspection"
    ]
  },
  "course-house-painting": {
    "group": "Skilled Trades",
    "state": "Delhi",
    "certification": "NSQF Level 3 — Painter (Building & Decorative)",
    "placementAssistance": true,
    "trainerName": "Vijay Salunke",
    "trainerBio": "Painting contractor handling residential and showroom finishing projects.",
    "projects": [
      "A fully finished sample room",
      "A written quotation for a two-bedroom flat"
    ]
  },
  "course-sales": {
    "group": "Business",
    "state": "Maharashtra",
    "certification": "स्वYAM — Sales Professional Certificate",
    "placementAssistance": true,
    "trainerName": "Farhan Qureshi",
    "trainerBio": "Sales head who has built field teams across insurance and B2B SaaS.",
    "projects": [
      "A recorded discovery call",
      "A worked pipeline review"
    ]
  },
  "course-retail-management": {
    "group": "Business",
    "state": "Gujarat",
    "certification": "NSQF Level 4 — Retail Team Leader",
    "placementAssistance": true,
    "trainerName": "Sunita Deshmukh",
    "trainerBio": "Regional retail manager overseeing fourteen supermarket branches.",
    "projects": [
      "A store layout and planogram",
      "A month-end stock reconciliation"
    ]
  },
  "course-customer-service": {
    "group": "Business",
    "state": "Telangana",
    "certification": "NSQF Level 3 — Customer Care Executive",
    "placementAssistance": true,
    "trainerName": "Ritu Malhotra",
    "trainerBio": "Quality lead who has trained support floors for telecom and banking processes.",
    "projects": [
      "A scored mock call set",
      "A written escalation case note"
    ]
  },
  "course-photography": {
    "group": "Creative Arts",
    "state": "Tamil Nadu",
    "certification": "स्वYAM — Photography Practitioner",
    "placementAssistance": true,
    "trainerName": "Karthik Subramanian",
    "trainerBio": "Wedding and editorial photographer shooting across Tamil Nadu for a decade.",
    "projects": [
      "A ten-image portrait series",
      "A full edited event gallery"
    ]
  },
  "course-motion-graphics": {
    "group": "Creative Arts",
    "state": "Maharashtra",
    "certification": "स्वYAM — Motion Graphics Designer",
    "placementAssistance": true,
    "trainerName": "Aditya Bose",
    "trainerBio": "Motion designer producing title sequences and brand identity animation.",
    "projects": [
      "A five-second logo sting",
      "A thirty-second explainer sequence"
    ]
  },
  "course-content-creation": {
    "group": "Creative Arts",
    "state": "Karnataka",
    "certification": "स्वYAM — Content Creator Certificate",
    "placementAssistance": false,
    "trainerName": "Ishita Roy",
    "trainerBio": "Content strategist who has grown branded creator channels past a million followers.",
    "projects": [
      "A batch of five short-form videos",
      "A one-month content calendar"
    ]
  },
  "course-caregiver": {
    "group": "Healthcare",
    "state": "Maharashtra",
    "certification": "NSQF Level 3 — Home Health Aide",
    "placementAssistance": true,
    "trainerName": "Sister Mary Thomas",
    "trainerBio": "Senior nurse who has trained home-care attendants for over a decade.",
    "projects": [
      "A supervised home-care placement",
      "A daily care log for one patient"
    ]
  },
  "course-nursing-assistant": {
    "group": "Healthcare",
    "state": "Maharashtra",
    "certification": "NSQF Level 4 — General Duty Assistant",
    "placementAssistance": true,
    "trainerName": "Dr. Leena Fernandes",
    "trainerBio": "Emergency physician supervising general duty assistant training programs.",
    "projects": [
      "A supervised hospital attachment",
      "A completed patient observation chart"
    ]
  },
  "course-medical-reception": {
    "group": "Healthcare",
    "state": "Maharashtra",
    "certification": "NSQF Level 3 — Medical Front Office Assistant",
    "placementAssistance": true,
    "trainerName": "Pooja Menon",
    "trainerBio": "Clinic operations manager running front-office teams across three centers.",
    "projects": [
      "A simulated clinic front-desk shift",
      "A records audit exercise"
    ]
  },
  "course-healthcare-support": {
    "group": "Healthcare",
    "state": "Maharashtra",
    "certification": "NSQF Level 3 — Hospital Support Assistant",
    "placementAssistance": true,
    "trainerName": "Naveen Pillai",
    "trainerBio": "Hospital operations supervisor managing support staff across two facilities.",
    "projects": [
      "A supervised support-services rotation",
      "A hygiene compliance checklist"
    ]
  },
  "course-food-service": {
    "group": "Hospitality",
    "state": "Karnataka",
    "certification": "NSQF Level 3 — F&B Service Steward",
    "placementAssistance": true,
    "trainerName": "Joseph D'Souza",
    "trainerBio": "Restaurant manager who has opened four outlets and trained their service teams.",
    "projects": [
      "A full simulated dinner service",
      "A banquet setup plan"
    ]
  },
  "course-front-office": {
    "group": "Hospitality",
    "state": "Karnataka",
    "certification": "NSQF Level 4 — Front Office Associate",
    "placementAssistance": true,
    "trainerName": "Rakesh Nambiar",
    "trainerBio": "Former front-office manager at a five-star property, now training hospitality entrants.",
    "projects": [
      "A simulated front-desk shift",
      "A completed night audit report"
    ]
  },
  "course-housekeeping": {
    "group": "Hospitality",
    "state": "Karnataka",
    "certification": "NSQF Level 3 — Housekeeping Attendant",
    "placementAssistance": true,
    "trainerName": "Lalita Prasad",
    "trainerBio": "Executive housekeeper managing room operations for a 180-key property.",
    "projects": [
      "A timed room-servicing assessment",
      "A floor inspection checklist"
    ]
  },
  "course-tourism": {
    "group": "Hospitality",
    "state": "West Bengal",
    "certification": "NSQF Level 4 — Travel Consultant",
    "placementAssistance": true,
    "trainerName": "Debashish Sen",
    "trainerBio": "Tour operator running domestic and inbound circuits for twelve years.",
    "projects": [
      "A costed seven-day itinerary",
      "A group tour operations plan"
    ]
  },
  "course-ssc-prep": {
    "group": "Competitive Exams",
    "state": "Delhi",
    "certification": "स्वYAM — SSC Foundation Certificate",
    "placementAssistance": false,
    "trainerName": "Alok Mishra",
    "trainerBio": "SSC faculty who has coached selected candidates for over eight years.",
    "projects": [
      "Twenty full-length mock tests",
      "A personal weak-area revision plan"
    ]
  },
  "course-banking-exams": {
    "group": "Competitive Exams",
    "state": "Delhi",
    "certification": "स्वYAM — Banking Exam Foundation",
    "placementAssistance": false,
    "trainerName": "Shalini Iyer",
    "trainerBio": "Former bank probationary officer now coaching banking aspirants full time.",
    "projects": [
      "Sectional and full mock series",
      "A mock interview with feedback"
    ]
  },
  "course-railway-exams": {
    "group": "Competitive Exams",
    "state": "Uttar Pradesh",
    "certification": "स्वYAM — Railway Exam Foundation",
    "placementAssistance": false,
    "trainerName": "Mahesh Tiwari",
    "trainerBio": "Railway exam faculty with a decade of NTPC and Group D coaching.",
    "projects": [
      "Fifteen full CBT mock tests",
      "A subject-wise revision tracker"
    ]
  },
  "course-police-exams": {
    "group": "Competitive Exams",
    "state": "Rajasthan",
    "certification": "स्वYAM — Police Recruitment Preparation",
    "placementAssistance": false,
    "trainerName": "Inspector (Retd.) Balbir Singh",
    "trainerBio": "Retired police inspector who runs recruitment preparation camps.",
    "projects": [
      "A twelve-week physical training log",
      "A full written mock series"
    ]
  },
  "course-upsc-basics": {
    "group": "Competitive Exams",
    "state": "Delhi",
    "certification": "स्वYAM — Civil Services Foundation",
    "placementAssistance": false,
    "trainerName": "Dr. Anand Vaidya",
    "trainerBio": "Civil services mentor who has guided candidates through prelims and mains for fifteen years.",
    "projects": [
      "A complete two-year study plan",
      "A graded answer-writing set"
    ]
  }
};

export function getCourseBySlug(slug: string): Course | undefined {
  return COURSES.find((c) => c.slug === slug || c.id === slug);
}

export function getCourseMeta(slug: string): CourseMeta | undefined {
  return COURSE_META[slug];
}
