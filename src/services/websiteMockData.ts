import {
  School,
  SchoolWebsiteConfig,
  Facility,
  GalleryAlbum,
  GalleryMedia,
  SchoolEvent,
  SchoolNews,
  SchoolAchievement,
  SchoolVlog,
  SchoolFaq,
  SchoolDownload,
  SchoolDomain,
  PublicInquiry,
  TeacherPublicProfile,
  ContentVersion,
} from '../types';

// Additional third school for multi-tenant verification
export const thirdSchoolSeed: School = {
  id: 'school_sunrise_03',
  name: 'Sunrise Heritage Public School',
  slug: 'sunrise-academy',
  code: 'SHP-2026',
  logoUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=128&auto=format&fit=crop&q=60',
  address: '45 Lotus Boulevard, South Extension',
  city: 'New Delhi',
  state: 'Delhi',
  country: 'India',
  postalCode: '110049',
  phone: '+91 (11) 2650-8800',
  email: 'info@sunriseschool.edu',
  website: 'https://sunriseschool.edu',
  currency: 'INR',
  currencySymbol: '₹',
  decimalPlaces: 2,
  timezone: 'Asia/Kolkata',
  subscriptionPlan: 'PROFESSIONAL',
  subscriptionStatus: 'ACTIVE',
  studentCapacity: 1800,
  currentStudentCount: 620,
  status: 'ACTIVE',
  createdAt: '2025-05-10T08:00:00Z',
  updatedAt: '2026-08-01T08:00:00Z',
};

// ----------------------------------------------------
// 1. Initial Website Configurations (Multi-Branded)
// ----------------------------------------------------
export const initialWebsiteConfigs: SchoolWebsiteConfig[] = [
  // Greenwood International Academy (Blue / Modern / Academic Excellence)
  {
    id: 'webcfg_greenwood_01',
    schoolId: 'school_greenwood_01',
    siteTitle: 'Greenwood International Academy',
    tagline: 'Inspiring Global Minds, Cultivating Leaders of Tomorrow',
    description: 'A premier K-12 international academy renowned for holistic education, STEM excellence, and world-class athletic and arts programs.',
    logoUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=128&auto=format&fit=crop&q=60',
    faviconUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=32&auto=format&fit=crop&q=60',
    heroBannerUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&auto=format&fit=crop&q=80',
    
    primaryColor: '#1d4ed8', // Royal Blue
    secondaryColor: '#0f172a', // Slate Dark
    accentColor: '#f59e0b', // Warm Amber
    fontFamily: 'Plus Jakarta Sans',
    theme: 'MODERN',
    headerStyle: 'STICKY',
    footerStyle: 'EXPANDED',

    showHero: true,
    showWelcome: true,
    showStats: true,
    showAbout: true,
    showAcademics: true,
    showFaculty: true,
    showFacilities: true,
    showAchievements: true,
    showGallery: true,
    showEvents: true,
    showNews: true,
    showNotices: true,
    showStudentLife: true,
    showVlogs: true,
    showTestimonials: true,
    showAdmissions: true,
    showDownloads: true,
    showFaq: true,
    showContact: true,

    heroTitle: 'Empowering Inquisitive Minds to Shape the Future',
    heroSubtitle: 'At Greenwood Academy, we combine rigorous academic curriculum with holistic arts, sports, and leadership development on a vibrant 45-acre campus.',
    heroCtaText: 'Apply for Admission 2026-27',
    heroCtaLink: '/school/greenwood-academy/admissions',
    heroSecondaryCtaText: 'Explore Campus Virtual Tour',
    heroSecondaryCtaLink: '/school/greenwood-academy/facilities',
    heroSlides: [
      {
        id: 'slide_1',
        title: 'Where Curiosity Meets Innovation',
        subtitle: 'Advanced robotics labs and AI research incubators for grades 6 through 12.',
        imageUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1600&auto=format&fit=crop&q=80',
        ctaText: 'Discover Academics',
        ctaLink: '/school/greenwood-academy/academics',
      },
      {
        id: 'slide_2',
        title: 'Championship Athletics & Sports Excellence',
        subtitle: 'Olympic-standard swimming complex, synthetic athletics track, and FIFA-grade football turf.',
        imageUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=1600&auto=format&fit=crop&q=80',
        ctaText: 'Explore Facilities',
        ctaLink: '/school/greenwood-academy/facilities',
      },
    ],

    aboutSummary: 'Founded in 1998, Greenwood International Academy stands at the forefront of modern education. Our multidisciplinary pedagogy fosters critical inquiry, emotional resilience, and ethical leadership in a diverse, collaborative environment.',
    history: 'Starting as a community elementary school with 50 students, Greenwood has grown over three decades into an internationally accredited institution educating over 2,500 students from 32 nationalities.',
    mission: 'To cultivate intellectually curious, socially responsible, and globally minded lifelong learners who contribute positively to an interconnected world.',
    vision: 'To be a globally recognized institution benchmarked for academic rigor, progressive pedagogy, and character-driven leadership.',
    values: [
      { id: 'v1', title: 'Integrity & Ethics', description: 'Acting with honesty, fairness, and mutual respect in all academic and personal pursuits.' },
      { id: 'v2', title: 'Intellectual Courage', description: 'Embracing challenging questions, innovative thinking, and creative problem solving.' },
      { id: 'v3', title: 'Global Citizenship', description: 'Valuing diversity, cultural empathy, and environmental stewardship.' },
      { id: 'v4', title: 'Holistic Well-being', description: 'Nurturing physical health, emotional wellness, and collaborative spirit.' },
    ],
    principalName: 'Dr. Marcus Sterling, Ph.D.',
    principalTitle: 'Principal & Head of School',
    principalMessage: 'Welcome to Greenwood International Academy. Education is not merely the transmission of facts; it is the ignition of wonder and the cultivation of purpose. Our faculty and mentors are dedicated to inspiring each child to discover their unique potential.',
    principalPhotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    managementMessage: 'The Board of Trustees remains committed to investing in sustainable infrastructure, cutting-edge technology, and faculty professional development to ensure world-class standards.',
    managementPhotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',

    stats: [
      { id: 'st1', label: 'Student-Teacher Ratio', value: '12 : 1', description: 'Personalized attention' },
      { id: 'st2', label: 'College Acceptance', value: '99.4%', description: 'Top tier global universities' },
      { id: 'st3', label: 'Campus Area', value: '45 Acres', description: 'Lush green modern campus' },
      { id: 'st4', label: 'Extracurricular Clubs', value: '48+', description: 'Arts, STEM, and sports' },
    ],

    testimonials: [
      {
        id: 't1',
        author: 'Elena Rostova',
        role: 'PARENT',
        quote: 'Greenwood provided our daughter with not just stellar academic grounding, but incredible confidence in debate and robotics competitions.',
        avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=128&auto=format&fit=crop&q=80',
        rating: 5,
        year: 'Parent of Grade 10 Student',
      },
      {
        id: 't2',
        author: 'Alexander Chen',
        role: 'ALUMNI',
        quote: 'The faculty mentorship and advanced placement courses at Greenwood prepared me seamlessly for MIT engineering coursework.',
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=128&auto=format&fit=crop&q=80',
        rating: 5,
        year: 'Class of 2023 | MIT Undergraduate',
      },
    ],

    studentLifeItems: [
      {
        id: 'sl1',
        title: 'Robotics & AI Innovation Lab',
        category: 'CLUBS',
        description: 'Students design autonomous rovers, participate in First Lego League and VEX International Robotics championships.',
        imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=80',
        highlights: ['Autonomous Navigation', 'Python & C++ Embedded Systems', 'Regional Champions 2025'],
      },
      {
        id: 'sl2',
        title: 'Performing Arts & Symphony Orchestra',
        category: 'ARTS',
        description: 'Annual musicals, classical symphony concerts, and modern theatre productions in our 800-seat acoustic auditorium.',
        imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
        highlights: ['Wind & String Ensembles', 'Broadcasting Guild', 'State Drama Trophy'],
      },
      {
        id: 'sl3',
        title: 'Aquatics & Competitive Sports',
        category: 'SPORTS',
        description: 'Year-round professional coaching in swimming, basketball, soccer, badminton, and track events.',
        imageUrl: 'https://images.unsplash.com/photo-1576610616656-d3aa5d1f4534?w=600&auto=format&fit=crop&q=80',
        highlights: ['Heated 50m Pool', 'Inter-School League Winners', 'National Level Coaches'],
      },
    ],

    admissionConfig: {
      isAdmissionOpen: true,
      academicYear: '2026-2027',
      eligibility: 'Open to candidates of all nationalities meeting grade-level age benchmarks and demonstrated academic readiness.',
      ageCriteria: 'Kindergarten: 4+ years as of Sept 1; Grade 1: 6+ years; Middle & High School: evaluated on transcripts and entrance assessment.',
      applicationProcess: '1. Online Inquiry & Registration → 2. Campus Tour & Assessment Interaction → 3. Document Verification → 4. Offer Letter & Enrollment Confirmation.',
      importantDates: [
        { event: 'Online Application Portal Opens', date: 'October 15, 2025' },
        { event: 'Early Decision Assessment Cycle', date: 'December 10, 2025' },
        { event: 'Main Round Admissions Closes', date: 'March 30, 2026' },
        { event: 'Academic Session Commencement', date: 'August 18, 2026' },
      ],
      requiredDocuments: [
        'Birth Certificate / Passport Copy',
        'Previous 2 Years Official Academic Transcripts',
        'Transfer Certificate (TC) from previous institution',
        'Immunization & Health Record',
        'Passport Size Color Photographs (4 copies)',
      ],
      feeOverviewNote: 'Transparent annual fee schedules inclusive of academic resources, lab apparatus, and extracurricular coaching.',
      contactEmail: 'admissions@greenwood.edu',
      contactPhone: '+1 (555) 382-9011 (Ext. 102)',
    },

    contactConfig: {
      address: '742 Evergreen Terrace, West Campus Way',
      city: 'Springfield',
      state: 'Oregon',
      country: 'USA',
      postalCode: '97477',
      phone: '+1 (555) 382-9011',
      alternatePhone: '+1 (555) 382-9012',
      email: 'admin@greenwood.edu',
      admissionsEmail: 'admissions@greenwood.edu',
      officeHours: 'Monday – Friday: 08:00 AM – 04:30 PM | Saturday: 09:00 AM – 01:00 PM',
      emergencyContact: '+1 (555) 382-9999',
    },

    socialLinks: {
      facebook: 'https://facebook.com/greenwoodacademy',
      instagram: 'https://instagram.com/greenwood_academy',
      youtube: 'https://youtube.com/@greenwoodacademy',
      twitter: 'https://twitter.com/greenwood_edu',
      linkedin: 'https://linkedin.com/school/greenwood-academy',
    },

    homepageSectionsOrder: [
      'hero',
      'welcome',
      'stats',
      'about',
      'academics',
      'facilities',
      'principal',
      'achievements',
      'vlogs',
      'news',
      'events',
      'gallery',
      'student_life',
      'testimonials',
      'admissions_cta',
      'faq',
      'contact',
    ],

    seoTitle: 'Greenwood International Academy | Top Ranked K-12 School',
    seoDescription: 'Greenwood International Academy delivers world-class K-12 education, STEM innovation, championship athletics, and character development in Springfield.',
    seoKeywords: ['International School', 'K-12 Academy', 'STEM Education', 'Springfield School', 'IB Curriculum', 'Top Boarding School'],
    ogImageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',

    createdAt: '2025-01-10T08:00:00Z',
    updatedAt: '2026-08-01T08:00:00Z',
  },

  // Oakridge STEM High School (Emerald / Tech / Modern STEM)
  {
    id: 'webcfg_oakridge_02',
    schoolId: 'school_oakridge_02',
    siteTitle: 'Oakridge STEM High School',
    tagline: 'Engineering the Pioneers of Science, Code, and Discovery',
    description: 'An elite STEM-focused secondary school specializing in advanced sciences, computer programming, aerospace fundamentals, and biotechnology.',
    logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=128&auto=format&fit=crop&q=60',
    faviconUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=32&auto=format&fit=crop&q=60',
    heroBannerUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1600&auto=format&fit=crop&q=80',

    primaryColor: '#059669', // Emerald Green
    secondaryColor: '#064e3b', // Deep Forest Teal
    accentColor: '#06b6d4', // Cyan
    fontFamily: 'Outfit',
    theme: 'VIBRANT',
    headerStyle: 'STANDARD',
    footerStyle: 'EXPANDED',

    showHero: true,
    showWelcome: true,
    showStats: true,
    showAbout: true,
    showAcademics: true,
    showFaculty: true,
    showFacilities: true,
    showAchievements: true,
    showGallery: true,
    showEvents: true,
    showNews: true,
    showNotices: true,
    showStudentLife: true,
    showVlogs: true,
    showTestimonials: true,
    showAdmissions: true,
    showDownloads: true,
    showFaq: true,
    showContact: true,

    heroTitle: 'Where Future Engineers and Scientists Innovate',
    heroSubtitle: 'Oakridge STEM High School integrates rigorous research methodologies, quantum computing fundamentals, and cutting-edge biotech laboratories.',
    heroCtaText: 'Join the STEM Cohort 2026',
    heroCtaLink: '/school/oakridge-stem/admissions',
    heroSecondaryCtaText: 'View Research Facilities',
    heroSecondaryCtaLink: '/school/oakridge-stem/facilities',

    aboutSummary: 'Oakridge STEM High School was established to prepare high school students for careers at the technological frontiers of astrophysics, artificial intelligence, clean energy, and biomedical engineering.',
    mission: 'To empower ambitious students through hands-on laboratory inquiry, algorithmic thinking, and interdisciplinary scientific research.',
    vision: 'To build the nation’s preeminent public STEM secondary research incubator.',
    values: [
      { id: 'ov1', title: 'Empirical Rigor', description: 'Data-driven inquiry and evidence-based problem solving.' },
      { id: 'ov2', title: 'Technological Innovation', description: 'Pioneering software, clean energy, and bio-engineering applications.' },
      { id: 'ov3', title: 'Collaborative Research', description: 'Cross-functional teamwork solving real-world challenges.' },
    ],
    principalName: 'Dr. Sarah Vance, Ph.D.',
    principalTitle: 'Director of Academics & STEM Research',
    principalMessage: 'At Oakridge, our students do not simply read about scientific breakthroughs—they publish peer-reviewed papers, write production code, and engineer tangible prototypes.',
    principalPhotoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',

    stats: [
      { id: 'ost1', label: 'National Merit Semifinalists', value: '42%', description: 'Among graduating seniors' },
      { id: 'ost2', label: 'Patents & Papers Filed', value: '18', description: 'By student researchers' },
      { id: 'ost3', label: 'Advanced Placement Pass', value: '98.8%', description: 'Score 4 or 5' },
      { id: 'ost4', label: 'Tech Lab Space', value: '30,000 sq ft', description: 'State-of-the-art facilities' },
    ],

    testimonials: [
      {
        id: 'ot1',
        author: 'Kavita Patel',
        role: 'PARENT',
        quote: 'The level of math acceleration and hardware labs at Oakridge STEM is unmatched by any other high school in Texas.',
        rating: 5,
        year: 'Parent of Grade 11 Researcher',
      },
    ],

    studentLifeItems: [
      {
        id: 'osl1',
        title: 'Aerospace & Rocketry Club',
        category: 'SPORTS',
        description: 'Designing high-powered model rockets and satellite telemetry packages for NASA student payload challenges.',
        imageUrl: 'https://images.unsplash.com/photo-1517976487588-4663b65287f3?w=600&auto=format&fit=crop&q=80',
        highlights: ['Altitude Record 12,000 ft', 'Solid Fuel Simulation', 'FAA Certified Launches'],
      },
    ],

    admissionConfig: {
      isAdmissionOpen: true,
      academicYear: '2026-2027',
      eligibility: 'Applicants entering Grades 9 through 12 demonstrating strong proficiency in Mathematics and Natural Sciences.',
      ageCriteria: 'Grade 9: 14+ years; Grade 10: 15+ years; Grade 11: 16+ years.',
      applicationProcess: 'Online Application → STEM Readiness Assessment → Math & Logic Diagnostic → Admissions Panel Review.',
      importantDates: [
        { event: 'Fall Admissions Intake Begins', date: 'November 1, 2025' },
        { event: 'Math Diagnostic Assessment', date: 'January 24, 2026' },
        { event: 'Results & Admission Offers', date: 'March 15, 2026' },
      ],
      requiredDocuments: [
        'Transcripts with Math & Science Grades',
        'Letter of Recommendation from STEM Teacher',
        'Statement of Purpose & Project Portfolio',
        'Standardized Test Scores (Optional)',
      ],
      feeOverviewNote: 'Subsidized tuition schedules with merit-based research fellowships and lab apparatus grants available.',
      contactEmail: 'contact@oakridge.edu',
      contactPhone: '+1 (512) 555-0199',
    },

    contactConfig: {
      address: '104 Silicon Parkway, Tech Corridor',
      city: 'Austin',
      state: 'Texas',
      country: 'USA',
      postalCode: '78701',
      phone: '+1 (512) 555-0199',
      email: 'contact@oakridge.edu',
      admissionsEmail: 'admissions@oakridge.edu',
      officeHours: 'Monday – Friday: 08:30 AM – 05:00 PM',
    },

    socialLinks: {
      youtube: 'https://youtube.com/@oakridgestem',
      twitter: 'https://twitter.com/oakridge_stem',
      linkedin: 'https://linkedin.com/school/oakridge-stem',
    },

    homepageSectionsOrder: [
      'hero',
      'welcome',
      'stats',
      'about',
      'academics',
      'facilities',
      'principal',
      'achievements',
      'news',
      'events',
      'gallery',
      'admissions_cta',
      'faq',
      'contact',
    ],

    seoTitle: 'Oakridge STEM High School | Premier Science & Tech Education',
    seoDescription: 'Oakridge STEM High School is a leading secondary institution dedicated to advanced computing, biotech, physics, and aerospace engineering in Austin, TX.',
    seoKeywords: ['STEM High School', 'Robotics', 'Biotechnology Lab', 'Austin High School', 'Advanced Placement Science'],

    createdAt: '2025-03-15T08:00:00Z',
    updatedAt: '2026-08-01T08:00:00Z',
  },

  // Sunrise Heritage Public School (Crimson / Classic Heritage / Values & Holistic)
  {
    id: 'webcfg_sunrise_03',
    schoolId: 'school_sunrise_03',
    siteTitle: 'Sunrise Heritage Public School',
    tagline: 'Rooted in Values, Soaring in Academic & Cultural Distinction',
    description: 'A distinguished institution committed to classical character building, multilingual excellence, performing arts, and comprehensive board preparation.',
    logoUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=128&auto=format&fit=crop&q=60',
    faviconUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=32&auto=format&fit=crop&q=60',
    heroBannerUrl: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=1600&auto=format&fit=crop&q=80',

    primaryColor: '#b91c1c', // Crimson Red
    secondaryColor: '#450a0a', // Deep Maroon
    accentColor: '#d97706', // Antique Gold
    fontFamily: 'Cinzel',
    theme: 'CLASSIC',
    headerStyle: 'CENTERED',
    footerStyle: 'EXPANDED',

    showHero: true,
    showWelcome: true,
    showStats: true,
    showAbout: true,
    showAcademics: true,
    showFaculty: true,
    showFacilities: true,
    showAchievements: true,
    showGallery: true,
    showEvents: true,
    showNews: true,
    showNotices: true,
    showStudentLife: true,
    showVlogs: true,
    showTestimonials: true,
    showAdmissions: true,
    showDownloads: true,
    showFaq: true,
    showContact: true,

    heroTitle: 'Nurturing Character, Culture, and Academic Distinction',
    heroSubtitle: 'Sunrise Heritage School provides a harmonious blend of traditional ethical values, modern digital classrooms, and stellar board examination success.',
    heroCtaText: 'Admissions Open 2026-27',
    heroCtaLink: '/school/sunrise-academy/admissions',
    heroSecondaryCtaText: 'Our Heritage & Philosophy',
    heroSecondaryCtaLink: '/school/sunrise-academy/about',

    aboutSummary: 'Founded in 1985, Sunrise Heritage Public School has illuminated generations of scholars, blending ethical wisdom, cultural heritage, and modern pedagogy.',
    mission: 'To develop morally upright, intellectually capable, and culturally rooted citizens dedicated to community enrichment.',
    vision: 'To be an inspiring temple of learning where tradition and modernity harmoniously coexist.',
    values: [
      { id: 'sv1', title: 'Respect & Discipline', description: 'Reverence for educators, peers, and universal moral values.' },
      { id: 'sv2', title: 'Academic Mastery', description: 'Relentless pursuit of conceptual clarity and subject mastery.' },
      { id: 'sv3', title: 'Cultural Heritage', description: 'Appreciation of music, classical arts, languages, and civilizational heritage.' },
    ],
    principalName: 'Mrs. Devika Sharma, M.A., M.Ed.',
    principalTitle: 'Principal & Headmistress',
    principalMessage: 'Education at Sunrise Heritage is a sacred journey of awakening the mind and refining the soul. We ensure every child excels academically while remaining grounded in compassion and resilience.',

    stats: [
      { id: 'sst1', label: 'Years of Legacy', value: '40+', description: 'Since 1985' },
      { id: 'sst2', label: '100% Board Pass Rate', value: '100%', description: 'Consistent excellence' },
      { id: 'sst3', label: 'Distinction Scorers', value: '88%', description: 'Above 90% aggregate' },
      { id: 'sst4', label: 'Cultural Trophies', value: '65+', description: 'National level laurels' },
    ],

    testimonials: [
      {
        id: 'st1',
        author: 'Rajesh Mukherjee',
        role: 'PARENT',
        quote: 'Sunrise Heritage instills deep cultural values and remarkable discipline alongside brilliant academic results.',
        rating: 5,
        year: 'Parent of Class 12 Topper',
      },
    ],

    studentLifeItems: [
      {
        id: 'ssl1',
        title: 'Classical Music & Dance Academy',
        category: 'ARTS',
        description: 'Instruction in Hindustani classical vocal, sitar, tabla, and Bharatanatyam under master artists.',
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
        highlights: ['Sangeet Natak Guild', 'National Youth Festival Accolades'],
      },
    ],

    admissionConfig: {
      isAdmissionOpen: true,
      academicYear: '2026-2027',
      eligibility: 'Admissions open from Nursery through Grade 12 as per CBSE guidelines and age benchmarks.',
      ageCriteria: 'Nursery: 3+ years; KG: 4+ years; Class 1: 5+ years on March 31 of academic year.',
      applicationProcess: 'Registration Form Submission → Interaction with Child & Parents → Merit List Declaration → Fee Remittance.',
      importantDates: [
        { event: 'Registration Window', date: 'December 1, 2025 to January 15, 2026' },
        { event: 'Interaction Schedule', date: 'January 20, 2026' },
        { event: 'First Admission List', date: 'February 5, 2026' },
      ],
      requiredDocuments: [
        'Birth Certificate from Municipal Corporation',
        'Proof of Residence (Voter ID / Electricity Bill / Aadhar)',
        'Report Card from previous recognized school',
        'Recent Passport Size Photos of Student & Parents',
      ],
      feeOverviewNote: 'Regulated fee structures strictly adhered to educational board and state regulatory norms.',
      contactEmail: 'info@sunriseschool.edu',
      contactPhone: '+91 (11) 2650-8800',
    },

    contactConfig: {
      address: '45 Lotus Boulevard, South Extension Part 2',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      postalCode: '110049',
      phone: '+91 (11) 2650-8800',
      email: 'info@sunriseschool.edu',
      admissionsEmail: 'admissions@sunriseschool.edu',
      officeHours: 'Monday – Saturday: 08:00 AM – 03:30 PM',
    },

    socialLinks: {
      facebook: 'https://facebook.com/sunriseheritageschool',
      youtube: 'https://youtube.com/@sunriseschool',
    },

    homepageSectionsOrder: [
      'hero',
      'welcome',
      'stats',
      'about',
      'principal',
      'academics',
      'facilities',
      'achievements',
      'news',
      'gallery',
      'events',
      'admissions_cta',
      'faq',
      'contact',
    ],

    seoTitle: 'Sunrise Heritage Public School | Values & Academic Excellence',
    seoDescription: 'Sunrise Heritage Public School Delhi offers holistic K-12 education, classical cultural arts, and 100% board examination distinction.',
    seoKeywords: ['Sunrise Heritage', 'Delhi Public School', 'CBSE School Delhi', 'Top School South Delhi'],

    createdAt: '2025-05-10T08:00:00Z',
    updatedAt: '2026-08-01T08:00:00Z',
  },
];

// ----------------------------------------------------
// 2. Facilities
// ----------------------------------------------------
export const initialFacilities: Facility[] = [
  // Greenwood
  {
    id: 'fac_gw_1',
    schoolId: 'school_greenwood_01',
    name: 'Advanced Science & Physics Labs',
    description: 'Equipped with digital oscilloscopes, optical spectrometers, and computerized data logging systems for AP and IB physics experiments.',
    imageUrls: [
      'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=800&auto=format&fit=crop&q=80',
    ],
    category: 'LAB',
    displayOrder: 1,
    isPublished: true,
    createdAt: '2025-01-15T00:00:00Z',
    updatedAt: '2025-01-15T00:00:00Z',
  },
  {
    id: 'fac_gw_2',
    schoolId: 'school_greenwood_01',
    name: 'Central Heritage Library & Digital Commons',
    description: 'Housing over 45,000 physical volumes, subscriptions to IEEE/JSTOR academic journals, and 60 silent research cubicles.',
    imageUrls: [
      'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&auto=format&fit=crop&q=80',
    ],
    category: 'LIBRARY',
    displayOrder: 2,
    isPublished: true,
    createdAt: '2025-01-15T00:00:00Z',
    updatedAt: '2025-01-15T00:00:00Z',
  },
  {
    id: 'fac_gw_3',
    schoolId: 'school_greenwood_01',
    name: 'Olympic Aquatics & Indoor Sports Complex',
    description: 'Heated 8-lane 50m pool, international hardwood basketball courts, 4 squash courts, and professional gymnastics apparatus.',
    imageUrls: [
      'https://images.unsplash.com/photo-1576610616656-d3aa5d1f4534?w=800&auto=format&fit=crop&q=80',
    ],
    category: 'SPORTS',
    displayOrder: 3,
    isPublished: true,
    createdAt: '2025-01-15T00:00:00Z',
    updatedAt: '2025-01-15T00:00:00Z',
  },
  {
    id: 'fac_gw_4',
    schoolId: 'school_greenwood_01',
    name: 'Grand Auditorium & Performing Arts Theatre',
    description: 'Acoustically treated 800-seat amphitheatre with motorized stage rigging, 4K projection, and Dolby 7.1 surround sound.',
    imageUrls: [
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
    ],
    category: 'AUDITORIUM',
    displayOrder: 4,
    isPublished: true,
    createdAt: '2025-01-15T00:00:00Z',
    updatedAt: '2025-01-15T00:00:00Z',
  },

  // Oakridge STEM
  {
    id: 'fac_oak_1',
    schoolId: 'school_oakridge_02',
    name: 'Supercomputing & Quantum Simulation Lab',
    description: 'High-performance GPU clusters for AI model training, bioinformatics sequencing, and molecular dynamics simulation.',
    imageUrls: [
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    ],
    category: 'LAB',
    displayOrder: 1,
    isPublished: true,
    createdAt: '2025-03-20T00:00:00Z',
    updatedAt: '2025-03-20T00:00:00Z',
  },
  {
    id: 'fac_oak_2',
    schoolId: 'school_oakridge_02',
    name: 'Rapid Prototyping & CNC Fabrication Studio',
    description: 'Industrial 3D printers, laser cutters, 5-axis CNC mills, and electronics soldering stations.',
    imageUrls: [
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
    ],
    category: 'LAB',
    displayOrder: 2,
    isPublished: true,
    createdAt: '2025-03-20T00:00:00Z',
    updatedAt: '2025-03-20T00:00:00Z',
  },

  // Sunrise
  {
    id: 'fac_sun_1',
    schoolId: 'school_sunrise_03',
    name: 'Saraswati Cultural Centre & Music Hall',
    description: 'Dedicated acoustic studios for classical instrumentation, vocal riyaz, and cultural festivals.',
    imageUrls: [
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
    ],
    category: 'ARTS',
    displayOrder: 1,
    isPublished: true,
    createdAt: '2025-05-15T00:00:00Z',
    updatedAt: '2025-05-15T00:00:00Z',
  },
];

// ----------------------------------------------------
// 3. Gallery Albums & Media
// ----------------------------------------------------
export const initialGalleryAlbums: GalleryAlbum[] = [
  {
    id: 'alb_gw_1',
    schoolId: 'school_greenwood_01',
    title: 'Annual Founders Day & Symphony Gala 2025',
    description: 'Highlights from our 27th annual celebration featuring student orchestral performances and graduation honors.',
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
    category: 'ANNUAL_DAY',
    eventDate: '2025-11-20',
    isPublished: true,
    displayOrder: 1,
    createdAt: '2025-11-21T00:00:00Z',
  },
  {
    id: 'alb_gw_2',
    schoolId: 'school_greenwood_01',
    title: 'Inter-School Sports Olympiad & Track Meet',
    description: 'Athletic competitions across 14 sports disciplines on the Greenwood championship grounds.',
    coverImage: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=80',
    category: 'SPORTS',
    eventDate: '2026-02-14',
    isPublished: true,
    displayOrder: 2,
    createdAt: '2026-02-15T00:00:00Z',
  },
  {
    id: 'alb_oak_1',
    schoolId: 'school_oakridge_02',
    title: 'Austin STEM Expo & Robotics Showdown',
    description: 'Autonomous robotics arena matches and student machine learning demos.',
    coverImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80',
    category: 'SCIENCE_EXPO',
    eventDate: '2026-01-18',
    isPublished: true,
    displayOrder: 1,
    createdAt: '2026-01-19T00:00:00Z',
  },
];

export const initialGalleryMedia: GalleryMedia[] = [
  {
    id: 'med_gw_1',
    schoolId: 'school_greenwood_01',
    albumId: 'alb_gw_1',
    fileReference: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80',
    caption: 'Student Symphony Orchestra performing Beethoven Symphony No. 5',
    altText: 'Student Orchestra onstage in auditorium',
    displayOrder: 1,
    isPublished: true,
    uploadedAt: '2025-11-21T00:00:00Z',
    uploadedBy: 'user_greenwood_admin',
  },
  {
    id: 'med_gw_2',
    schoolId: 'school_greenwood_01',
    albumId: 'alb_gw_1',
    fileReference: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',
    caption: 'Valedictorian addressing the graduating senior class',
    altText: 'Graduation ceremony address',
    displayOrder: 2,
    isPublished: true,
    uploadedAt: '2025-11-21T00:00:00Z',
    uploadedBy: 'user_greenwood_admin',
  },
  {
    id: 'med_gw_3',
    schoolId: 'school_greenwood_01',
    albumId: 'alb_gw_2',
    fileReference: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=1200&auto=format&fit=crop&q=80',
    caption: '4x100m relay sprint finals on the Olympic track',
    altText: 'Athletes running track meet',
    displayOrder: 1,
    isPublished: true,
    uploadedAt: '2026-02-15T00:00:00Z',
    uploadedBy: 'user_greenwood_admin',
  },
];

// ----------------------------------------------------
// 4. Events
// ----------------------------------------------------
export const initialSchoolEvents: SchoolEvent[] = [
  // Greenwood
  {
    id: 'evt_gw_1',
    schoolId: 'school_greenwood_01',
    title: 'Spring Academic Open House & Campus Tour',
    description: 'Prospective families are invited to meet department heads, experience live demo classrooms, and explore the campus facilities.',
    eventDate: '2026-09-15',
    startTime: '09:30 AM',
    endTime: '01:00 PM',
    location: 'Main Auditorium & Quadrangle',
    coverImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80',
    category: 'ACADEMIC',
    isPublished: true,
    isPublic: true,
    createdAt: '2026-08-01T00:00:00Z',
    updatedAt: '2026-08-01T00:00:00Z',
  },
  {
    id: 'evt_gw_2',
    schoolId: 'school_greenwood_01',
    title: 'International Model United Nations (GIMUN 2026)',
    description: 'Over 400 student delegates from 25 schools debate international policy, climate agreements, and human rights frameworks.',
    eventDate: '2026-10-08',
    startTime: '08:00 AM',
    endTime: '05:00 PM',
    location: 'Humanities Hall & Conference Suites',
    coverImage: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=800&auto=format&fit=crop&q=80',
    category: 'CULTURAL',
    isPublished: true,
    isPublic: true,
    createdAt: '2026-08-01T00:00:00Z',
    updatedAt: '2026-08-01T00:00:00Z',
  },
  {
    id: 'evt_gw_3',
    schoolId: 'school_greenwood_01',
    title: 'Alumni Homecoming & Career Mentorship Panel',
    description: 'Distinguished Greenwood alumni in technology, medicine, law, and entrepreneurship conduct mentoring sessions with high school seniors.',
    eventDate: '2026-11-12',
    startTime: '02:00 PM',
    endTime: '06:00 PM',
    location: 'Alumni Amphitheatre',
    category: 'OTHER',
    isPublished: true,
    isPublic: true,
    createdAt: '2026-08-01T00:00:00Z',
    updatedAt: '2026-08-01T00:00:00Z',
  },

  // Oakridge
  {
    id: 'evt_oak_1',
    schoolId: 'school_oakridge_02',
    title: 'HackOakridge: 24-Hour AI & CleanTech Hackathon',
    description: 'High school developers collaborate to build working software and hardware solutions addressing municipal energy efficiency.',
    eventDate: '2026-09-28',
    startTime: '08:00 AM',
    endTime: '08:00 AM (Next Day)',
    location: 'Tech Hub Floor 2',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    category: 'WORKSHOP',
    isPublished: true,
    isPublic: true,
    createdAt: '2026-08-01T00:00:00Z',
    updatedAt: '2026-08-01T00:00:00Z',
  },
];

// ----------------------------------------------------
// 5. News & Announcements (Draft / Published / Archived)
// ----------------------------------------------------
export const initialSchoolNews: SchoolNews[] = [
  // Greenwood
  {
    id: 'news_gw_1',
    schoolId: 'school_greenwood_01',
    title: 'Greenwood Robotics Team Clinches Gold at World STEM Championship',
    slug: 'greenwood-robotics-world-gold-2026',
    excerpt: 'Our Grade 11 robotics cohort triumphed over 80 international teams with an autonomous search-and-rescue rover prototype.',
    content: 'We are thrilled to celebrate our Greenwood Robotics Team for taking 1st Place at the International World STEM Championship. Led by mentors in our Advanced Robotics & AI Lab, the team designed and programmed a quad-track rover capable of navigating hazardous disaster terrain autonomously.\n\nThe judges commended the team for their proprietary edge-computed computer vision pipeline and custom-milled lightweight carbon fiber chassis.',
    coverImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80',
    author: 'Dean of STEM Studies',
    publishedAt: '2026-07-28T10:00:00Z',
    status: 'PUBLISHED',
    isFeatured: true,
    tags: ['Robotics', 'STEM', 'Global Laurels'],
    seoTitle: 'Greenwood Robotics Wins World Championship | Greenwood Academy News',
    seoDescription: 'Greenwood students win 1st Place at the World STEM Championship with autonomous search-and-rescue rover.',
    createdAt: '2026-07-28T09:00:00Z',
    updatedAt: '2026-07-28T10:00:00Z',
  },
  {
    id: 'news_gw_2',
    schoolId: 'school_greenwood_01',
    title: 'Expansion of AP Capstone Diploma & Global Languages Program',
    slug: 'ap-capstone-expansion-2026',
    excerpt: 'Greenwood announces 4 new Advanced Placement research courses and Mandarin/Spanish immersive tracks.',
    content: 'Beginning in the 2026-27 academic session, Greenwood International Academy will introduce AP Seminar, AP Research, and advanced conversational seminars in Mandarin Chinese and Spanish.',
    coverImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80',
    author: 'Office of Academic Affairs',
    publishedAt: '2026-08-05T14:00:00Z',
    status: 'PUBLISHED',
    isFeatured: false,
    tags: ['Academics', 'Curriculum', 'Advanced Placement'],
    createdAt: '2026-08-05T12:00:00Z',
    updatedAt: '2026-08-05T14:00:00Z',
  },
  {
    id: 'news_gw_draft',
    schoolId: 'school_greenwood_01',
    title: '[Internal Draft] Upcoming Solar Observatory Campus Expansion',
    slug: 'draft-solar-observatory-expansion',
    excerpt: 'Confidential draft detailing Phase 3 rooftop telescope dome installation.',
    content: 'This is an internal draft regarding the proposed rooftop astronomical dome.',
    author: 'Principal Marcus Sterling',
    publishedAt: '',
    status: 'DRAFT',
    isFeatured: false,
    tags: ['Internal', 'Draft'],
    createdAt: '2026-08-20T00:00:00Z',
    updatedAt: '2026-08-20T00:00:00Z',
  },

  // Oakridge
  {
    id: 'news_oak_1',
    schoolId: 'school_oakridge_02',
    title: 'Oakridge Researchers Publish Paper in Journal of High School Science',
    slug: 'oakridge-biotech-paper-published',
    excerpt: 'Three seniors publish findings on microplastic bioremediation enzymes using engineered bacterial cultures.',
    content: 'Oakridge High is proud to share that student researchers in our Biotechnology Research Lab have published their peer-reviewed study on enzymatic microplastic degradation.',
    coverImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80',
    author: 'Dr. Sarah Vance',
    publishedAt: '2026-08-10T10:00:00Z',
    status: 'PUBLISHED',
    isFeatured: true,
    tags: ['Biotechnology', 'Research', 'Publications'],
    createdAt: '2026-08-10T09:00:00Z',
    updatedAt: '2026-08-10T10:00:00Z',
  },
];

// ----------------------------------------------------
// 6. Achievements
// ----------------------------------------------------
export const initialSchoolAchievements: SchoolAchievement[] = [
  {
    id: 'ach_gw_1',
    schoolId: 'school_greenwood_01',
    title: 'National Merit Scholarship Semifinalists (14 Scholars)',
    description: 'Fourteen Greenwood seniors achieved top 1% PSAT/NMSQT scores statewide.',
    category: 'ACADEMIC',
    date: '2026-03-12',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80',
    studentDisplayPolicy: 'FULL_NAME',
    isPublished: true,
    createdAt: '2026-03-15T00:00:00Z',
    updatedAt: '2026-03-15T00:00:00Z',
  },
  {
    id: 'ach_gw_2',
    schoolId: 'school_greenwood_01',
    title: 'State Varsity Swimming Championship Trophy',
    description: 'Greenwood Aquatics team secured the 1st Place overall team trophy for the fourth consecutive year.',
    category: 'SPORTS',
    date: '2026-04-20',
    image: 'https://images.unsplash.com/photo-1576610616656-d3aa5d1f4534?w=800&auto=format&fit=crop&q=80',
    studentDisplayPolicy: 'FULL_NAME',
    isPublished: true,
    createdAt: '2026-04-22T00:00:00Z',
    updatedAt: '2026-04-22T00:00:00Z',
  },
  {
    id: 'ach_oak_1',
    schoolId: 'school_oakridge_02',
    title: 'Regeneron Science Talent Search Finalist',
    description: 'Senior project in quantum encryption algorithms recognized among top 40 nationwide.',
    category: 'AWARD',
    date: '2026-02-10',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    studentDisplayPolicy: 'FIRST_NAME_ONLY',
    isPublished: true,
    createdAt: '2026-02-12T00:00:00Z',
    updatedAt: '2026-02-12T00:00:00Z',
  },
];

// ----------------------------------------------------
// 7. Vlogs & Video Media
// ----------------------------------------------------
export const initialSchoolVlogs: SchoolVlog[] = [
  {
    id: 'vlog_gw_1',
    schoolId: 'school_greenwood_01',
    title: 'A Day in the Life of a Greenwood Academy Scholar',
    description: 'Follow Grade 11 student Lucas as he transitions from morning robotics lab to symphony rehearsal and AP Chemistry experiments.',
    thumbnail: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&auto=format&fit=crop&q=80',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoType: 'YOUTUBE',
    publishedDate: '2026-08-01',
    category: 'Campus Life',
    author: 'Student Media Guild',
    status: 'PUBLISHED',
    createdAt: '2026-08-01T00:00:00Z',
  },
  {
    id: 'vlog_gw_2',
    schoolId: 'school_greenwood_01',
    title: 'Inside the 2026 Founders Day Symphony & Gala Showcase',
    description: 'Highlights, faculty speeches, and musical performances from our annual Founders Day celebration.',
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoType: 'YOUTUBE',
    publishedDate: '2026-06-15',
    category: 'Annual Celebrations',
    author: 'Communications Office',
    status: 'PUBLISHED',
    createdAt: '2026-06-15T00:00:00Z',
  },
  {
    id: 'vlog_oak_1',
    schoolId: 'school_oakridge_02',
    title: 'Inside the Oakridge Supercomputing Cluster Lab',
    description: 'Students demonstrate real-time physics simulations and AI training pipelines.',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoType: 'YOUTUBE',
    publishedDate: '2026-07-10',
    category: 'STEM Research',
    author: 'Tech Media Team',
    status: 'PUBLISHED',
    createdAt: '2026-07-10T00:00:00Z',
  },
];

// ----------------------------------------------------
// 8. FAQs
// ----------------------------------------------------
export const initialSchoolFaqs: SchoolFaq[] = [
  {
    id: 'faq_gw_1',
    schoolId: 'school_greenwood_01',
    question: 'What is the student-to-teacher ratio at Greenwood?',
    answer: 'Our average student-to-teacher ratio is 12:1 across all grade divisions, ensuring personalized attention, tailored mentoring, and rigorous academic feedback.',
    category: 'Academics',
    displayOrder: 1,
    isPublished: true,
    createdAt: '2025-01-10T00:00:00Z',
  },
  {
    id: 'faq_gw_2',
    schoolId: 'school_greenwood_01',
    question: 'Does the school offer transportation services?',
    answer: 'Yes, Greenwood operates a fleet of GPS-tracked, air-conditioned buses covering all major metropolitan neighborhoods with certified attendants and CCTV monitoring.',
    category: 'Transport & Campus',
    displayOrder: 2,
    isPublished: true,
    createdAt: '2025-01-10T00:00:00Z',
  },
  {
    id: 'faq_gw_3',
    schoolId: 'school_greenwood_01',
    question: 'How do I apply for admission for the 2026-27 session?',
    answer: 'You can submit the online Admission Inquiry Form directly on our website, after which our admissions office will schedule a campus visit and readiness assessment.',
    category: 'Admissions',
    displayOrder: 3,
    isPublished: true,
    createdAt: '2025-01-10T00:00:00Z',
  },
  {
    id: 'faq_gw_4',
    schoolId: 'school_greenwood_01',
    question: 'What extracurricular and athletic programs are available?',
    answer: 'We offer over 48 clubs and teams including Robotics, Competitive Swimming, Model UN, Symphony Orchestra, Debate, Tennis, and Environmental Action.',
    category: 'Student Life',
    displayOrder: 4,
    isPublished: true,
    createdAt: '2025-01-10T00:00:00Z',
  },
];

// ----------------------------------------------------
// 9. Downloads
// ----------------------------------------------------
export const initialSchoolDownloads: SchoolDownload[] = [
  {
    id: 'dl_gw_1',
    schoolId: 'school_greenwood_01',
    title: 'Greenwood Official Prospectus & Academic Curriculum Guide 2026-27',
    description: 'Comprehensive overview of academic courses, AP sequences, faculty, and campus infrastructure.',
    fileReference: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    fileSize: '4.8 MB',
    fileType: 'PDF',
    category: 'PROSPECTUS',
    isPublished: true,
    publishedAt: '2026-08-01T00:00:00Z',
    createdAt: '2026-08-01T00:00:00Z',
  },
  {
    id: 'dl_gw_2',
    schoolId: 'school_greenwood_01',
    title: 'Student Admission Application Form 2026-27',
    description: 'Printable application form for offline submissions and document verification checklist.',
    fileReference: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    fileSize: '1.2 MB',
    fileType: 'PDF',
    category: 'ADMISSION',
    isPublished: true,
    publishedAt: '2026-08-01T00:00:00Z',
    createdAt: '2026-08-01T00:00:00Z',
  },
  {
    id: 'dl_gw_3',
    schoolId: 'school_greenwood_01',
    title: 'Official Academic Calendar & Holiday Schedule 2026-27',
    description: 'Important term dates, examination schedules, parent-teacher conferences, and holiday breaks.',
    fileReference: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    fileSize: '650 KB',
    fileType: 'PDF',
    category: 'CALENDAR',
    isPublished: true,
    publishedAt: '2026-08-01T00:00:00Z',
    createdAt: '2026-08-01T00:00:00Z',
  },
];

// ----------------------------------------------------
// 10. Custom Domains
// ----------------------------------------------------
export const initialSchoolDomains: SchoolDomain[] = [
  {
    id: 'dom_gw_1',
    schoolId: 'school_greenwood_01',
    domain: 'greenwood.edu',
    isPrimary: true,
    status: 'ACTIVE',
    verificationMethod: 'DNS_TXT',
    txtRecordKey: '_edutenant-challenge.greenwood.edu',
    txtRecordValue: 'edutenant-verify=greenwood_01-a8f92b',
    verifiedAt: '2025-01-12T00:00:00Z',
    createdAt: '2025-01-10T00:00:00Z',
    updatedAt: '2025-01-12T00:00:00Z',
  },
  {
    id: 'dom_oak_1',
    schoolId: 'school_oakridge_02',
    domain: 'oakridge.edu',
    isPrimary: true,
    status: 'ACTIVE',
    verificationMethod: 'DNS_TXT',
    txtRecordKey: '_edutenant-challenge.oakridge.edu',
    txtRecordValue: 'edutenant-verify=oakridge_02-7c3d1e',
    verifiedAt: '2025-03-18T00:00:00Z',
    createdAt: '2025-03-15T00:00:00Z',
    updatedAt: '2025-03-18T00:00:00Z',
  },
];

// ----------------------------------------------------
// 11. Public Inquiries
// ----------------------------------------------------
export const initialPublicInquiries: PublicInquiry[] = [
  {
    id: 'inq_gw_1',
    schoolId: 'school_greenwood_01',
    name: 'Robert Vance',
    email: 'robert.vance@example.com',
    phone: '+1 (555) 234-5678',
    classSeekingAdmission: 'Grade 9',
    message: 'Seeking admission information for our son starting fall 2026. Interested in STEM labs and swimming coaching.',
    type: 'ADMISSION',
    status: 'NEW',
    createdAt: '2026-08-20T10:30:00Z',
  },
];

// ----------------------------------------------------
// 12. Teacher Public Profiles
// ----------------------------------------------------
export const initialTeacherPublicProfiles: TeacherPublicProfile[] = [
  {
    teacherId: 'teacher_vance_01',
    schoolId: 'school_greenwood_01',
    isPublic: true,
    publicBio: 'Distinguished educator in Physics and Computer Science with 14 years of teaching excellence and robotic mentorship.',
    publicSpecialization: 'AP Physics, Robotics & Computational Dynamics',
    displayOrder: 1,
    designation: 'Head of Natural Sciences',
    department: 'Science & Technology',
    qualification: 'M.S. in Applied Physics, Stanford University',
    experienceYears: 14,
  },
];

// ----------------------------------------------------
// 13. Content Versions
// ----------------------------------------------------
export const initialContentVersions: ContentVersion[] = [];
