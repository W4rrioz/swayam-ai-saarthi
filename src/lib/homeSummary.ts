// Auto-derived summary module for HomePage so "/" never pulls full src/data/* datasets.
import type { ClassLevel, DailyQuestion } from '../types/app';

export interface HomeSubjectSummary {
  id: string;
  name: string;
  chapterCount: number;
}

export interface HomeFeaturedVideoChapter {
  chapter: {
    id: string;
    level: ClassLevel;
    subject: string;
    title: string;
    youtubeId?: string;
    youtubeTitle?: string;
  };
  channel: string;
}

export interface HomeFeaturedCourse {
  slug: string;
  title: string;
  provider: string;
  category: string;
  duration: string;
  priceLabel: string;
  thumbnailUrl: string;
  group: string;
}

export interface HomeCourseSummary {
  slug: string;
  title: string;
  lessonIds: string[];
}

export const HOME_CLASS_LEVELS: ClassLevel[] = [
  8,
  9,
  10,
  11,
  12
];

export const HOME_SUBJECTS_BY_LEVEL: Record<ClassLevel, HomeSubjectSummary[]> = {
  "8": [
    {
      "id": "science",
      "name": "Science",
      "chapterCount": 13
    },
    {
      "id": "mathematics",
      "name": "Mathematics",
      "chapterCount": 13
    },
    {
      "id": "social-science",
      "name": "Social Science",
      "chapterCount": 21
    }
  ],
  "9": [
    {
      "id": "science",
      "name": "Science",
      "chapterCount": 12
    },
    {
      "id": "mathematics",
      "name": "Mathematics",
      "chapterCount": 12
    },
    {
      "id": "social-science",
      "name": "Social Science",
      "chapterCount": 20
    }
  ],
  "10": [
    {
      "id": "science",
      "name": "Science",
      "chapterCount": 13
    },
    {
      "id": "mathematics",
      "name": "Mathematics",
      "chapterCount": 14
    },
    {
      "id": "social-science",
      "name": "Social Science",
      "chapterCount": 20
    }
  ],
  "11": [
    {
      "id": "physics",
      "name": "Physics",
      "chapterCount": 14
    },
    {
      "id": "chemistry",
      "name": "Chemistry",
      "chapterCount": 9
    },
    {
      "id": "mathematics",
      "name": "Mathematics",
      "chapterCount": 14
    },
    {
      "id": "biology",
      "name": "Biology",
      "chapterCount": 19
    }
  ],
  "12": [
    {
      "id": "physics",
      "name": "Physics",
      "chapterCount": 14
    },
    {
      "id": "chemistry",
      "name": "Chemistry",
      "chapterCount": 10
    },
    {
      "id": "mathematics",
      "name": "Mathematics",
      "chapterCount": 13
    },
    {
      "id": "biology",
      "name": "Biology",
      "chapterCount": 13
    }
  ]
};

export const HOME_DAILY_QUESTIONS_BY_LEVEL: Partial<Record<ClassLevel, DailyQuestion>> = {
  "8": {
    "id": "dq-8-07",
    "level": 8,
    "subject": "Mathematics",
    "chapterTitle": "Cubes and Cube Roots",
    "question": "The cube root of 64 is:",
    "options": [
      "4",
      "6",
      "8",
      "16"
    ],
    "correctIndex": 0,
    "explanation": "4 × 4 × 4 = 64."
  },
  "9": {
    "id": "dq-9-07",
    "level": 9,
    "subject": "Mathematics",
    "chapterTitle": "Heron's Formula",
    "question": "Area of a circle with radius r is:",
    "options": [
      "2πr",
      "πr²",
      "πd",
      "4πr²"
    ],
    "correctIndex": 1,
    "explanation": "2πr is the circumference; πr² is the area."
  },
  "10": {
    "id": "dq-10-07",
    "level": 10,
    "subject": "Mathematics",
    "chapterTitle": "Real Numbers",
    "question": "The HCF of 12 and 18 is:",
    "options": [
      "2",
      "3",
      "6",
      "36"
    ],
    "correctIndex": 2,
    "explanation": "6 is the largest number dividing both."
  },
  "11": {
    "id": "dq-11-07",
    "level": 11,
    "subject": "Physics",
    "chapterTitle": "Motion in a Plane",
    "question": "Which is a vector?",
    "options": [
      "Mass",
      "Speed",
      "Velocity",
      "Energy"
    ],
    "correctIndex": 2,
    "explanation": "Velocity has direction as well as size."
  },
  "12": {
    "id": "dq-12-07",
    "level": 12,
    "subject": "Chemistry",
    "chapterTitle": "Chemical Kinetics",
    "question": "A catalyst speeds a reaction by lowering:",
    "options": [
      "Temperature",
      "Activation energy",
      "Mass",
      "Pressure"
    ],
    "correctIndex": 1,
    "explanation": "It offers an easier path."
  }
};

export const HOME_FEATURED_VIDEO_CHAPTERS: HomeFeaturedVideoChapter[] = [
  {
    "chapter": {
      "id": "c8-sci-01",
      "level": 8,
      "subject": "Science",
      "title": "Crop Production and Management",
      "youtubeId": "rsc6e_JEDY0",
      "youtubeTitle": "Crop Production and Management Full Chapter Class 8 Science | NCERT Science Class 8 Chapter 1"
    },
    "channel": "Magnet Brains"
  },
  {
    "chapter": {
      "id": "c9-sci-01",
      "level": 9,
      "subject": "Science",
      "title": "Matter in Our Surroundings",
      "youtubeId": "bmzDsWMSCTk",
      "youtubeTitle": "Matter in Our Surroundings Complete Chapter🔥| CLASS 9th Science| NCERT covered| Prashant Kirad"
    },
    "channel": "Exphub 9th &10th"
  },
  {
    "chapter": {
      "id": "c10-sci-01",
      "level": 10,
      "subject": "Science",
      "title": "Chemical Reactions and Equations",
      "youtubeId": "gQ-X9wV8TXQ",
      "youtubeTitle": "Chemical Reactions and Equations🔥| CLASS 10 Science | Complete Chapter | Prashant Kirad"
    },
    "channel": "Exphub 9th &10th"
  },
  {
    "chapter": {
      "id": "c12-phy-01",
      "level": 12,
      "subject": "Physics",
      "title": "Electric Charges and Fields",
      "youtubeId": "iXHC9Qjl924",
      "youtubeTitle": "ELECTRIC CHARGES AND FIELDS in One Shot - All Concepts & PYQs || NEET Physics Crash Course"
    },
    "channel": "Competition Wallah"
  }
];

export const HOME_FEATURED_COURSES: HomeFeaturedCourse[] = [
  {
    "slug": "course-prompt-engineering",
    "title": "Prompt Engineering for Generative AI",
    "provider": "Tech Mahindra SMART Academy",
    "category": "IT & Software",
    "duration": "6 weeks · 8 hrs/week",
    "priceLabel": "Free",
    "thumbnailUrl": "https://images.unsplash.com/photo-1737641624486-7846df8528dc?auto=format&fit=crop&w=1200&q=70",
    "group": "Technology"
  },
  {
    "slug": "course-python-programming",
    "title": "Python Programming for Beginners",
    "provider": "स्वYAM",
    "category": "IT & Software",
    "duration": "About 16 hours · self-paced",
    "priceLabel": "Free",
    "thumbnailUrl": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=70",
    "group": "Technology"
  },
  {
    "slug": "course-data-analytics",
    "title": "Data Analytics (Excel, SQL & Power BI)",
    "provider": "Tech Mahindra SMART Academy",
    "category": "Data & Operations",
    "duration": "4 months · 10 hrs/week",
    "priceLabel": "Free",
    "thumbnailUrl": "https://images.unsplash.com/photo-1762558978967-709b17a00415?auto=format&fit=crop&w=1200&q=70",
    "group": "Technology"
  },
  {
    "slug": "course-public-speaking",
    "title": "Public Speaking & Professional Communication",
    "provider": "Meridian Corporate Services",
    "category": "Education & Training",
    "duration": "6 weeks · 5 hrs/week",
    "priceLabel": "Free",
    "thumbnailUrl": "https://images.unsplash.com/photo-1715610258704-e8f9f5710fe0?auto=format&fit=crop&w=1200&q=70",
    "group": "Business"
  }
];

export const HOME_COURSE_SUMMARIES: HomeCourseSummary[] = [
  {
    "slug": "course-prompt-engineering",
    "title": "Prompt Engineering for Generative AI",
    "lessonIds": [
      "course-prompt-engineering-m1-l1",
      "course-prompt-engineering-m1-l2",
      "course-prompt-engineering-m1-l3",
      "course-prompt-engineering-m2-l1",
      "course-prompt-engineering-m2-l2",
      "course-prompt-engineering-m2-l3",
      "course-prompt-engineering-m3-l1",
      "course-prompt-engineering-m3-l2",
      "course-prompt-engineering-m3-l3",
      "course-prompt-engineering-m4-l1",
      "course-prompt-engineering-m4-l2",
      "course-prompt-engineering-m4-l3"
    ]
  },
  {
    "slug": "course-python-programming",
    "title": "Python Programming for Beginners",
    "lessonIds": [
      "course-python-programming-m1-l1",
      "course-python-programming-m1-l2",
      "course-python-programming-m1-l3",
      "course-python-programming-m2-l1",
      "course-python-programming-m2-l2",
      "course-python-programming-m2-l3",
      "course-python-programming-m3-l1",
      "course-python-programming-m3-l2",
      "course-python-programming-m3-l3",
      "course-python-programming-m4-l1",
      "course-python-programming-m4-l2",
      "course-python-programming-m4-l3",
      "course-python-programming-m5-l1",
      "course-python-programming-m5-l2",
      "course-python-programming-m5-l3",
      "course-python-programming-m6-l1",
      "course-python-programming-m6-l2",
      "course-python-programming-m6-l3"
    ]
  },
  {
    "slug": "course-full-stack",
    "title": "Full Stack Web Development",
    "lessonIds": [
      "course-full-stack-m1-l1",
      "course-full-stack-m1-l2",
      "course-full-stack-m1-l3",
      "course-full-stack-m2-l1",
      "course-full-stack-m2-l2",
      "course-full-stack-m2-l3",
      "course-full-stack-m3-l1",
      "course-full-stack-m3-l2",
      "course-full-stack-m3-l3",
      "course-full-stack-m4-l1",
      "course-full-stack-m4-l2",
      "course-full-stack-m4-l3"
    ]
  },
  {
    "slug": "course-uiux-figma",
    "title": "UI/UX Design with Figma",
    "lessonIds": [
      "course-uiux-figma-m1-l1",
      "course-uiux-figma-m1-l2",
      "course-uiux-figma-m1-l3",
      "course-uiux-figma-m2-l1",
      "course-uiux-figma-m2-l2",
      "course-uiux-figma-m2-l3",
      "course-uiux-figma-m3-l1",
      "course-uiux-figma-m3-l2",
      "course-uiux-figma-m3-l3",
      "course-uiux-figma-m4-l1",
      "course-uiux-figma-m4-l2",
      "course-uiux-figma-m4-l3"
    ]
  },
  {
    "slug": "course-data-analytics",
    "title": "Data Analytics (Excel, SQL & Power BI)",
    "lessonIds": [
      "course-data-analytics-m1-l1",
      "course-data-analytics-m1-l2",
      "course-data-analytics-m1-l3",
      "course-data-analytics-m2-l1",
      "course-data-analytics-m2-l2",
      "course-data-analytics-m2-l3",
      "course-data-analytics-m3-l1",
      "course-data-analytics-m3-l2",
      "course-data-analytics-m3-l3",
      "course-data-analytics-m4-l1",
      "course-data-analytics-m4-l2",
      "course-data-analytics-m4-l3"
    ]
  },
  {
    "slug": "course-digital-marketing",
    "title": "Digital Marketing & SEO",
    "lessonIds": [
      "course-digital-marketing-m1-l1",
      "course-digital-marketing-m1-l2",
      "course-digital-marketing-m1-l3",
      "course-digital-marketing-m2-l1",
      "course-digital-marketing-m2-l2",
      "course-digital-marketing-m2-l3",
      "course-digital-marketing-m3-l1",
      "course-digital-marketing-m3-l2",
      "course-digital-marketing-m3-l3",
      "course-digital-marketing-m4-l1",
      "course-digital-marketing-m4-l2",
      "course-digital-marketing-m4-l3"
    ]
  },
  {
    "slug": "course-financial-literacy",
    "title": "Financial Literacy & Stock Market Investing",
    "lessonIds": [
      "course-financial-literacy-m1-l1",
      "course-financial-literacy-m1-l2",
      "course-financial-literacy-m1-l3",
      "course-financial-literacy-m2-l1",
      "course-financial-literacy-m2-l2",
      "course-financial-literacy-m2-l3",
      "course-financial-literacy-m3-l1",
      "course-financial-literacy-m3-l2",
      "course-financial-literacy-m3-l3",
      "course-financial-literacy-m4-l1",
      "course-financial-literacy-m4-l2",
      "course-financial-literacy-m4-l3"
    ]
  },
  {
    "slug": "course-video-editing",
    "title": "Video Editing & Motion Graphics",
    "lessonIds": [
      "course-video-editing-m1-l1",
      "course-video-editing-m1-l2",
      "course-video-editing-m1-l3",
      "course-video-editing-m2-l1",
      "course-video-editing-m2-l2",
      "course-video-editing-m2-l3",
      "course-video-editing-m3-l1",
      "course-video-editing-m3-l2",
      "course-video-editing-m3-l3",
      "course-video-editing-m4-l1",
      "course-video-editing-m4-l2",
      "course-video-editing-m4-l3"
    ]
  },
  {
    "slug": "course-graphic-design",
    "title": "Graphic Design (Adobe Photoshop & Illustrator)",
    "lessonIds": [
      "course-graphic-design-m1-l1",
      "course-graphic-design-m1-l2",
      "course-graphic-design-m1-l3",
      "course-graphic-design-m2-l1",
      "course-graphic-design-m2-l2",
      "course-graphic-design-m2-l3",
      "course-graphic-design-m3-l1",
      "course-graphic-design-m3-l2",
      "course-graphic-design-m3-l3",
      "course-graphic-design-m4-l1",
      "course-graphic-design-m4-l2",
      "course-graphic-design-m4-l3"
    ]
  },
  {
    "slug": "course-public-speaking",
    "title": "Public Speaking & Professional Communication",
    "lessonIds": [
      "course-public-speaking-m1-l1",
      "course-public-speaking-m1-l2",
      "course-public-speaking-m1-l3",
      "course-public-speaking-m2-l1",
      "course-public-speaking-m2-l2",
      "course-public-speaking-m2-l3",
      "course-public-speaking-m3-l1",
      "course-public-speaking-m3-l2",
      "course-public-speaking-m3-l3",
      "course-public-speaking-m4-l1",
      "course-public-speaking-m4-l2",
      "course-public-speaking-m4-l3"
    ]
  },
  {
    "slug": "course-entrepreneurship",
    "title": "Entrepreneurship & Startup Fundamentals",
    "lessonIds": [
      "course-entrepreneurship-m1-l1",
      "course-entrepreneurship-m1-l2",
      "course-entrepreneurship-m1-l3",
      "course-entrepreneurship-m2-l1",
      "course-entrepreneurship-m2-l2",
      "course-entrepreneurship-m2-l3",
      "course-entrepreneurship-m3-l1",
      "course-entrepreneurship-m3-l2",
      "course-entrepreneurship-m3-l3",
      "course-entrepreneurship-m4-l1",
      "course-entrepreneurship-m4-l2",
      "course-entrepreneurship-m4-l3"
    ]
  },
  {
    "slug": "course-robotics-iot",
    "title": "Robotics & IoT using Arduino/ESP32",
    "lessonIds": [
      "course-robotics-iot-m1-l1",
      "course-robotics-iot-m1-l2",
      "course-robotics-iot-m1-l3",
      "course-robotics-iot-m2-l1",
      "course-robotics-iot-m2-l2",
      "course-robotics-iot-m2-l3",
      "course-robotics-iot-m3-l1",
      "course-robotics-iot-m3-l2",
      "course-robotics-iot-m3-l3",
      "course-robotics-iot-m4-l1",
      "course-robotics-iot-m4-l2",
      "course-robotics-iot-m4-l3"
    ]
  },
  {
    "slug": "course-3d-printing",
    "title": "3D Printing & Product Design",
    "lessonIds": [
      "course-3d-printing-m1-l1",
      "course-3d-printing-m1-l2",
      "course-3d-printing-m1-l3",
      "course-3d-printing-m2-l1",
      "course-3d-printing-m2-l2",
      "course-3d-printing-m2-l3",
      "course-3d-printing-m3-l1",
      "course-3d-printing-m3-l2",
      "course-3d-printing-m3-l3",
      "course-3d-printing-m4-l1",
      "course-3d-printing-m4-l2",
      "course-3d-printing-m4-l3"
    ]
  },
  {
    "slug": "course-solar-energy",
    "title": "Renewable Energy & Solar Technology",
    "lessonIds": [
      "course-solar-energy-m1-l1",
      "course-solar-energy-m1-l2",
      "course-solar-energy-m1-l3",
      "course-solar-energy-m2-l1",
      "course-solar-energy-m2-l2",
      "course-solar-energy-m2-l3",
      "course-solar-energy-m3-l1",
      "course-solar-energy-m3-l2",
      "course-solar-energy-m3-l3",
      "course-solar-energy-m4-l1",
      "course-solar-energy-m4-l2",
      "course-solar-energy-m4-l3"
    ]
  },
  {
    "slug": "course-hospitality",
    "title": "Hotel & Hospitality Management",
    "lessonIds": [
      "course-hospitality-m1-l1",
      "course-hospitality-m1-l2",
      "course-hospitality-m1-l3",
      "course-hospitality-m2-l1",
      "course-hospitality-m2-l2",
      "course-hospitality-m2-l3",
      "course-hospitality-m3-l1",
      "course-hospitality-m3-l2",
      "course-hospitality-m3-l3",
      "course-hospitality-m4-l1",
      "course-hospitality-m4-l2",
      "course-hospitality-m4-l3"
    ]
  },
  {
    "slug": "course-healthcare-firstaid",
    "title": "Healthcare & First Aid Certification",
    "lessonIds": [
      "course-healthcare-firstaid-m1-l1",
      "course-healthcare-firstaid-m1-l2",
      "course-healthcare-firstaid-m1-l3",
      "course-healthcare-firstaid-m2-l1",
      "course-healthcare-firstaid-m2-l2",
      "course-healthcare-firstaid-m2-l3",
      "course-healthcare-firstaid-m3-l1",
      "course-healthcare-firstaid-m3-l2",
      "course-healthcare-firstaid-m3-l3",
      "course-healthcare-firstaid-m4-l1",
      "course-healthcare-firstaid-m4-l2",
      "course-healthcare-firstaid-m4-l3"
    ]
  },
  {
    "slug": "course-plumbing",
    "title": "Plumbing Technician",
    "lessonIds": [
      "course-plumbing-m1-l1",
      "course-plumbing-m1-l2",
      "course-plumbing-m1-l3",
      "course-plumbing-m2-l1",
      "course-plumbing-m2-l2",
      "course-plumbing-m2-l3",
      "course-plumbing-m3-l1",
      "course-plumbing-m3-l2",
      "course-plumbing-m3-l3"
    ]
  },
  {
    "slug": "course-carpentry",
    "title": "Carpentry & Furniture Making",
    "lessonIds": [
      "course-carpentry-m1-l1",
      "course-carpentry-m1-l2",
      "course-carpentry-m1-l3",
      "course-carpentry-m2-l1",
      "course-carpentry-m2-l2",
      "course-carpentry-m2-l3",
      "course-carpentry-m3-l1",
      "course-carpentry-m3-l2",
      "course-carpentry-m3-l3"
    ]
  },
  {
    "slug": "course-electrical-technician",
    "title": "Electrical Technician",
    "lessonIds": [
      "course-electrical-technician-m1-l1",
      "course-electrical-technician-m1-l2",
      "course-electrical-technician-m1-l3",
      "course-electrical-technician-m2-l1",
      "course-electrical-technician-m2-l2",
      "course-electrical-technician-m2-l3",
      "course-electrical-technician-m3-l1",
      "course-electrical-technician-m3-l2",
      "course-electrical-technician-m3-l3"
    ]
  },
  {
    "slug": "course-welding",
    "title": "Welding & Fabrication",
    "lessonIds": [
      "course-welding-m1-l1",
      "course-welding-m1-l2",
      "course-welding-m1-l3",
      "course-welding-m2-l1",
      "course-welding-m2-l2",
      "course-welding-m2-l3",
      "course-welding-m3-l1",
      "course-welding-m3-l2",
      "course-welding-m3-l3"
    ]
  },
  {
    "slug": "course-house-painting",
    "title": "House Painting & Surface Finishing",
    "lessonIds": [
      "course-house-painting-m1-l1",
      "course-house-painting-m1-l2",
      "course-house-painting-m1-l3",
      "course-house-painting-m2-l1",
      "course-house-painting-m2-l2",
      "course-house-painting-m2-l3",
      "course-house-painting-m3-l1",
      "course-house-painting-m3-l2",
      "course-house-painting-m3-l3"
    ]
  },
  {
    "slug": "course-sales",
    "title": "Sales & Business Development",
    "lessonIds": [
      "course-sales-m1-l1",
      "course-sales-m1-l2",
      "course-sales-m1-l3",
      "course-sales-m2-l1",
      "course-sales-m2-l2",
      "course-sales-m2-l3",
      "course-sales-m3-l1",
      "course-sales-m3-l2",
      "course-sales-m3-l3"
    ]
  },
  {
    "slug": "course-retail-management",
    "title": "Retail Store Management",
    "lessonIds": [
      "course-retail-management-m1-l1",
      "course-retail-management-m1-l2",
      "course-retail-management-m1-l3",
      "course-retail-management-m2-l1",
      "course-retail-management-m2-l2",
      "course-retail-management-m2-l3",
      "course-retail-management-m3-l1",
      "course-retail-management-m3-l2",
      "course-retail-management-m3-l3"
    ]
  },
  {
    "slug": "course-customer-service",
    "title": "Customer Service Excellence",
    "lessonIds": [
      "course-customer-service-m1-l1",
      "course-customer-service-m1-l2",
      "course-customer-service-m1-l3",
      "course-customer-service-m2-l1",
      "course-customer-service-m2-l2",
      "course-customer-service-m2-l3",
      "course-customer-service-m3-l1",
      "course-customer-service-m3-l2",
      "course-customer-service-m3-l3"
    ]
  },
  {
    "slug": "course-photography",
    "title": "Photography & Photo Editing",
    "lessonIds": [
      "course-photography-m1-l1",
      "course-photography-m1-l2",
      "course-photography-m1-l3",
      "course-photography-m2-l1",
      "course-photography-m2-l2",
      "course-photography-m2-l3",
      "course-photography-m3-l1",
      "course-photography-m3-l2",
      "course-photography-m3-l3"
    ]
  },
  {
    "slug": "course-motion-graphics",
    "title": "Motion Graphics with After Effects",
    "lessonIds": [
      "course-motion-graphics-m1-l1",
      "course-motion-graphics-m1-l2",
      "course-motion-graphics-m1-l3",
      "course-motion-graphics-m2-l1",
      "course-motion-graphics-m2-l2",
      "course-motion-graphics-m2-l3",
      "course-motion-graphics-m3-l1",
      "course-motion-graphics-m3-l2",
      "course-motion-graphics-m3-l3"
    ]
  },
  {
    "slug": "course-content-creation",
    "title": "Content Creation for Social Media",
    "lessonIds": [
      "course-content-creation-m1-l1",
      "course-content-creation-m1-l2",
      "course-content-creation-m1-l3",
      "course-content-creation-m2-l1",
      "course-content-creation-m2-l2",
      "course-content-creation-m2-l3",
      "course-content-creation-m3-l1",
      "course-content-creation-m3-l2",
      "course-content-creation-m3-l3"
    ]
  },
  {
    "slug": "course-caregiver",
    "title": "Caregiver & Home Attendant Training",
    "lessonIds": [
      "course-caregiver-m1-l1",
      "course-caregiver-m1-l2",
      "course-caregiver-m1-l3",
      "course-caregiver-m2-l1",
      "course-caregiver-m2-l2",
      "course-caregiver-m2-l3",
      "course-caregiver-m3-l1",
      "course-caregiver-m3-l2",
      "course-caregiver-m3-l3"
    ]
  },
  {
    "slug": "course-nursing-assistant",
    "title": "Nursing Assistant (GDA)",
    "lessonIds": [
      "course-nursing-assistant-m1-l1",
      "course-nursing-assistant-m1-l2",
      "course-nursing-assistant-m1-l3",
      "course-nursing-assistant-m2-l1",
      "course-nursing-assistant-m2-l2",
      "course-nursing-assistant-m2-l3",
      "course-nursing-assistant-m3-l1",
      "course-nursing-assistant-m3-l2",
      "course-nursing-assistant-m3-l3"
    ]
  },
  {
    "slug": "course-medical-reception",
    "title": "Medical Reception & Records",
    "lessonIds": [
      "course-medical-reception-m1-l1",
      "course-medical-reception-m1-l2",
      "course-medical-reception-m1-l3",
      "course-medical-reception-m2-l1",
      "course-medical-reception-m2-l2",
      "course-medical-reception-m2-l3",
      "course-medical-reception-m3-l1",
      "course-medical-reception-m3-l2",
      "course-medical-reception-m3-l3"
    ]
  },
  {
    "slug": "course-healthcare-support",
    "title": "Healthcare Support Services",
    "lessonIds": [
      "course-healthcare-support-m1-l1",
      "course-healthcare-support-m1-l2",
      "course-healthcare-support-m1-l3",
      "course-healthcare-support-m2-l1",
      "course-healthcare-support-m2-l2",
      "course-healthcare-support-m2-l3",
      "course-healthcare-support-m3-l1",
      "course-healthcare-support-m3-l2",
      "course-healthcare-support-m3-l3"
    ]
  },
  {
    "slug": "course-food-service",
    "title": "Food & Beverage Service",
    "lessonIds": [
      "course-food-service-m1-l1",
      "course-food-service-m1-l2",
      "course-food-service-m1-l3",
      "course-food-service-m2-l1",
      "course-food-service-m2-l2",
      "course-food-service-m2-l3",
      "course-food-service-m3-l1",
      "course-food-service-m3-l2",
      "course-food-service-m3-l3"
    ]
  },
  {
    "slug": "course-front-office",
    "title": "Hotel Front Office Operations",
    "lessonIds": [
      "course-front-office-m1-l1",
      "course-front-office-m1-l2",
      "course-front-office-m1-l3",
      "course-front-office-m2-l1",
      "course-front-office-m2-l2",
      "course-front-office-m2-l3",
      "course-front-office-m3-l1",
      "course-front-office-m3-l2",
      "course-front-office-m3-l3"
    ]
  },
  {
    "slug": "course-housekeeping",
    "title": "Housekeeping & Facility Standards",
    "lessonIds": [
      "course-housekeeping-m1-l1",
      "course-housekeeping-m1-l2",
      "course-housekeeping-m1-l3",
      "course-housekeeping-m2-l1",
      "course-housekeeping-m2-l2",
      "course-housekeeping-m2-l3",
      "course-housekeeping-m3-l1",
      "course-housekeeping-m3-l2",
      "course-housekeeping-m3-l3"
    ]
  },
  {
    "slug": "course-tourism",
    "title": "Tourism & Travel Operations",
    "lessonIds": [
      "course-tourism-m1-l1",
      "course-tourism-m1-l2",
      "course-tourism-m1-l3",
      "course-tourism-m2-l1",
      "course-tourism-m2-l2",
      "course-tourism-m2-l3",
      "course-tourism-m3-l1",
      "course-tourism-m3-l2",
      "course-tourism-m3-l3"
    ]
  },
  {
    "slug": "course-ssc-prep",
    "title": "SSC CGL & CHSL Preparation",
    "lessonIds": [
      "course-ssc-prep-m1-l1",
      "course-ssc-prep-m1-l2",
      "course-ssc-prep-m1-l3",
      "course-ssc-prep-m2-l1",
      "course-ssc-prep-m2-l2",
      "course-ssc-prep-m2-l3",
      "course-ssc-prep-m3-l1",
      "course-ssc-prep-m3-l2",
      "course-ssc-prep-m3-l3"
    ]
  },
  {
    "slug": "course-banking-exams",
    "title": "Banking Exams (IBPS & SBI PO)",
    "lessonIds": [
      "course-banking-exams-m1-l1",
      "course-banking-exams-m1-l2",
      "course-banking-exams-m1-l3",
      "course-banking-exams-m2-l1",
      "course-banking-exams-m2-l2",
      "course-banking-exams-m2-l3",
      "course-banking-exams-m3-l1",
      "course-banking-exams-m3-l2",
      "course-banking-exams-m3-l3"
    ]
  },
  {
    "slug": "course-railway-exams",
    "title": "Railway Exams (RRB NTPC & Group D)",
    "lessonIds": [
      "course-railway-exams-m1-l1",
      "course-railway-exams-m1-l2",
      "course-railway-exams-m1-l3",
      "course-railway-exams-m2-l1",
      "course-railway-exams-m2-l2",
      "course-railway-exams-m2-l3",
      "course-railway-exams-m3-l1",
      "course-railway-exams-m3-l2",
      "course-railway-exams-m3-l3"
    ]
  },
  {
    "slug": "course-police-exams",
    "title": "Police & Defence Recruitment Prep",
    "lessonIds": [
      "course-police-exams-m1-l1",
      "course-police-exams-m1-l2",
      "course-police-exams-m1-l3",
      "course-police-exams-m2-l1",
      "course-police-exams-m2-l2",
      "course-police-exams-m2-l3",
      "course-police-exams-m3-l1",
      "course-police-exams-m3-l2",
      "course-police-exams-m3-l3"
    ]
  },
  {
    "slug": "course-upsc-basics",
    "title": "UPSC Civil Services — Foundation",
    "lessonIds": [
      "course-upsc-basics-m1-l1",
      "course-upsc-basics-m1-l2",
      "course-upsc-basics-m1-l3",
      "course-upsc-basics-m2-l1",
      "course-upsc-basics-m2-l2",
      "course-upsc-basics-m2-l3",
      "course-upsc-basics-m3-l1",
      "course-upsc-basics-m3-l2",
      "course-upsc-basics-m3-l3"
    ]
  }
];

export function getHomeDailyQuestionForLevel(level: ClassLevel): DailyQuestion | undefined {
  return HOME_DAILY_QUESTIONS_BY_LEVEL[level] ?? HOME_DAILY_QUESTIONS_BY_LEVEL[8];
}

export function getHomeSubjectsForLevel(level: ClassLevel): HomeSubjectSummary[] {
  return HOME_SUBJECTS_BY_LEVEL[level] ?? [];
}
