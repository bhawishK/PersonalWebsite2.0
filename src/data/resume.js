// Single source of truth for the site content. Mirrors the resume PDF
// (public/pdfs/Resume.pdf) section by section.

export const PROFILE = {
  name: "Bhawish Kumar",
  headline: "Computer Science @ HKBU",
  location: "Hong Kong SAR",
  email: "bhawishkumar000@gmail.com",
  github: "https://github.com/bhawishK",
  githubHandle: "bhawishK",
  linkedin: "https://www.linkedin.com/in/bhawishkumar/",
  linkedinHandle: "bhawishkumar",
  resumePdf: "/pdfs/Resume.pdf",
  photo: "munSpeech",
  summary:
    "I'm final year computer science student with a minor in information systems. I didn't choose Computer Science bur rather it choose me. Growing up, I spent countless hours playing video games until one day, curiosity took over: How do I build my own? Since that, I have been learning to program, design and improving my skills with the mindset that something I build might help someone or entertain them! ",
  interests: [
    "Virtual Reality & Augmented Reality",
    "Multimodal Artificial Intelligence",
    "Software design & development",
    "Distributed & cloud systems",
  ],
  stats: [
    { label: "cGPA", value: "3.59", color: "sun" },
    { label: "Publications", value: "2", color: "azure" },
    { label: "Competition awards", value: "3", color: "mint" },
    { label: "Workshops led", value: "11", color: "bubble" },
  ],
};

export const EDUCATION = [
  {
    school: "Hong Kong Baptist University",
    location: "Hong Kong",
    degree: "B.Sc. (Hons) in Computer Science",
    gpaLabel: "cGPA",
    gpa: "3.59",
    dates: "Aug 2023 – Expected 2027",
    concentration: "Computing and Software Technologies",
    honors: [
      "Full Scholarship for Overseas Applicants",
      "Outstanding Student Leadership Award",
      "Outstanding Student Performance Award",
    ],
    supervisor: {
      label: "Supervisor",
      name: "Martin Man Ting Choy",
      href: "https://www.comp.hkbu.edu.hk/v1/?page=profile&id=mtchoy",
    },
    kind: "Degree",
    color: "azure",
  },
  {
    school: "Beijing Normal–Hong Kong Baptist University",
    location: "Zhuhai, China",
    degree: "Extended Study Programme",
    gpaLabel: "GPA",
    gpa: "3.60",
    dates: "Feb 2025 – Jun 2025",
    honors: [
      "Exchange Scholarship"
    ],
    kind: "Exchange",
    color: "mint",
  },
  {
    school: "London School of Economics",
    location: "London, UK",
    degree: "Entrepreneurship Bootcamp",
    dates: "Jun 2026",
    honors: ["Best Pitch Award"],
    kind: "Bootcamp",
    color: "coral",
  },
];

export const PUBLICATIONS = [
  {
    authors: [
      "Muhammad Ahmad Nadeem*",
      "Luka Turmanidze*",
      "Bhawish Kumar*",
      "Habibul Bashar*",
      "Martin M. T. Choy",
      "Kam Kong Cheng",
    ],
    title: "Grounding Vision–Language Models for Target Localization",
    venue: "IEEE MetaCom 2026",
    status: "In press",
    note: "* Equal contribution",
    project: "vision-language-grounding",
    color: "grape",
  },
  {
    authors: ["Simon Ho Wang", "Bhawish Kumar"],
    title:
      "Bridging gaps in student engagement: Innovative data governance in Language Centre administration",
    venue:
      "Engagement in the Digital Age: International Conference on Language Teaching and Learning, p. 139, 2024",
    status: "Conference abstract",
    color: "tangerine",
  },
];

export const EXPERIENCE = [
  {
    org: "IPv4 Superhub Limited",
    location: "Tsim Sha Tsui, Hong Kong",
    role: "Full Stack Developer Intern",
    dates: "Jun 2025 – Present",
    current: true,
    bullets: [
      "Implemented event-driven payment workflows integrating Stripe invoice and WebSocket-based payment-completion updates across backend and customer interfaces.",
      "Developed multi-factor authentication and role-based authorization, including employee permissions and method-level access controls improving system security by 30%.",
      "Addressed duplicate-charge behavior, and refactored authentication and transaction components to separate responsibilities and validate inputs.",
    ],
    color: "coral",
  },
  {
    org: "Language Centre, Hong Kong Baptist University",
    location: "Hong Kong",
    role: "Student Assistant",
    dates: "Sep 2024 – Jan 2025",
    bullets: [
      "Organized generative AI workshops for 50+ students for AI-assisted language learning.",
      "Collaborated on development of an in-house chatbot serving 100+ users.",
    ],
    color: "azure",
  },
  {
    org: "Language Centre, Hong Kong Baptist University",
    location: "Hong Kong",
    role: "Software Developer Intern",
    dates: "Jun 2024 – Aug 2024",
    bullets: [
      "Debugged full-stack link-shortening application and devised new interface designs in Figma, reducing bugs by 30%.",
      "Developed Python scripts to clean, transform, and organize Excel-based academic records, automating repetitive preparation tasks and reducing manual effort in preparing data for subsequent use.",
    ],
    color: "mint",
  },
];

// `details` (long-form paragraphs) and `gallery` are placeholders to be filled in.
// Gallery items: { media: "<key from MEDIA>", caption?: "..." }
export const PROJECTS = [
  {
    slug: "vision-language-grounding",
    title: "Grounding Vision–Language Models for Target Localization",
    tech: ["Python", "YOLO26x", "Qwen3-VL-8B", "NVIDIA Isaac Sim", "ROS 2"],
    category: "Research",
    bullets: [
      "A fine-tuned 34-class YOLO26x detector scans all six camera views, with an additional zoom pass for small objects.",
      "Qwen3-VL-8B parses each request into a structured query. A LoRA-adapted selector picks from numbered target and landmark pairs ranked by geometry, with deterministic checks on the result.",
      "Calibrated camera rays convert the selected image points into 3D world coordinates. The system uses a flat ground plane when a camera pose falls outside the calibrated site.",
    ],
    summary: "Team roBUst’s offline system turns natural-language requests into 3D coordinates for objects and search-and-rescue targets across six simulated campus cameras.",
    metric: "MARC Excellence Award (2nd Prize)",
    highlight: "Highest Stage 1 score · IEEE MetaCom 2026",
    cover: "cameraPerception",
    details: [
      "In Stage 1 of the Meta-Sejong AI Robotics Challenge (MARC) 2026, the agent had to interpret requests such as finding a mug left near an outdoor table. It used six fixed CCTV views in an NVIDIA Isaac Sim digital twin to locate both the requested object and its reference landmark, entirely offline.",
      "I contributed to Qwen-based candidate verification and its inference integration, including output validation and deterministic fallbacks. I also worked on person selection, using scene and landmark evidence to refine detections while keeping all detected people eligible under a limited crop budget.",
      "The final system averaged 87.25 ± 0.71 across 10 cold starts of the 33 public practice rounds. Its 95th-percentile simulation time was 4.00 seconds against a 30-second limit. In the held-out projection evaluation, the calibrated surface reduced median target error from 0.45 m to 0.07 m compared with a flat ground plane.",
    ],
    gallery: [],
    links: {
      github: "https://github.com/hkbu-robust/marc-2026",
      paper: "https://github.com/hkbu-robust/marc-2026/blob/main/paper/MARC2026_Grounding_VLMs.pdf",
      videos: "https://github.com/hkbu-robust/marc-2026#demo-videos",
    },
    color: "grape",
  },
  {
    slug: "three-kingdoms-engine",
    title: "War of the Three Kingdoms Game Engine",
    tech: ["Kotlin", "Object-Oriented Design"],
    category: "Game",
    bullets: [
      "Designed and implemented object-oriented design patterns using Kotlin to establish game rules & mechanics.",
      "Created design patterns like Strategy and State, enabling interaction & gameplay strategies within the engine.",
    ],
    summary: "A hidden-role card battle whose rules live in Factory, Command, Strategy, and State.",
    cover: "threeKingdoms",
    details: [
      "War of the Three Kingdoms is a Kotlin console simulation of a hidden-role card battle. Four to eight players sit as Lord, Loyalist, Rebel, or Spy. They draw from a shuffled deck of Attack, Dodge, Peach, delayed spells, Duel, and equipment, then play until the Lord side, the Rebels, or the Spy wins. What you see is a text log: setup, cards created, skills, judgments, attacks, and the result.",
      "The deck does not know the concrete card classes. CardFactory builds each card from a separate deck configuration, and general factories do the same for players. Skills observe game events, and the Spy watches the Lord. Lightning, Acedia, and Duel are commands that resolve either immediately or at judgment time. Each role carries a Strategy that chooses whom to attack. Circular seating, attack range, and horse equipment decide whether that target is actually in reach.",
      "Health is a State, not a flag buried in the turn loop. Liu Bei plays differently once he drops below the health threshold, then returns to the healthy behavior when he recovers. The same split — Factory for creation, Observer for reactions, Command for effects, Strategy for targets, State for condition — is what keeps a rules-heavy card game from collapsing into one class.",
    ],
    gallery: [
      { media: "tkSetup", caption: "Setup · Cao Cao enters" },
      { media: "tkCardFactory", caption: "Card factory building the deck" },
      { media: "tkAttack", caption: "Sima Yi attacks Lord Liu Bei" },
      { media: "tkDodge", caption: "Attack, then dodge" },
      { media: "tkDuel", caption: "Duel" },
      { media: "tkDistance", caption: "Distance and horses" },
      { media: "tkEntourage", caption: "Entourage" },
      { media: "tkSkills", caption: "Skills" },
      { media: "tkStrategy", caption: "A role picks its target" },
      { media: "tkState", caption: "Health state and judgment" },
      { media: "tkUmlEngine", caption: "Game engine", wide: true },
      { media: "tkUmlFactory", caption: "Card factory and deck", wide: true },
      { media: "tkUmlCommand", caption: "Command-based card effects", wide: true },
      { media: "tkUmlStrategy", caption: "Role strategies", wide: true },
      { media: "tkUmlSkills", caption: "Skills", wide: true },
      { media: "tkUmlState", caption: "Healthy and unhealthy states", wide: true },
    ],
    links: { github: "https://github.com/bhawishK/War-of-Three-Kingdoms-Game-Engine" },
    color: "coral",
  },
  {
    slug: "multithreaded-chat-server",
    title: "Multithreaded Chat Server",
    tech: ["C++", "Winsock", "Python", "PyQt5"],
    category: "Systems",
    bullets: [
      "Collaborated on multithreaded C++ chat server with XOR-based encryption, supporting real-time & group messaging.",
      "Designed & implemented Python GUI client enabling user friendly experience & navigation.",
    ],
    summary: "Real-time and group messaging over a multithreaded, encrypted C++ server with a PyQt5 client.",
    cover: "chatServer",
    details: [
      "A C++ server and a Python client talk over TCP. Messages are XOR-encrypted and hex-encoded before they leave the socket. From the PyQt5 window you can direct-message someone with /msg, create a group, and send into that group. The server keeps the live user list and the group list in step while people connect and disconnect.",
      "Each connection runs on its own thread through WinSock. Mutexes guard the shared maps so one client’s login cannot race another client’s group update. An earlier console client is still in the repository as the first prototype. The GUI client is the one in the demo.",
    ],
    video: "https://youtu.be/YYSP43V1WGY",
    gallery: [],
    links: { github: "https://github.com/bhawishK/Chat-Server" },
    color: "azure",
  },
  {
    slug: "food-delivery-microservices",
    title: "Food Delivery Microservices",
    tech: ["Java", "Spring Boot", "Eureka", "Docker"],
    category: "Backend",
    bullets: [
      "Microservices-based food delivery system with authentication, order tracking, restaurant management & deployment.",
    ],
    summary: "Spring Boot microservices for authentication, order tracking and restaurant management.",
    cover: "foodDelivery",
    details: [
      "Food Delivery is a full-stack platform split so each part can be deployed, scaled, and replaced on its own. The services do not call hard-coded addresses. They register with Netflix Eureka and find each other through that registry. Every service ships in its own Docker image.",
      "Four services sit behind a Next.js client. Restaurant Listing is where you browse and add restaurants. Food Catalogue owns each menu: items, availability, and price. Order creates an order and keeps it. User handles signup, login, and who placed the order. When an order is placed, Order asks the others to verify the restaurant, fetch items and prices, and validate the user.",
      "The client covers the path a person actually takes: create an account, sign in, browse restaurants, open a menu, and order. Building it meant drawing those boundaries first, then wiring discovery, containerizing each service, and keeping persistence behind JPA so a service can use the database that fits it without the others knowing.",
    ],
    gallery: [
      { media: "foodHome", caption: "All restaurants", wide: true },
      { media: "foodRestaurant", caption: "A restaurant", wide: true },
      { media: "foodCreate", caption: "Create a restaurant" },
      { media: "foodSignup", caption: "Sign up" },
      { media: "foodSignin", caption: "Sign in" },
      { media: "foodArchitecture", caption: "Four services, one Eureka registry", wide: true },
    ],
    links: { github: "https://github.com/bhawishK/Food-Delivery-Application-Microservices" },
    color: "tangerine",
  },
  {
    slug: "keystroke-pi",
    title: "Keystroke Pi",
    tech: ["Python", "Pygame", "llama.cpp", "SmolLM2", "Raspberry Pi"],
    category: "Installation",
    bullets: [
      "Collaborated on interactive Raspberry Pi installation program that challenges people to identify their own writing among nine lines of locally generated AI text.",
      "Added a local LLM engine (SmolLM2-360M on a llama.cpp server) that writes the nine lines from your recent typing, with no cloud inference, account, or API key.",
      "Kept the 60 FPS display independent of the model: a background worker refills bounded per-line buffers, and an online n-gram model fills any gap instantly, so a slow or failed model never stalls typing.",
    ],
    summary: "A cyberdeck that learns your typing and writes nine local-AI ghost lines beside your own.",
    cover: "keystrokePi",
    details: [
      "Keystroke Pi is a small cyberdeck: a 720 × 720 screen, a board of red tactile keys, and a camera, held in a frosted 3D-printed shell. Ten lines of serif text sit on the display. One line is yours. The other nine are ghosts. They type when you type, and the piece asks whether you can still pick out your own writing.",
      "The ghosts now write with a small language model that runs on the machine itself. SmolLM2-360M is served by llama.cpp on loopback, and nothing goes to the cloud. A background worker sends a short excerpt of what you have just written, along with that line's previous passage, and asks for a new standalone sentence. Each of the nine lines keeps its own small buffer of text. A round-robin scheduler refills whichever buffer runs low, with one request in flight at a time. Drawing never waits on HTTP. For every key you press, each line still types exactly one character, a moment behind you.",
      "Underneath sits the original engine: a character-level model of order three that learns your keys and your pauses as you type, with nothing pretrained. When a line has no AI text ready, the n-gram fills in immediately. When the model catches up, its sentence starts on a fresh word instead of breaking into the middle of one. If the server fails, the app backs off from one second to thirty and keeps typing. Backspace throws away AI text that was built on the old context. Holding Backspace for two seconds clears the lines, the queues, and the learned typing file. The language model's weights are never changed.",
      "The edges are explicit. A 360M model is chosen for speed, so it sometimes echoes its input or sounds like an assistant. Whether all nine lines can convincingly pass as human is an open question for a stronger model. On a desktop smoke test, nine lines displayed 670 AI characters against 5 fallback ones, with no request errors. Under injected slow and failing responses, typing lag stayed at 34 ms (p95). Thirteen tests cover fallback, recovery, stale results, and fair scheduling. Sustained performance on the Pi itself has not been measured yet.",
    ],
    gallery: [
      { media: "keystrokeInstall", caption: "Screen, red keys, camera" },
    ],
    links: { github: "https://github.com/bhawishK/Keystroke-pi" },
    color: "mint",
  },
  {
    slug: "library-management-android",
    title: "Library Management Android App",
    tech: ["Kotlin", "Jetpack Compose", "Ktor", "MVVM"],
    category: "Mobile App",
    bullets: [
      "Built an Android client in Kotlin and Jetpack Compose for logging in, browsing, searching, borrowing and returning books against an existing REST backend.",
      "Structured the app with MVVM, a singleton Ktor client for paginated, filtered and sorted API calls, and DataStore for JWT session persistence.",
      "Handled network and validation failures on every screen with inline retries and snackbars instead of crashes.",
    ],
    summary: "A Jetpack Compose client for browsing, searching and borrowing books from a REST API.",
    cover: "libraryMS",
    details: [
      "The app is a Material 3 Android client for an existing library backend. A bottom bar leads to Home, Search, Books and Profile. Home shows highlighted, latest, trending and hot shelves. Books is a paginated grid. Search adds full-text queries with sort and category filters. Each book opens a detail screen where you can borrow or return it.",
      "It follows MVVM. ViewModels hold Compose state, and every API call goes through one singleton Ktor client that wraps results in an ApiResult type. When you log in, the JWT and your profile are saved to DataStore. On the next launch, the app checks for that token and skips the login screen.",
      "Failure was treated as part of the design. If one shelf on Home fails, only that shelf shows an error and a retry, and the rest of the screen still loads. Search and the detail screens show errors as snackbars. The app was tested on a Pixel 9 and a Pixel Tablet emulator.",
    ],
    video: "https://youtu.be/mqiS0v5vF64",
    gallery: [
      { media: "libAuthFlow", caption: "Auth and navigation flow", wide: true },
    ],
    links: { github: "https://github.com/bhawishK/Library-Management-System-Project" },
    color: "bubble",
  },
  {
    slug: "foodbites",
    title: "FoodBites",
    tech: ["Next.js", "Tailwind CSS", "Prisma", "MySQL", "Google Maps API"],
    category: "Web App",
    bullets: [
      "Built a full-stack platform that lets restaurants, businesses and individuals list surplus food, and lets NGOs claim it in real time.",
      "Integrated Google Maps with proximity-based queries so claimants see donors within reach and can claim food in one tap.",
      "Designed a role-based MySQL schema through Prisma for donors, claimants and donation lifecycles: available, claimed and expiring.",
    ],
    summary: "Connects NGOs with food donors so surplus meals reach people instead of landfill.",
    metric: "Samsung Merit Award",
    cover: "fbHero",
    details: [
      "In Hong Kong, families struggle to afford a meal while restaurants and households throw away food that is still good to eat. FoodBites closes that gap. Donors post what they have, with quantity, pickup or delivery, and a deadline. NGOs and other claimants see it on a live map and claim it before it expires.",
      "The claimant dashboard centres on a Google Maps view of donors within a chosen radius. Below it, donations are grouped by urgency (expired, soon, today) and can be sorted by distance. Donors get their own view of past donations and which of them were claimed. The hardest part was the schema. It had to handle several user roles and a donation that changes state over time without becoming rigid.",
      "FoodBites started as our first hackathon project, built end to end in a very short window. It later won a Merit Award at Samsung Solve for Tomorrow for its alignment with UN SDG 2 (Zero Hunger), SDG 12 (Responsible Consumption and Production) and SDG 17 (Partnerships for the Goals).",
    ],
    gallery: [
      { media: "fbMap", caption: "See food near you", wide: true },
      { media: "fbClaimant", caption: "Claimant dashboard" },
      { media: "fbDonations", caption: "Donor history" },
    ],
    links: { github: "https://github.com/bhawishK/FoodBites" },
    color: "leaf",
  },
];

export const ACHIEVEMENTS = [
  {
    title: "Best Pitch Award",
    where: "London School of Economics",
    date: "Aug 2026",
    description:
      "Developed blockchain-based invoice financing, supporting invoice verification, tokenization, and smart-contract integration to connect SMEs with investors.",
    media: "lse",
    color: "sun",
  },
  {
    title: "Young Creative Entrepreneur",
     where: "Hong Kong Baptist University",
    date: "Sept 2026",
    description:
      "Won prototype funding for ArtDeck Kit, a cyberdeck for interactive media art combining hardware & software.",
    media: "yceAward",
    color: "bubble",
  },
  {
    title: "Merit Award",
    where: "Samsung Hong Kong",
    date: "April 2026",
    description:
      "Won merit recognition for building a food redistribution platform aligned with UN SDG 2: Zero Hunger.",
    media: "samsungAward",
    color: "leaf",
  },
];

// Each initiative can hold as many images as needed: { media, caption }
export const LEADERSHIP = [
  {
    org: "HKBU Coding Club",
    role: "Founder & President",
    dates: "Jul 2025 – Jun 2026",
    color: "bubble",
    bullets: [
      "Organized HKBU's first student-led hackathon, leading a team of 8 executive members across partnerships, branding, finance, and operations.",
      "Launched 11 technical workshops for 100+ participants from non-technical backgrounds.",
    ],
    stats: [
      { label: "First student-led hackathon", value: "#1" },
      { label: "Executive members", value: "8" },
      { label: "Technical workshops", value: "11" },
      { label: "Participants", value: "100+" },
    ],
    initiatives: [
      {
        title: "BUHack: HKBU's First Student-Led Hackathon",
        description:
          "From zero to a full hackathon: partnerships, branding, finance and operations run by an 8-person executive team.",
        color: "coral",
        images: [{ media: "buhackClosing", caption: "BUHack closing ceremony" }],
      },
      {
        title: "Technical Workshop Series",
        description:
          "11 hands-on workshops that took 100+ participants from non-technical backgrounds to their first working project.",
        color: "azure",
        images: [
          { media: "workshopHtmlCss", caption: "Session 1 · HTML & CSS" },
          { media: "workshopBootstrap", caption: "Session 2 · Bootstrap & Gen-AI" },
          { media: "workshopJs1", caption: "Session 3 · JS Essentials 1" },
          { media: "workshopJs2", caption: "Session 4 · JS Essentials 2" },
        ],
      },
    ],
  },
  {
    org: "Harvard World Model United Nations",
    role: "Delegate · Hong Kong Baptist University",
    dates: "2024 – 2025",
    color: "grape",
    bullets: [
      "Examined the socio-political challenges of mining practices in the Democratic Republic of Congo and presented technology-related policy solutions.",
    ],
    initiatives: [
      {
        title: "Harvard WMUN",
        description: "Representing HKBU on the international stage.",
        color: "grape",
        images: [
          { media: "hwmunManilaSpeech", caption: "Speaking in committee" },
          { media: "hwmunManilaCollab", caption: "Collaborating with delegates" },
          { media: "hwmunTaipei", caption: "HWMUN" },
          { media: "hwmunTaipeiGroup", caption: "With the delegation" },
        ],
      },
    ],
  },
];

export const SKILLS = [
  {
    group: "Languages",
    items: ["Java", "Kotlin", "Swift", "Python", "C/C++", "JavaScript", "TypeScript", "HTML", "CSS"],
    color: "coral",
  },
  {
    group: "Frameworks",
    items: ["Spring Boot", "Expo", "React.js", "React Native", "Next.js", "Express.js", "Tailwind CSS"],
    color: "azure",
  },
  {
    group: "Developer Tools",
    items: ["Git", "Postman", "Docker", "Linux", "AWS", "Alibaba Cloud", "MySQL", "MongoDB", "Kubernetes"],
    color: "mint",
  },
  {
    group: "Natural Languages",
    items: ["English", "Urdu", "Hindi", "Sindhi"],
    color: "sun",
  },
];

export const STUDY_NOTES = [
  {
    subject: "Backend",
    topic: "Spring Boot Basics",
    summary: "A beginner's guide to Spring Boot. Start here if you've never built a backend before.",
    level: 1,
    updatedAt: "Jul 2025",
    pdf: "/pdfs/SpringBoot_basics.pdf",
    color: "mint",
  },
  {
    subject: "Databases",
    topic: "All SQL",
    summary: "The important SQL in one place, useful for database courses and your first backend project.",
    level: 1,
    updatedAt: "Sept 2025",
    pdf: "/pdfs/ALLSQL.pdf",
    color: "sun",
  },
  {
    subject: "Backend",
    topic: "Spring Boot Microservices",
    summary: "The next step once a single service feels easy: the microservice patterns used in enterprise full stack development.",
    level: 2,
    updatedAt: "Aug 2025",
    pdf: "/pdfs/SpringBoot_MS.pdf",
    color: "azure",
  },
  {
    subject: "DevOps",
    topic: "Kubernetes",
    summary: "Basic DevOps: getting Spring applications running on Kubernetes.",
    level: 3,
    updatedAt: "Jul 2026",
    pdf: "/pdfs/Spring Kubernetes.pdf",
    color: "grape",
  },
];

export const INSPIRATION = {
  name: "Dr. Abdus Salam",
  note: "Nobel laureate in Physics (1979)",
  text: "Education is the most powerful weapon to change the world.",
  image: "/drabdussalam.jpg",
};

export const NAV = [
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/projects", label: "Projects" },
  { href: "/achievements", label: "Achievements" },
  { href: "/leadership", label: "Leadership" },
  { href: "/skills", label: "Skills" },
  { href: "/juniors", label: "For Juniors" },
];
