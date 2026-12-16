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
  visualTheme: "mavora" | "synapse" | "ecotwin" | "srm";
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
  name: "S. S. MANIKANDA PRABU",
  displayName: "S. S. Manikanda Prabu",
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
    id: "mavora",
    index: "01",
    title: "MAVORA",
    subtitle: "3D Luxury Commerce Flagship",
    description:
      "3D luxury chocolate commerce experience engineered with real-time WebGL shaders, sculpted product physics, and a direct zero-fee UPI checkout architecture.",
    stack: ["React", "Three.js", "TypeScript", "Node.js", "WebGL", "SQLite WAL"],
    year: "2026",
    role: "Creative & Full-Stack Lead",
    liveUrl: "https://mavora-luxury-chocolate.vercel.app",
    githubUrl: "https://github.com/SSManikandaprabu/mavora-luxury-chocolate",
    visualTheme: "mavora",
    caseStudy: {
      overview:
        "MAVORA reimagines artisanal chocolate retail as an editorial 3D flagship—pairing tactile Three.js chocolate physics and liquid-gold shader accents with a low-latency direct UPI payment engine.",
      architecture: [
        "Interactive React Three Fiber product stage with physically-based cocoa & gold-leaf materials.",
        "Server-Sent Events (SSE) reconciliation pipeline for real-time direct UPI order confirmation.",
        "SQLite WAL persistence layer paired with a responsive, editorial storefront UI.",
      ],
      engineeringFocus:
        "Balancing high-frame-rate WebGL reflections and shader fidelity with fast first-contentful paint and seamless mobile commerce flows.",
    },
  },
  {
    id: "synapse",
    index: "02",
    title: "SYNAPSE",
    subtitle: "Applied Intelligence Platform",
    description:
      "AI-powered full-stack application designed for structured reasoning, real-time synthesis, and responsive human-in-the-loop workflows.",
    stack: ["React", "TypeScript", "Node.js", "Python", "REST APIs", "AI Integrations"],
    year: "2026",
    role: "Full-Stack & AI Engineer",
    visualTheme: "synapse",
    caseStudy: {
      overview:
        "SYNAPSE bridges full-stack web engineering with applied AI inference—transforming unstructured inputs into actionable, verifiable outputs inside a clean, distraction-free workspace.",
      architecture: [
        "Typed React + TypeScript client with streaming state updates and keyboard-first navigation.",
        "Node.js orchestration layer coordinating Python inference endpoints and structured validation.",
        "Modular prompt/context pipeline built for predictable latency and clear provenance.",
      ],
      engineeringFocus:
        "Designing an AI interface that feels calm, deterministic, and responsive—never overwhelming the user with raw model noise.",
    },
  },
  {
    id: "ecotwin",
    index: "03",
    title: "ECOTWIN",
    subtitle: "Environmental Spatial Simulation",
    description:
      "Climate intelligence and digital twin platform combining real-time spatial visualization, environmental telemetry, and predictive modeling.",
    stack: ["React", "Three.js", "TypeScript", "Python", "Data Visualization"],
    year: "2026",
    role: "3D & Systems Architect",
    visualTheme: "ecotwin",
    caseStudy: {
      overview:
        "ECOTWIN models environmental indicators in an interactive spatial twin—allowing researchers and planners to inspect climate scenarios, regional telemetry, and projected shifts in real time.",
      architecture: [
        "3D spatial viewport rendering terrain/atmospheric layers with interactive camera inspection.",
        "Python data processing pipeline normalizing multi-source climate metrics for live visualization.",
        "Composable telemetry panels with clear comparative baselines and scenario controls.",
      ],
      engineeringFocus:
        "Making dense environmental datasets immediately legible through spatial hierarchy, restrained color coding, and smooth 60fps camera transitions.",
    },
  },
  {
    id: "srm-note-finder",
    index: "04",
    title: "SRM NOTE FINDER",
    subtitle: "Academic Discovery Ecosystem",
    description:
      "University resource discovery platform serving 1,000+ active students with unit-wise lecture notes, past question papers, GPA calculators, and moderated real-time chat.",
    stack: ["React", "Vite", "Node.js", "Express", "MongoDB", "Socket.io", "JWT"],
    year: "2025 – 2026",
    role: "Creator & Full-Stack Engineer",
    liveUrl: "https://srm-note-finder.vercel.app",
    githubUrl: "https://github.com/SSManikandaprabu/srm-note-finder",
    visualTheme: "srm",
    caseStudy: {
      overview:
        "Built to eliminate fragmented WhatsApp/Drive file hunting across campus, SRM Note Finder centralizes semester- and unit-wise academic materials into a fast, verified student hub.",
      architecture: [
        "JWT-authenticated REST API backed by MongoDB for structured subject, unit, and PYQ indexing.",
        "Real-time Socket.io community and private messaging with moderation controls and admin portal.",
        "Integrated SGPA/CGPA calculators and PDF verification workflows deployed via Vercel Edge CDN.",
      ],
      engineeringFocus:
        "Sustaining reliable performance for 1,000+ active students with instant search filtering and clean mobile usability during exam weeks.",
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
    label: "Frontend",
    index: "01",
    statement:
      "Component architectures, strict type safety, editorial typography, and responsive precision across every viewport.",
    technologies: [
      { name: "React", role: "Interactive UI architecture & concurrent rendering" },
      { name: "JavaScript", role: "ES6+ runtime, Web Workers & browser APIs" },
      { name: "TypeScript", role: "End-to-end type safety & domain modeling" },
      { name: "HTML", role: "Semantic markup & WCAG accessibility foundations" },
      { name: "CSS", role: "Architectural layouts, Tailwind & fluid motion" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    index: "02",
    statement:
      "Resilient server runtimes, clean API contracts, real-time event streams, and pragmatic data persistence.",
    technologies: [
      { name: "Node.js", role: "High-concurrency event-driven services" },
      { name: "Express", role: "Modular middleware, auth & service routing" },
      { name: "REST APIs", role: "Predictable resource design & validation" },
    ],
  },
  {
    id: "programming",
    label: "Programming",
    index: "03",
    statement:
      "Core computer science fundamentals in object-oriented design, algorithmic problem solving, and relational data.",
    technologies: [
      { name: "Java", role: "Object-oriented systems & backend engineering" },
      { name: "Python", role: "ML pipelines, Flask services & automation" },
      { name: "SQL", role: "Relational schema design, indexing & queries" },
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
      { name: "GSAP", role: "Timeline choreography & scroll-linked motion" },
    ],
  },
  {
    id: "ai",
    label: "AI",
    index: "05",
    statement:
      "Turning machine learning models and data pipelines into practical, human-centered web products.",
    technologies: [
      { name: "Machine Learning", role: "Transfer learning, evaluation & classification" },
      { name: "AI integrations", role: "Streaming inference & full-stack orchestration" },
      { name: "Data Visualization", role: "Clear spatial & analytical telemetry" },
    ],
  },
];

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: "infotact",
    period: "Nov 2026 – Feb 2027",
    kind: "Experience",
    title: "Java Development Intern (Associate L1)",
    organization: "Infotact Solutions",
    location: "Remote",
    summary:
      "Incoming Associate L1 intern focused on Java backend engineering and production software workflows.",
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
