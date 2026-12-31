export interface FlagshipProject {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  stack: string[];
  year: string;
  role: string;
  liveUrl?: string;
  githubUrl?: string;
  visualTheme: "mavora" | "careflow" | "pdfly" | "srm";
  caseStudy: {
    overview: string;
    architecture: string[];
    engineeringFocus: string;
  };
}

export interface ArchiveProject {
  id: string;
  title: string;
  category: string;
  summary: string;
  stack: string[];
  liveUrl: string;
  githubUrl?: string;
  isPrivateRepo?: boolean;
}

export interface ExpertiseDomain {
  id: string;
  label: string;
  index: string;
  statement: string;
  technologies: {
    name: string;
    role: string;
  }[];
}

export interface TimelineEntry {
  id: string;
  period: string;
  kind: "Education" | "Experience" | "Certification" | "Recognition";
  title: string;
  organization: string;
  location?: string;
  summary: string;
}

export const PROFILE = {
  monogram: "MP.",
  name: "S S MANIKANDA PRABU",
  displayName: "S S Manikanda Prabu",
  handle: "SSManikandaprabu",
  role: "CREATIVE DEVELOPER & FULL-STACK ENGINEER",
  positioning: "Creative Developer | Full-Stack Engineer | 3D Web Developer",
  location: "Hosur & Chennai, India",
  email: "ssmanikandaprabu@gmail.com",
  githubUrl: "https://github.com/SSManikandaprabu",
  linkedinUrl: "https://www.linkedin.com/in/s-s-manikanda-prabu-40070b325/",
  classicPortfolioUrl:
    "https://ssmanikandaprabu.github.io/S.S-MANIKANDA-PRABU/manikanda_portfolio.html",
  heroSubtitle:
    "I build meaningful digital experiences through engineering, design and technology.",
  aboutPillars: [
    {
      index: "01",
      title: "Full-Stack Development",
      detail:
        "End-to-end web architectures spanning React, Next.js, Node.js, Express, relational and NoSQL data layers, and real-time WebSocket services.",
    },
    {
      index: "02",
      title: "Creative Frontend Engineering",
      detail:
        "Editorial typography, tactile motion choreography, responsive precision, and accessible interfaces crafted with obsessive visual discipline.",
    },
    {
      index: "03",
      title: "AI & Machine Learning",
      detail:
        "Applied computer vision, transfer learning pipelines with TensorFlow/Keras, and intelligent full-stack integrations.",
    },
    {
      index: "04",
      title: "Interactive 3D Web Experiences",
      detail:
        "Real-time WebGL scenes, physically-based materials, custom lighting, and spatial storytelling powered by Three.js and React Three Fiber.",
    },
  ],
  education: {
    institution: "SRM Institute of Science and Technology, Ramapuram, Chennai",
    degree: "B.Tech, Computer Science and Engineering",
    period: "2024 – 2028",
    cgpa: "8.44 / 10",
    coursework: [
      "Data Structures & Algorithms",
      "Database Management Systems",
      "Operating Systems",
      "Object-Oriented Programming",
      "Artificial Intelligence",
      "Design & Analysis of Algorithms",
    ],
  },
};

export const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: "srm-note-finder",
    index: "01",
    title: "SRM Note Finder",
    subtitle: "Academic Resource Platform (1,000+ Active Users)",
    description:
      "Scaled a full-stack academic hub serving 1,000+ active students with unit-wise lecture notes, PYQs, and interactive GPA/attendance tools. Architected HTTP edge caching (stale-while-revalidate) and an in-memory query cache to deliver sub-30ms response times.",
    stack: [
      "React",
      "Vite",
      "Node.js",
      "Express",
      "MongoDB",
      "Socket.io",
      "JWT",
      "Vercel Edge CDN",
    ],
    year: "2025 – 2026",
    role: "Creator & Full-Stack Engineer",
    liveUrl: "https://srmnotefinder.vercel.app",
    githubUrl: "https://github.com/SSManikandaprabu/srm-note-finder-showcase",
    visualTheme: "srm",
    caseStudy: {
      overview:
        "Scaled a full-stack academic hub serving 1,000+ active students with unit-wise lecture notes, PYQs, and interactive GPA/attendance tools.",
      architecture: [
        "Scaled a full-stack academic hub serving 1,000+ active students with unit-wise lecture notes, PYQs, and interactive GPA/attendance tools.",
        "Architected HTTP edge caching (stale-while-revalidate) and an in-memory query cache to deliver sub-30ms response times.",
        "Built real-time Socket.io chat and a role-based admin portal secured with JWT authentication.",
      ],
      engineeringFocus:
        "Delivering sub-30ms query latency via HTTP edge caching and in-memory caching while sustaining real-time Socket.io collaboration.",
    },
  },
  {
    id: "careflow",
    index: "02",
    title: "CareFlow",
    subtitle: "Hospital Booking & Patient Queue System",
    description:
      "Engineered a clinical appointment and real-time patient queue platform with role-based workspaces for Patients, Doctors, and Admins, backed by PostgreSQL, Prisma ORM, and WebSocket room-call alerts.",
    stack: [
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Prisma",
      "Socket.io",
    ],
    year: "2026",
    role: "Full-Stack Engineer",
    liveUrl: "https://ssmanikandaprabu.github.io/careflow-hospital/",
    githubUrl: "https://github.com/SSManikandaprabu/careflow-hospital",
    visualTheme: "careflow",
    caseStudy: {
      overview:
        "Engineered a clinical appointment and real-time patient queue platform with role-based workspaces for Patients, Doctors, and Admins.",
      architecture: [
        "Engineered a clinical appointment and real-time patient queue platform with role-based workspaces for Patients, Doctors, and Admins.",
        "Designed PostgreSQL schemas via Prisma ORM for token issuance, wait-time estimation, and digital EHR entry.",
        "Implemented WebSocket room-call alerts via Socket.io to synchronize live queue state across clinical dashboards.",
      ],
      engineeringFocus:
        "Synchronizing live queue state and room-call alerts across clinical dashboards with strongly-typed Prisma schemas.",
    },
  },
  {
    id: "pdfly",
    index: "03",
    title: "PDFly",
    subtitle: "Privacy-First Local PDF Workspace",
    description:
      "Architected a 100% client-side PDF suite (merge, split, rotate, watermark, numbering) with zero server uploads, offloading compute-intensive processing to Web Workers and WebAssembly.",
    stack: [
      "JavaScript (ES6+)",
      "WebAssembly",
      "pdf-lib",
      "PDF.js",
      "Web Workers",
      "Canvas API",
      "Tailwind CSS",
    ],
    year: "2026",
    role: "Systems & Frontend Engineer",
    liveUrl: "https://pdfly-five.vercel.app",
    githubUrl: "https://github.com/SSManikandaprabu/pdfly",
    visualTheme: "pdfly",
    caseStudy: {
      overview:
        "Architected a 100% client-side PDF suite (merge, split, rotate, watermark, numbering) with zero server uploads.",
      architecture: [
        "Architected a 100% client-side PDF suite (merge, split, rotate, watermark, numbering) with zero server uploads.",
        "Offloaded compute-intensive rendering and document processing to Web Workers and WebAssembly to maintain UI responsiveness.",
        "Implemented 128-bit RC4 encryption, digital signature stamping, and iterative raster compression targeting 50KB–1MB upload limits.",
      ],
      engineeringFocus:
        "Keeping the browser UI responsive under heavy PDF manipulation through Web Workers, WebAssembly, and iterative raster compression.",
    },
  },
  {
    id: "mavora",
    index: "04",
    title: "MAVORA",
    subtitle: "3D Interactive Storefront & Direct UPI Engine",
    description:
      "Built an interactive 3D digital storefront featuring Three.js chocolate physics, liquid-gold WebGL shaders, and 60 FPS animations, paired with MAVORA PAY—a 0%-fee Direct UPI engine.",
    stack: [
      "React 19",
      "Three.js",
      "React Three Fiber",
      "WebGL",
      "Tailwind CSS",
      "Node.js",
      "SQLite WAL",
    ],
    year: "2026",
    role: "Creative & Full-Stack Lead",
    liveUrl: "https://mavora-luxury-chocolate.vercel.app",
    githubUrl: "https://github.com/SSManikandaprabu/mavora-luxury-chocolate",
    visualTheme: "mavora",
    caseStudy: {
      overview:
        "Built an interactive 3D digital storefront featuring Three.js chocolate physics, liquid-gold WebGL shaders, and 60 FPS animations.",
      architecture: [
        "Built an interactive 3D digital storefront featuring Three.js chocolate physics, liquid-gold WebGL shaders, and 60 FPS animations.",
        "Engineered MAVORA PAY, a 0%-fee Direct UPI engine with dynamic vector QR generation, mobile deep links, and automated Server-Sent Events (SSE) bank alert reconciliation backed by SQLite WAL.",
      ],
      engineeringFocus:
        "Pairing 60 FPS WebGL shader rendering with a zero-fee Direct UPI payment reconciliation pipeline.",
    },
  },
];

export const ARCHIVE_PROJECTS: ArchiveProject[] = [
  {
    id: "pdfly",
    title: "PDFly",
    category: "Client-Side Systems",
    summary:
      "100% in-browser privacy-first PDF workspace (merge, split, RC4 encryption, iterative compression) with zero server uploads.",
    stack: ["JavaScript", "WebAssembly", "pdf-lib", "PDF.js", "Web Workers"],
    liveUrl: "https://pdfly-five.vercel.app",
    githubUrl: "https://github.com/SSManikandaprabu/pdfly",
  },
  {
    id: "certchain",
    title: "CertChain",
    category: "Blockchain Verification",
    summary:
      "Credentialing registry using SHA-256 hashes, per-batch Merkle trees, and Solidity smart contracts on Polygon.",
    stack: ["Solidity", "Next.js", "TypeScript", "Polygon", "Web Crypto API"],
    liveUrl: "https://certchain-six.vercel.app/",
    githubUrl: "https://github.com/SSManikandaprabu/certchain",
  },
  {
    id: "tuition-desk",
    title: "Tuition Desk",
    category: "Offline-First PWA",
    summary:
      "12-module home tuition manager with daily attendance, fee ledgers, atomic receipts, and dual SQLite/Supabase sync.",
    stack: ["React 18", "Node.js", "Express", "SQLite", "Supabase", "PWA"],
    liveUrl: "https://tuition-desk-mom.vercel.app",
    isPrivateRepo: true,
  },
  {
    id: "careflow",
    title: "CareFlow",
    category: "Clinical Real-Time",
    summary:
      "Hospital booking and live patient queue system with WebSocket room-call alerts and digital EHR/prescriptions.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Socket.io"],
    liveUrl: "https://ssmanikandaprabu.github.io/careflow-hospital/",
    githubUrl: "https://github.com/SSManikandaprabu/careflow-hospital",
  },
  {
    id: "harvestai",
    title: "HarvestAI",
    category: "Applied Computer Vision",
    summary:
      "Fruit maturity classifier (Unripe, Ripe, Overripe) achieving 96.0% test accuracy (0.959 macro F1) on 450 held-out images.",
    stack: ["Python", "TensorFlow", "Keras", "MobileNetV2", "Flask"],
    liveUrl: "https://harvestai-fruit-maturity-classification.onrender.com",
    githubUrl:
      "https://github.com/SSManikandaprabu/HarvestAI-Fruit-Maturity-Classification",
  },
];

export const EXPERTISE_DOMAINS: ExpertiseDomain[] = [
  {
    id: "frontend",
    label: "Frontend & Real-Time",
    index: "01",
    statement:
      "Component architectures, strict type safety, client-side runtimes, and real-time collaborative precision across every viewport.",
    technologies: [
      { name: "React & Next.js", role: "Interactive UI architecture & SSR/concurrent rendering" },
      { name: "TypeScript & JS", role: "End-to-end type safety, ES6+ & browser APIs" },
      { name: "Tailwind CSS", role: "Architectural layouts, editorial typography & fluid motion" },
      { name: "Socket.io", role: "Real-time bidirectional chat & live queue sync" },
      { name: "WebAssembly & Workers", role: "Off-main-thread rendering & client-side PDF suites" },
    ],
  },
  {
    id: "backend",
    label: "Backend & Databases",
    index: "02",
    statement:
      "Enterprise backend services, clean API contracts, real-time event streams, and relational/NoSQL persistence.",
    technologies: [
      { name: "Spring Boot & JDBC", role: "Enterprise Java backend services & RESTful APIs" },
      { name: "Node.js & Express", role: "High-concurrency event-driven services & auth" },
      { name: "PostgreSQL & MySQL", role: "Relational schema design, indexing & transactions" },
      { name: "MongoDB & SQLite", role: "Document storage, WAL mode & edge-cached queries" },
      { name: "Prisma & REST APIs", role: "Strongly-typed ORM modeling & API contracts" },
    ],
  },
  {
    id: "programming",
    label: "Languages",
    index: "03",
    statement:
      "Core computer science fundamentals across object-oriented systems, algorithmic problem solving, and smart contracts.",
    technologies: [
      { name: "Java", role: "Core Java, OOP, JDBC & Spring Boot systems" },
      { name: "Python", role: "ML pipelines, Flask services & data analysis" },
      { name: "SQL", role: "Relational modeling, indexing & query optimization" },
      { name: "C / C++", role: "DSA, operating systems & low-level fundamentals" },
      { name: "Solidity", role: "Polygon smart contracts & Merkle credentialing" },
    ],
  },
  {
    id: "creative",
    label: "Creative Technology",
    index: "04",
    statement:
      "Bridging engineering and visual direction with real-time 3D scenes, physically-based materials, and choreographed motion.",
    technologies: [
      { name: "Three.js", role: "WebGL scenes, shaders & custom lighting rigs" },
      { name: "React Three Fiber", role: "Declarative 3D canvas & physics scenes" },
      { name: "GSAP & Framer Motion", role: "Timeline choreography & scroll-linked motion" },
    ],
  },
  {
    id: "ai",
    label: "AI / ML & Tools",
    index: "05",
    statement:
      "Turning machine learning models, cloud tooling, and data pipelines into practical, deployed web products.",
    technologies: [
      { name: "TensorFlow / Keras", role: "Transfer learning, MobileNetV2 & computer vision" },
      { name: "Scikit-learn", role: "Model evaluation, metrics & classification pipelines" },
      { name: "Pandas & NumPy", role: "Data preprocessing, analysis & feature engineering" },
      { name: "Git, Vercel & Render", role: "CI/CD deployment, edge CDN & cloud hosting" },
      { name: "AWS (Dev Assoc. prep)", role: "IAM, serverless architecture & cloud patterns" },
    ],
  },
];

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: "infotact",
    period: "Nov 2026",
    kind: "Experience",
    title: "Java Development Intern (Associate L1)",
    organization: "Infotact Solutions",
    location: "Remote",
    summary:
      "Developing enterprise backend services and RESTful APIs using Core Java, OOP, JDBC, and Spring Boot; implementing MySQL/PostgreSQL persistence layers while participating in debugging, code reviews, and industry SDLC practices.",
  },
  {
    id: "teal",
    period: "1 – 15 Jul 2026",
    kind: "Experience",
    title: "Digital & Automation Intern",
    organization: "Titan Engineering & Automation Limited (TEAL)",
    location: "Hosur",
    summary:
      "Worked with the Digital & Automation team on HDL/HMI programming, industrial automation workflows, and shop-floor hardware interfaces.",
  },
  {
    id: "nvidia-jetson",
    period: "Jul 2026",
    kind: "Certification",
    title: "Getting Started with AI on Jetson Nano",
    organization: "NVIDIA",
    summary: "Edge AI inference and embedded computer vision fundamentals.",
  },
  {
    id: "titan-iscm",
    period: "15 – 27 Jun 2026",
    kind: "Experience",
    title: "Digital Domain Intern, ISCM",
    organization: "Titan Company Limited (Watches Division)",
    location: "Hosur",
    summary:
      "Supported data organization and reporting across integrated supply-chain management, inventory, and planning.",
  },
  {
    id: "aws-prep",
    period: "Jun 2026",
    kind: "Certification",
    title: "AWS Certified Developer – Associate (Cert Prep)",
    organization: "LinkedIn Learning",
    summary: "Cloud deployment patterns, IAM, and serverless architecture.",
  },
  {
    id: "growfinix",
    period: "17 May – 17 Jun 2026",
    kind: "Experience",
    title: "Full-Stack Development Intern (Virtual)",
    organization: "Growfinix Technology",
    location: "Remote",
    summary:
      "Applied frontend and backend engineering principles across project-based full-stack deliverables.",
  },
  {
    id: "python-ds-cognitive",
    period: "May – Jun 2026",
    kind: "Certification",
    title: "Python for Data Science & Data Analysis",
    organization: "LinkedIn Learning & Cognitive Class",
    summary:
      "Completed Python for Data Science and ML (Part 1) and Data Analysis with Python.",
  },
  {
    id: "nptel-os",
    period: "Jul 2025",
    kind: "Certification",
    title: "Introduction to Operating Systems",
    organization: "NPTEL, IIT Madras",
    summary: "Systems programming, concurrency, scheduling, and memory management.",
  },
  {
    id: "hest-tata",
    period: "2025",
    kind: "Recognition",
    title: "Campus Delegate, HEST 2025 & Tata Crucible Prelims",
    organization: "Ministry of IT, Govt. of India / Tata Group",
    summary:
      "Selected Campus Delegate for HEST 2025 (Digital India) and participant in Tata Crucible Campus Quiz 2025 (Prelims Level 1).",
  },
  {
    id: "srm-btech",
    period: "2024 – 2028",
    kind: "Education",
    title: "B.Tech, Computer Science and Engineering",
    organization: "SRM Institute of Science and Technology, Ramapuram",
    location: "Chennai",
    summary:
      "Third-year undergraduate maintaining a CGPA of 8.44 / 10 across DSA, DBMS, Operating Systems, OOP, and AI.",
  },
];
