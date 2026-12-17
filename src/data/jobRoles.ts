import type { CuratedRoleCard, RoleIconKey } from "../types/career";

export const CURATED_ROLE_CARDS: readonly CuratedRoleCard[] = [
  {
    id: "ai-ml-engineer",
    title: "AI / ML Engineer",
    description:
      "Design and deploy machine learning models, neural networks, LLM pipelines, and automated intelligence systems.",
    skills: [
      "Python",
      "DSA",
      "SQL",
      "Statistics",
      "Machine Learning",
      "Deep Learning",
      "Git/GitHub",
    ],
    salaryRange: "₹14–26 LPA",
    demandLevel: "Very High Demand",
    icon: "ai-ml",
  },
  {
    id: "forward-deployed-engineer",
    title: "Forward Deployed Engineer (FDE)",
    description:
      "Embed directly with enterprise clients to architect, customize, and deploy production AI and software solutions.",
    skills: [
      "Python",
      "TypeScript",
      "APIs & SDKs",
      "LLM Integration",
      "System Architecture",
      "Client Communication",
    ],
    salaryRange: "₹18–32 LPA",
    demandLevel: "Very High Demand",
    icon: "fde",
  },
  {
    id: "software-developer",
    title: "Software Developer (SDE)",
    description:
      "Build robust enterprise software, backend microservices, system architectures, and performant algorithms.",
    skills: [
      "Data Structures & Algorithms",
      "Java / C++",
      "System Design",
      "SQL Databases",
      "Git & CI/CD",
      "REST APIs",
    ],
    salaryRange: "₹10–20 LPA",
    demandLevel: "Very High Demand",
    icon: "sde",
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    description:
      "Extract statistical insights, perform exploratory predictive modeling, and build decision intelligence engines.",
    skills: [
      "Python (Pandas/NumPy)",
      "Statistical Inference",
      "Machine Learning (Scikit-Learn)",
      "SQL & Data Warehousing",
      "Data Visualization",
      "A/B Testing",
    ],
    salaryRange: "₹12–22 LPA",
    demandLevel: "High Demand",
    icon: "data-scientist",
  },
  {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    description:
      "Architect and construct complete end-to-end web apps from responsive frontend interfaces to backend cloud APIs.",
    skills: [
      "React / Next.js",
      "Node.js / Express",
      "TypeScript",
      "PostgreSQL / MongoDB",
      "REST & GraphQL APIs",
      "Docker Basics",
    ],
    salaryRange: "₹9–18 LPA",
    demandLevel: "Very High Demand",
    icon: "full-stack",
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    description:
      "Transform raw data into business intelligence dashboards, performance metrics, and strategic executive reporting.",
    skills: [
      "Advanced SQL",
      "Power BI / Tableau",
      "Excel & Statistical Modeling",
      "Python (Data Wrangling)",
      "Business Communication",
    ],
    salaryRange: "₹6–14 LPA",
    demandLevel: "High Demand",
    icon: "data-analyst",
  },
  {
    id: "cloud-devops-engineer",
    title: "Cloud & DevOps Engineer",
    description:
      "Design, provision, and maintain reliable cloud infrastructure, container clusters, and automated CI/CD pipelines.",
    skills: [
      "AWS / Azure / GCP",
      "Docker & Kubernetes",
      "Linux Shell & Bash",
      "Terraform (IaC)",
      "CI/CD Pipelines",
    ],
    salaryRange: "₹11–22 LPA",
    demandLevel: "High Demand",
    icon: "cloud-devops",
  },
  {
    id: "cybersecurity-engineer",
    title: "Cybersecurity Engineer",
    description:
      "Protect cloud networks, applications, and enterprise data through threat modeling, penetration testing, and zero-trust security.",
    skills: [
      "Network Security",
      "Ethical Hacking",
      "SIEM & Threat Intel",
      "Linux & Scripting",
      "Cloud Security",
    ],
    salaryRange: "₹10–20 LPA",
    demandLevel: "High Demand",
    icon: "cybersecurity",
  },
  {
    id: "product-manager-tech-ai",
    title: "Product Manager (Tech / AI)",
    description:
      "Define product vision, prioritize user-centric roadmaps, and align engineering and design teams to ship impactful products.",
    skills: [
      "Product Strategy",
      "User Research",
      "Agile & Roadmapping",
      "Data Analytics",
      "AI Product Lifecycle",
    ],
    salaryRange: "₹15–28 LPA",
    demandLevel: "High Demand",
    icon: "product-manager",
  },
] as const;

export const CURATED_TARGET_ROLES: readonly string[] = CURATED_ROLE_CARDS.map(
  (role) => role.title
);

export const ROLE_CARD_PALETTE: Record<
  RoleIconKey,
  { bg: string; border: string; iconColor: string }
> = {
  "ai-ml": {
    bg: "bg-[#EEF2FF]",
    border: "border-[#C7D2FE]",
    iconColor: "text-[#4F46E5]",
  },
  fde: {
    bg: "bg-[#FFF7ED]",
    border: "border-[#FED7AA]",
    iconColor: "text-[#EA580C]",
  },
  sde: {
    bg: "bg-[#F0F9FF]",
    border: "border-[#BAE6FD]",
    iconColor: "text-[#0284C7]",
  },
  "data-scientist": {
    bg: "bg-[#ECFDF5]",
    border: "border-[#A7F3D0]",
    iconColor: "text-[#059669]",
  },
  "full-stack": {
    bg: "bg-[#FDF2F8]",
    border: "border-[#FBCFE8]",
    iconColor: "text-[#DB2777]",
  },
  "data-analyst": {
    bg: "bg-[#FEFCE8]",
    border: "border-[#FDE047]",
    iconColor: "text-[#CA8A04]",
  },
  "cloud-devops": {
    bg: "bg-[#ECFEFF]",
    border: "border-[#A5F3FC]",
    iconColor: "text-[#0891B2]",
  },
  cybersecurity: {
    bg: "bg-[#F3F4F6]",
    border: "border-[#D1D5DB]",
    iconColor: "text-[#374151]",
  },
  "product-manager": {
    bg: "bg-[#FAF5FF]",
    border: "border-[#E9D5FF]",
    iconColor: "text-[#9333EA]",
  },
};
