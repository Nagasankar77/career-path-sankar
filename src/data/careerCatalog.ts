import type {
  CareerPathAnalysisResult,
  DailyStudyHours,
  JobOpportunity,
  ManualProfileInput,
  PersonalizedRoadmapSchedule,
  RecommendedCourse,
  RoadmapDayTask,
  RoadmapDurationMonths,
  RoadmapPhase,
  RoadmapWeek,
  SkillGapItem,
  SkillGapLevelTag,
  StudyDaysPerWeek,
} from "../types/career";

export interface SkillAliasEntry {
  key: string;
  label: string;
  aliases: string[];
}

export interface RoleRequiredSkill {
  skill: string;
  matchKeys: string[];
  levelTag: SkillGapLevelTag;
  whatToLearn: string;
  howToImprove: string;
}

export interface CoreRoleBlueprint {
  id: string;
  canonicalName: string;
  aliases: string[];
  requiredSkills: RoleRequiredSkill[];
  stretchGaps: SkillGapItem[];
  courses: RecommendedCourse[];
  jobs: JobOpportunity[];
}

/**
 * Comprehensive alias dictionary for deterministic, high-accuracy resume & profile skill extraction.
 * Boundary-aware matching prevents false positives (e.g. "go" in "google", "r" in "react", "ml" in "html").
 */
export const SKILL_ALIAS_DICTIONARY: readonly SkillAliasEntry[] = [
  // Programming Languages
  { key: "python", label: "Python", aliases: ["python", "python3", "py3", "cpython"] },
  { key: "javascript", label: "JavaScript", aliases: ["javascript", "js", "es6", "es2015", "ecmascript", "vanilla js"] },
  { key: "typescript", label: "TypeScript", aliases: ["typescript", "ts", "tsx"] },
  { key: "java", label: "Java", aliases: ["java", "jvm", "j2ee", "jdk", "spring", "spring boot", "springboot"] },
  { key: "cpp", label: "C++", aliases: ["c++", "cpp", "c/c++", "stl"] },
  { key: "c_lang", label: "C", aliases: ["c language", "ansi c", "embedded c"] },
  { key: "csharp", label: "C#", aliases: ["c#", "csharp", ".net", "dotnet", "asp.net"] },
  { key: "go", label: "Go", aliases: ["golang", "go lang", "go programming"] },
  { key: "rust", label: "Rust", aliases: ["rust", "rustlang", "cargo"] },
  { key: "sql", label: "SQL", aliases: ["sql", "mysql", "postgresql", "postgres", "sqlite", "mssql", "t-sql", "pl/sql", "oracle sql", "nosql"] },
  { key: "r_lang", label: "R", aliases: ["r programming", "rstudio", "ggplot2", "tidyverse"] },
  { key: "bash", label: "Linux & Bash", aliases: ["linux", "bash", "shell scripting", "unix", "ubuntu", "centos", "zsh", "cli"] },

  // Frontend & Web
  { key: "react", label: "React", aliases: ["react", "react.js", "reactjs", "react hooks", "redux", "zustand"] },
  { key: "nextjs", label: "Next.js", aliases: ["next.js", "nextjs", "app router"] },
  { key: "html_css", label: "HTML & CSS", aliases: ["html", "html5", "css", "css3", "sass", "scss", "responsive design"] },
  { key: "tailwind", label: "Tailwind CSS", aliases: ["tailwind", "tailwindcss", "tailwind css"] },
  { key: "angular", label: "Angular", aliases: ["angular", "angularjs"] },
  { key: "vue", label: "Vue.js", aliases: ["vue", "vue.js", "vuejs", "nuxt"] },

  // Backend & APIs
  { key: "nodejs", label: "Node.js", aliases: ["node", "node.js", "nodejs", "express", "express.js", "expressjs", "nestjs", "fastify"] },
  { key: "fastapi", label: "FastAPI / Flask", aliases: ["fastapi", "flask", "django", "uvicorn"] },
  { key: "apis", label: "REST & GraphQL APIs", aliases: ["rest", "rest api", "restful", "graphql", "grpc", "openapi", "swagger", "webhook", "webhooks", "sdk", "sdks", "api design", "api integration", "microservices"] },
  { key: "databases", label: "PostgreSQL / MongoDB", aliases: ["postgresql", "postgres", "mongodb", "mongoose", "prisma", "redis", "dynamodb", "firestore", "supabase", "mysql", "cassandra"] },

  // CS Core & Software Engineering
  { key: "dsa", label: "Data Structures & Algorithms", aliases: ["dsa", "data structures", "algorithms", "leetcode", "codeforces", "codechef", "hackerrank", "competitive programming", "dynamic programming"] },
  { key: "system_design", label: "System Design", aliases: ["system design", "distributed systems", "scalability", "microservices", "load balancing", "caching", "message queue", "kafka", "rabbitmq", "high availability", "system architecture"] },
  { key: "oop", label: "OOP & Design Patterns", aliases: ["oop", "object oriented", "object-oriented", "design patterns", "solid principles", "clean architecture"] },
  { key: "testing", label: "Automated Testing", aliases: ["jest", "vitest", "pytest", "junit", "cypress", "playwright", "selenium", "unit testing", "integration testing", "tdd", "automated testing"] },
  { key: "git", label: "Git & GitHub", aliases: ["git", "github", "gitlab", "bitbucket", "version control"] },

  // AI / ML / Data Science
  { key: "ml", label: "Machine Learning", aliases: ["ml", "machine learning", "scikit-learn", "sklearn", "xgboost", "lightgbm", "catboost", "random forest", "supervised learning", "unsupervised learning", "regression", "classification"] },
  { key: "dl", label: "Deep Learning", aliases: ["deep learning", "dl", "neural network", "neural networks", "cnn", "rnn", "lstm", "transformers", "computer vision", "opencv", "nlp", "natural language processing"] },
  { key: "pytorch_tf", label: "PyTorch / TensorFlow", aliases: ["pytorch", "torch", "tensorflow", "keras", "jax", "hugging face", "huggingface"] },
  { key: "llm_rag", label: "LLM & RAG", aliases: ["llm", "llms", "rag", "retrieval augmented", "langchain", "llamaindex", "openai", "gemini", "claude", "anthropic", "vector database", "pinecone", "chroma", "faiss", "prompt engineering", "fine-tuning", "lora", "genai", "generative ai", "ai agent", "ai agents"] },
  { key: "pandas_numpy", label: "Pandas & NumPy", aliases: ["pandas", "numpy", "scipy", "jupyter", "colab", "matplotlib", "seaborn", "data wrangling", "eda", "exploratory data analysis"] },
  { key: "statistics", label: "Statistics & Probability", aliases: ["statistics", "statistical", "probability", "hypothesis testing", "bayesian", "p-value", "anova", "linear algebra", "econometrics", "statistical inference"] },
  { key: "ab_testing", label: "A/B Testing", aliases: ["a/b testing", "ab testing", "experimentation", "split testing", "funnel analysis", "cohort analysis"] },
  { key: "data_viz", label: "Data Visualization", aliases: ["power bi", "powerbi", "tableau", "looker", "looker studio", "data visualization", "dashboard", "dashboards", "d3.js", "plotly", "matplotlib", "seaborn"] },
  { key: "bi_tools", label: "Power BI / Tableau", aliases: ["power bi", "powerbi", "tableau", "looker", "dax", "power query", "qlik"] },
  { key: "excel", label: "Excel & Spreadsheets", aliases: ["excel", "ms excel", "microsoft excel", "vlookup", "xlookup", "pivot table", "pivot tables", "google sheets", "spreadsheets", "macros", "vba"] },
  { key: "data_eng", label: "Data Pipelines & Warehousing", aliases: ["etl", "elt", "airflow", "spark", "pyspark", "dbt", "snowflake", "bigquery", "redshift", "databricks", "data warehouse", "data warehousing", "data pipeline", "kafka"] },
  { key: "mlops", label: "MLOps", aliases: ["mlops", "mlflow", "kubeflow", "weights & biases", "wandb", "model deployment", "model serving", "vllm", "triton", "feature store"] },

  // Cloud & DevOps
  { key: "cloud", label: "AWS / Azure / GCP", aliases: ["aws", "amazon web services", "azure", "gcp", "google cloud", "ec2", "s3", "lambda", "eks", "ecs", "cloud run", "iam", "vpc", "cloudflare", "vercel"] },
  { key: "docker", label: "Docker", aliases: ["docker", "dockerfile", "docker-compose", "docker compose", "containers", "containerization"] },
  { key: "kubernetes", label: "Kubernetes", aliases: ["kubernetes", "k8s", "helm", "kubectl", "openshift", "argo cd", "argocd"] },
  { key: "terraform", label: "Terraform (IaC)", aliases: ["terraform", "iac", "infrastructure as code", "pulumi", "cloudformation", "ansible"] },
  { key: "cicd", label: "CI/CD Pipelines", aliases: ["ci/cd", "cicd", "github actions", "jenkins", "gitlab ci", "circleci", "travis ci", "azure devops"] },
  { key: "observability", label: "Monitoring & Observability", aliases: ["prometheus", "grafana", "datadog", "elk", "elasticsearch", "kibana", "opentelemetry", "splunk", "new relic", "cloudwatch", "observability"] },

  // Cybersecurity
  { key: "network_sec", label: "Network Security", aliases: ["network security", "tcp/ip", "wireshark", "firewall", "vpn", "dns", "nmap", "ids", "ips", "subnetting", "zero trust", "cisco", "ccna"] },
  { key: "pentest", label: "Ethical Hacking & Pentesting", aliases: ["ethical hacking", "pentest", "pentesting", "penetration testing", "kali linux", "metasploit", "burp suite", "burpsuite", "vulnerability assessment", "ctf", "red team", "ceh", "oscp"] },
  { key: "owasp", label: "OWASP & Web AppSec", aliases: ["owasp", "appsec", "application security", "xss", "sql injection", "sqli", "csrf", "sast", "dast", "sonarqube", "devsecops", "trivy", "snyk"] },
  { key: "siem", label: "SIEM & Threat Detection", aliases: ["siem", "soc", "splunk", "sentinel", "qradar", "wazuh", "threat intelligence", "threat hunting", "incident response", "mitre att&ck", "log analysis"] },
  { key: "cloud_sec", label: "Cloud Security & IAM", aliases: ["cloud security", "iam", "kms", "waf", "security hub", "guardduty", "cis benchmark", "zero trust", "rbac", "oauth", "jwt"] },
  { key: "cryptography", label: "Cryptography", aliases: ["cryptography", "encryption", "tls", "ssl", "pki", "aes", "rsa", "hashing"] },

  // Product & Communication
  { key: "product_strategy", label: "Product Strategy", aliases: ["product strategy", "product management", "prd", "product requirements", "go-to-market", "gtm", "competitive analysis", "market research", "product vision", "monetization", "pricing strategy"] },
  { key: "user_research", label: "User Research", aliases: ["user research", "user interviews", "usability testing", "customer discovery", "personas", "journey mapping", "ux research"] },
  { key: "agile", label: "Agile & Roadmapping", aliases: ["agile", "scrum", "kanban", "jira", "roadmap", "roadmapping", "sprint planning", "backlog", "product owner", "rice", "okr", "okrs"] },
  { key: "product_analytics", label: "Product Analytics", aliases: ["product analytics", "mixpanel", "amplitude", "google analytics", "ga4", "posthog", "funnel", "retention", "kpi", "kpis", "north star metric", "metrics"] },
  { key: "ux_wireframing", label: "Wireframing & UX", aliases: ["figma", "wireframing", "wireframes", "prototyping", "prototype", "miro", "whimsical", "ui/ux", "ux design", "product design"] },
  { key: "client_comm", label: "Stakeholder & Client Communication", aliases: ["client communication", "stakeholder management", "stakeholder", "consulting", "solutions architecture", "technical sales", "customer facing", "customer-facing", "executive presentation", "storytelling", "business communication", "presentations"] },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesAliasInText(normalizedText: string, alias: string): boolean {
  const escaped = escapeRegex(alias.toLowerCase());
  // Use non-alphanumeric boundaries so C++, C#, Node.js, CI/CD, A/B match accurately without substring noise
  const pattern = new RegExp(`(?:^|[^a-z0-9+#.])${escaped}(?:$|[^a-z0-9+#])`, "i");
  return pattern.test(normalizedText);
}

/**
 * Extracts canonical skill keys and human-readable display labels from resume text
 * and/or explicit manual skills without hallucinating unmentioned skills.
 */
export function extractResumeSkills(
  rawText: string,
  explicitSkills: string[] = []
): {
  matchedKeys: Set<string>;
  displayLabels: string[];
  explicitExtras: string[];
} {
  const combinedText = [rawText, ...explicitSkills].join(" \n ").toLowerCase();
  const matchedKeys = new Set<string>();
  const displayLabels: string[] = [];
  const seenLabels = new Set<string>();

  for (const entry of SKILL_ALIAS_DICTIONARY) {
    if (entry.aliases.some((alias) => matchesAliasInText(combinedText, alias))) {
      matchedKeys.add(entry.key);
      if (!seenLabels.has(entry.label.toLowerCase())) {
        seenLabels.add(entry.label.toLowerCase());
        displayLabels.push(entry.label);
      }
    }
  }

  // Preserve user's explicitly typed custom skills if they didn't map to an existing dictionary label
  const explicitExtras: string[] = [];
  for (const rawSkill of explicitSkills) {
    const cleaned = rawSkill.trim();
    if (cleaned.length < 2) continue;
    const lower = cleaned.toLowerCase();
    const mappedToDict = SKILL_ALIAS_DICTIONARY.some((entry) =>
      entry.aliases.some((alias) => alias === lower) || entry.label.toLowerCase() === lower
    );
    if (!mappedToDict && !seenLabels.has(lower)) {
      seenLabels.add(lower);
      explicitExtras.push(cleaned);
    }
  }

  return { matchedKeys, displayLabels, explicitExtras };
}

/**
 * All 9 core built-in target jobs with complete required skill blueprints,
 * 6+ verified FREE courses, 6+ verified PAID courses, and 8 Indian-market job roles.
 */
export const CORE_ROLE_BLUEPRINTS: readonly CoreRoleBlueprint[] = [
  // 1. AI / ML Engineer
  {
    id: "ai-ml-engineer",
    canonicalName: "AI / ML Engineer",
    aliases: ["ai / ml engineer", "ai/ml engineer", "ai ml engineer", "machine learning engineer", "ml engineer", "ai engineer"],
    requiredSkills: [
      {
        skill: "Python",
        matchKeys: ["python"],
        levelTag: "Core Focus",
        whatToLearn: "Write clean, vectorized Python for data pipelines, modeling, and AI service APIs.",
        howToImprove: "Build a typed Python package with NumPy/Pandas and unit tests.",
      },
      {
        skill: "Data Structures & Algorithms",
        matchKeys: ["dsa"],
        levelTag: "Core Focus",
        whatToLearn: "Strengthen algorithmic complexity, trees, graphs, and dynamic programming for ML coding rounds.",
        howToImprove: "Solve 40 curated medium DSA problems focusing on arrays, graphs, and recursion.",
      },
      {
        skill: "SQL & Data Querying",
        matchKeys: ["sql", "databases"],
        levelTag: "Quick Win",
        whatToLearn: "Use window functions, CTEs, and joins to curate clean training and evaluation datasets.",
        howToImprove: "Write a multi-table SQL feature extraction query on a real public dataset.",
      },
      {
        skill: "Statistics & Probability",
        matchKeys: ["statistics", "ab_testing"],
        levelTag: "Core Focus",
        whatToLearn: "Master probability distributions, hypothesis testing, bias-variance, and evaluation metrics.",
        howToImprove: "Document statistical significance and error analysis for one ML experiment.",
      },
      {
        skill: "Machine Learning Foundations",
        matchKeys: ["ml", "pandas_numpy"],
        levelTag: "Core Focus",
        whatToLearn: "Train, validate, and tune supervised and ensemble models with Scikit-Learn and XGBoost.",
        howToImprove: "Build an end-to-end tabular prediction pipeline with cross-validation and SHAP.",
      },
      {
        skill: "Deep Learning & PyTorch",
        matchKeys: ["dl", "pytorch_tf"],
        levelTag: "Core Focus",
        whatToLearn: "Implement neural architectures, embeddings, and fine-tuning loops in PyTorch.",
        howToImprove: "Fine-tune a pretrained Transformer model on a domain classification dataset.",
      },
      {
        skill: "LLM & RAG Pipelines",
        matchKeys: ["llm_rag"],
        levelTag: "Next Step",
        whatToLearn: "Build retrieval-augmented generation, structured outputs, and automated hallucination evals.",
        howToImprove: "Ship a document Q&A RAG app with vector search, citations, and a 30-case eval suite.",
      },
      {
        skill: "Docker, FastAPI & MLOps",
        matchKeys: ["docker", "mlops", "fastapi", "cloud"],
        levelTag: "Next Step",
        whatToLearn: "Wrap trained models behind async FastAPI endpoints and containerize reproducible deployments.",
        howToImprove: "Dockerize a FastAPI inference service and deploy it with latency logging.",
      },
    ],
    stretchGaps: [
      {
        skill: "LLM Evaluation & Guardrails",
        levelTag: "Next Step",
        whatToLearn: "Design golden eval datasets, hallucination detectors, and latency-cost benchmarks.",
        howToImprove: "Build an automated LLM evaluation harness scoring faithfulness and latency.",
      },
      {
        skill: "Model Quantization & vLLM Serving",
        levelTag: "Next Step",
        whatToLearn: "Optimize GPU throughput with LoRA/PEFT, INT4/FP8 quantization, and continuous batching.",
        howToImprove: "Benchmark throughput and memory savings on a quantized open-weight LLM.",
      },
      {
        skill: "ML System Design Interviews",
        levelTag: "Quick Win",
        whatToLearn: "Architect ranking, recommendation, and search systems end-to-end under production SLAs.",
        howToImprove: "Write 3 concise 1-page ML system design docs with offline/online metrics.",
      },
    ],
    courses: [
      {
        title: "CS229: Machine Learning (Lecture Notes & Videos)",
        platform: "Stanford OpenCourseWare",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Machine Learning Foundations", "Statistics & Probability"],
        courseUrl: null,
        searchQuery: "CS229 Machine Learning",
      },
      {
        title: "Practical Deep Learning for Coders",
        platform: "fast.ai",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "7 Weeks",
        skillsCovered: ["Deep Learning & PyTorch", "Machine Learning Foundations"],
        courseUrl: null,
        searchQuery: "Practical Deep Learning for Coders",
      },
      {
        title: "Introduction to Large Language Models & Generative AI",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["LLM & RAG Pipelines", "Docker, FastAPI & MLOps"],
        courseUrl: null,
        searchQuery: "Introduction to Large Language Models Generative AI",
      },
      {
        title: "Machine Learning with Python",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "6 Weeks",
        skillsCovered: ["Python", "Machine Learning Foundations"],
        courseUrl: null,
        searchQuery: "Machine Learning with Python",
      },
      {
        title: "Deep Learning (IIT Madras)",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["Deep Learning & PyTorch", "Statistics & Probability"],
        courseUrl: null,
        searchQuery: "Deep Learning IIT Madras",
      },
      {
        title: "Intro to Machine Learning & Intermediate ML",
        platform: "Kaggle Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "8 Hours",
        skillsCovered: ["Python", "SQL & Data Querying", "Machine Learning Foundations"],
        courseUrl: null,
        searchQuery: "Intermediate Machine Learning",
      },
      {
        title: "Generative AI with Large Language Models",
        platform: "DeepLearning.AI",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "4 Weeks",
        skillsCovered: ["LLM & RAG Pipelines", "Deep Learning & PyTorch"],
        courseUrl: null,
        searchQuery: "Generative AI with Large Language Models",
      },
      {
        title: "Machine Learning Specialization (Andrew Ng)",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "8 Weeks",
        skillsCovered: ["Machine Learning Foundations", "Statistics & Probability"],
        courseUrl: null,
        searchQuery: "Machine Learning Specialization Andrew Ng",
      },
      {
        title: "Machine Learning Engineering for Production (MLOps)",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Docker, FastAPI & MLOps", "Machine Learning Foundations"],
        courseUrl: null,
        searchQuery: "Machine Learning Engineering for Production MLOps",
      },
      {
        title: "PyTorch for Deep Learning & LLM Engineering",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "22 Hours",
        skillsCovered: ["Deep Learning & PyTorch", "LLM & RAG Pipelines"],
        courseUrl: null,
        searchQuery: "PyTorch Deep Learning Bootcamp",
      },
      {
        title: "FastAPI & Docker for Production AI Systems",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "14 Hours",
        skillsCovered: ["Docker, FastAPI & MLOps", "Python"],
        courseUrl: null,
        searchQuery: "FastAPI Docker Machine Learning Deployment",
      },
      {
        title: "AI Engineer Nanodegree Program",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Advanced",
        duration: "12 Weeks",
        skillsCovered: ["LLM & RAG Pipelines", "Docker, FastAPI & MLOps"],
        courseUrl: null,
        searchQuery: "AI Engineer Nanodegree",
      },
    ],
    jobs: [
      {
        roleTitle: "Machine Learning Intern",
        category: "entry",
        level: "Internship",
        companyType: "AI Startups & Research Labs",
        location: "Bengaluru / Hybrid",
        salaryRange: "₹35K–65K / mo stipend",
        matchedSkills: ["Python", "SQL"],
        skillsToLearn: ["Deep Learning & PyTorch", "LLM & RAG Pipelines"],
        fitNote: "Great entry path to ship real inference features alongside senior ML engineers.",
      },
      {
        roleTitle: "Junior AI / Generative AI Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "SaaS & AI Product Companies",
        location: "Bengaluru / Remote",
        salaryRange: "₹10–16 LPA",
        matchedSkills: ["Python", "Git & GitHub"],
        skillsToLearn: ["LLM & RAG Pipelines", "Docker, FastAPI & MLOps"],
        fitNote: "Focused on building RAG pipelines, prompt evaluations, and backend AI services.",
      },
      {
        roleTitle: "Applied ML Intern (NLP / Computer Vision)",
        category: "entry",
        level: "Internship",
        companyType: "Fintech & E-Commerce Teams",
        location: "Hyderabad / Hybrid",
        salaryRange: "₹40K–70K / mo stipend",
        matchedSkills: ["Python", "Machine Learning"],
        skillsToLearn: ["Deep Learning & PyTorch", "Docker"],
        fitNote: "Hands-on experimentation with ranking, classification, and LLM extraction.",
      },
      {
        roleTitle: "Associate ML Research Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "DeepTech & Enterprise AI Labs",
        location: "Bengaluru / Pune",
        salaryRange: "₹12–18 LPA",
        matchedSkills: ["Python", "Statistics"],
        skillsToLearn: ["Deep Learning & PyTorch", "MLOps"],
        fitNote: "Bridge prototype notebooks and reproducible model benchmarks.",
      },
      {
        roleTitle: "AI / Machine Learning Engineer",
        category: "fulltime",
        level: "Full-Time",
        companyType: "High-Growth Tech & Product MNCs",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹16–32 LPA",
        matchedSkills: ["Python", "SQL"],
        skillsToLearn: ["Docker, FastAPI & MLOps", "LLM & RAG Pipelines"],
        fitNote: "Own model lifecycle from offline benchmarks to containerized production serving.",
      },
      {
        roleTitle: "Applied LLM & Agent Engineer",
        category: "fulltime",
        level: "Full-Time",
        companyType: "AI-First Startups & Enterprise SaaS",
        location: "Remote / Bengaluru",
        salaryRange: "₹18–36 LPA",
        matchedSkills: ["Python", "REST & GraphQL APIs"],
        skillsToLearn: ["LLM & RAG Pipelines", "Evaluation Suites"],
        fitNote: "High demand for engineers who pair clean API design with reliable LLM outputs.",
      },
      {
        roleTitle: "MLOps & Model Platform Engineer",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Cloud & Enterprise AI Platforms",
        location: "Pune / Bengaluru",
        salaryRange: "₹18–34 LPA",
        matchedSkills: ["Python", "AWS / Azure / GCP"],
        skillsToLearn: ["Docker, FastAPI & MLOps", "Kubernetes"],
        fitNote: "Bridge software reliability and GPU model serving at scale.",
      },
      {
        roleTitle: "Senior Applied AI Engineer",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Global Product MNCs",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹24–42 LPA",
        matchedSkills: ["Python", "Machine Learning"],
        skillsToLearn: ["LLM & RAG Pipelines", "System Design"],
        fitNote: "Architect scalable GenAI features serving millions of production requests.",
      },
    ],
  },

  // 2. Forward Deployed Engineer (FDE)
  {
    id: "forward-deployed-engineer",
    canonicalName: "Forward Deployed Engineer (FDE)",
    aliases: ["forward deployed engineer (fde)", "forward deployed engineer", "fde", "solutions engineer", "field engineer"],
    requiredSkills: [
      {
        skill: "Python",
        matchKeys: ["python"],
        levelTag: "Core Focus",
        whatToLearn: "Write rapid, clean Python scripts for customer data ingestion, automation, and AI prototypes.",
        howToImprove: "Build a modular Python connector that cleans messy CSV/JSON feeds into an API.",
      },
      {
        skill: "TypeScript & Full-Stack UI",
        matchKeys: ["typescript", "javascript", "react"],
        levelTag: "Core Focus",
        whatToLearn: "Ship interactive customer-facing web workflows and admin tools rapidly in TypeScript/React.",
        howToImprove: "Create a clean TypeScript dashboard that triggers backend workflows and displays live status.",
      },
      {
        skill: "APIs, Webhooks & SDKs",
        matchKeys: ["apis", "nodejs", "fastapi"],
        levelTag: "Core Focus",
        whatToLearn: "Integrate enterprise REST/GraphQL APIs, OAuth flows, rate limiting, and resilient retries.",
        howToImprove: "Build a typed API integration service with exponential backoff and webhook verification.",
      },
      {
        skill: "LLM Integration & RAG",
        matchKeys: ["llm_rag", "ml"],
        levelTag: "Core Focus",
        whatToLearn: "Embed structured LLM extraction, tool calling, and RAG into enterprise operational workflows.",
        howToImprove: "Deploy an end-to-end AI workflow that turns unstructured client PDFs into structured JSON.",
      },
      {
        skill: "System Architecture & Trade-Offs",
        matchKeys: ["system_design", "oop"],
        levelTag: "Next Step",
        whatToLearn: "Design pragmatic, secure architectures under tight client timelines and legacy constraints.",
        howToImprove: "Write a crisp 1-page architecture brief mapping data flow, auth, and SLAs for a client app.",
      },
      {
        skill: "SQL & Data Modeling",
        matchKeys: ["sql", "databases", "data_eng"],
        levelTag: "Quick Win",
        whatToLearn: "Query, join, and normalize messy enterprise warehouse tables quickly during live deployments.",
        howToImprove: "Model an operational Postgres schema with clean indexes and audit trails.",
      },
      {
        skill: "Docker & Cloud Deployment",
        matchKeys: ["docker", "cloud", "kubernetes", "cicd"],
        levelTag: "Next Step",
        whatToLearn: "Deploy secure containerized customer environments across AWS, GCP, or VPC setups.",
        howToImprove: "Containerize a full-stack AI prototype and deploy it with environment-based secrets.",
      },
      {
        skill: "Client & Technical Communication",
        matchKeys: ["client_comm", "product_strategy", "agile"],
        levelTag: "Quick Win",
        whatToLearn: "Translate ambiguous customer business pain into clear milestones, demos, and ROI metrics.",
        howToImprove: "Record a 3-minute executive product demo framing problem, architecture, and business impact.",
      },
    ],
    stretchGaps: [
      {
        skill: "Enterprise SSO, RBAC & Security Compliance",
        levelTag: "Next Step",
        whatToLearn: "Implement SAML/OIDC SSO, tenant isolation, and SOC2-friendly audit logging.",
        howToImprove: "Add multi-tenant RBAC middleware to one demo SaaS project.",
      },
      {
        skill: "Zero-to-One Rapid Prototyping Playbook",
        levelTag: "Quick Win",
        whatToLearn: "Scope and ship working customer PoCs within 48 hours without accumulating brittle tech debt.",
        howToImprove: "Time-box a 1-weekend enterprise workflow build and document architectural shortcuts.",
      },
      {
        skill: "Production Telemetry & SLA Debugging",
        levelTag: "Next Step",
        whatToLearn: "Instrument structured traces, latency dashboards, and fast root-cause playbooks.",
        howToImprove: "Add request tracing and structured error logs to a deployed API integration.",
      },
    ],
    courses: [
      {
        title: "CS50's Web Programming with Python & JavaScript",
        platform: "edX",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Python", "TypeScript & Full-Stack UI", "SQL & Data Modeling"],
        courseUrl: null,
        searchQuery: "CS50 Web Programming Python JavaScript",
      },
      {
        title: "APIs and Microservices Back End Curriculum",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "4 Weeks",
        skillsCovered: ["APIs, Webhooks & SDKs", "TypeScript & Full-Stack UI"],
        courseUrl: null,
        searchQuery: "Back End Development and APIs",
      },
      {
        title: "Cloud Architecture & Solution Engineering Path",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "10 Hours",
        skillsCovered: ["Docker & Cloud Deployment", "System Architecture & Trade-Offs"],
        courseUrl: null,
        searchQuery: "Cloud Architect Learning Path",
      },
      {
        title: "Build AI Applications & Enterprise Integrations",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Hours",
        skillsCovered: ["LLM Integration & RAG", "APIs, Webhooks & SDKs"],
        courseUrl: null,
        searchQuery: "Develop Generative AI apps",
      },
      {
        title: "Software Engineering & System Design (IIT)",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["System Architecture & Trade-Offs", "Client & Technical Communication"],
        courseUrl: null,
        searchQuery: "Software Engineering IIT",
      },
      {
        title: "SQL & Relational Data Modeling Labs",
        platform: "Kaggle Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["SQL & Data Modeling", "Python"],
        courseUrl: null,
        searchQuery: "Intro to SQL",
      },
      {
        title: "AI Agents & Enterprise LLM Engineering",
        platform: "DeepLearning.AI",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "4 Weeks",
        skillsCovered: ["LLM Integration & RAG", "Python"],
        courseUrl: null,
        searchQuery: "AI Agents LangGraph LLM",
      },
      {
        title: "AWS Solutions Architect Associate Certification Prep",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Docker & Cloud Deployment", "System Architecture & Trade-Offs"],
        courseUrl: null,
        searchQuery: "AWS Solutions Architect Associate",
      },
      {
        title: "TypeScript & Node.js Enterprise API Engineering",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "20 Hours",
        skillsCovered: ["TypeScript & Full-Stack UI", "APIs, Webhooks & SDKs"],
        courseUrl: null,
        searchQuery: "TypeScript Node.js Production API",
      },
      {
        title: "Docker & Cloud Deployments Mastery",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "16 Hours",
        skillsCovered: ["Docker & Cloud Deployment", "APIs, Webhooks & SDKs"],
        courseUrl: null,
        searchQuery: "Docker Kubernetes Practical Guide",
      },
      {
        title: "Cloud Developer & Full-Stack Nanodegree",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["System Architecture & Trade-Offs", "Docker & Cloud Deployment"],
        courseUrl: null,
        searchQuery: "Cloud Developer Nanodegree",
      },
      {
        title: "Technical Consulting & Stakeholder Strategy",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "5 Weeks",
        skillsCovered: ["Client & Technical Communication", "System Architecture & Trade-Offs"],
        courseUrl: null,
        searchQuery: "Management Consulting Technical Communication",
      },
    ],
    jobs: [
      {
        roleTitle: "Forward Deployed Software Engineer Intern",
        category: "entry",
        level: "Internship",
        companyType: "Enterprise AI & Data Platforms",
        location: "Bengaluru / Hybrid",
        salaryRange: "₹45K–80K / mo stipend",
        matchedSkills: ["Python", "TypeScript"],
        skillsToLearn: ["System Architecture & Trade-Offs", "Client & Technical Communication"],
        fitNote: "Rapidly prototype production integrations directly with enterprise customers.",
      },
      {
        roleTitle: "Associate Solutions / Deployment Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "B2B SaaS & AI Scale-Ups",
        location: "Bengaluru / Remote",
        salaryRange: "₹12–20 LPA",
        matchedSkills: ["APIs, Webhooks & SDKs", "SQL"],
        skillsToLearn: ["LLM Integration & RAG", "Docker & Cloud Deployment"],
        fitNote: "Own technical PoCs, custom API integrations, and live client rollouts.",
      },
      {
        roleTitle: "Junior AI Deployment Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "Generative AI & Agent Startups",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹14–22 LPA",
        matchedSkills: ["Python", "REST & GraphQL APIs"],
        skillsToLearn: ["LLM Integration & RAG", "Client & Technical Communication"],
        fitNote: "Customize LLM workflows and enterprise connectors for fast-moving clients.",
      },
      {
        roleTitle: "Technical Solutions Analyst (APIs & Cloud)",
        category: "entry",
        level: "Entry-Level",
        companyType: "Developer Tools & FinTech Platforms",
        location: "Mumbai / Bengaluru",
        salaryRange: "₹10–17 LPA",
        matchedSkills: ["TypeScript", "SQL"],
        skillsToLearn: ["APIs, Webhooks & SDKs", "Docker & Cloud Deployment"],
        fitNote: "Guide customer engineering teams through SDK onboarding and debugging.",
      },
      {
        roleTitle: "Forward Deployed Engineer (FDE)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "Global AI & Enterprise Software Leaders",
        location: "Bengaluru / Hybrid",
        salaryRange: "₹20–38 LPA",
        matchedSkills: ["Python", "TypeScript"],
        skillsToLearn: ["System Architecture & Trade-Offs", "Docker & Cloud Deployment"],
        fitNote: "High-ownership hybrid role combining full-stack shipping with client impact.",
      },
      {
        roleTitle: "Forward Deployed AI Architect",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Enterprise GenAI Platforms",
        location: "Bengaluru / Remote",
        salaryRange: "₹24–44 LPA",
        matchedSkills: ["Python", "LLM Integration & RAG"],
        skillsToLearn: ["System Architecture & Trade-Offs", "Client & Technical Communication"],
        fitNote: "Embed with Fortune 500 teams to turn AI pilots into mission-critical systems.",
      },
      {
        roleTitle: "Customer-Facing Solutions Architect",
        category: "fulltime",
        level: "Full-Time",
        companyType: "Cloud & Data Infrastructure Companies",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹18–34 LPA",
        matchedSkills: ["SQL", "APIs, Webhooks & SDKs"],
        skillsToLearn: ["Docker & Cloud Deployment", "Client & Technical Communication"],
        fitNote: "Design production cloud architectures and lead live enterprise pilots.",
      },
      {
        roleTitle: "Applied Deployment Engineer (Full-Stack & AI)",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "High-Growth B2B SaaS Unicorns",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹18–32 LPA",
        matchedSkills: ["React", "Node.js"],
        skillsToLearn: ["LLM Integration & RAG", "System Architecture & Trade-Offs"],
        fitNote: "Ship tailored product extensions and data workflows directly for key accounts.",
      },
    ],
  },

  // 3. Software Developer (SDE)
  {
    id: "software-developer",
    canonicalName: "Software Developer (SDE)",
    aliases: ["software developer (sde)", "software developer", "sde", "software engineer", "backend engineer", "swe"],
    requiredSkills: [
      {
        skill: "Data Structures & Algorithms",
        matchKeys: ["dsa"],
        levelTag: "Core Focus",
        whatToLearn: "Master arrays, trees, graphs, heaps, sliding windows, and dynamic programming for SDE interviews.",
        howToImprove: "Complete a structured 75-problem DSA sheet with clean time/space complexity notes.",
      },
      {
        skill: "Java / C++ / Go",
        matchKeys: ["java", "cpp", "go", "python", "typescript"],
        levelTag: "Core Focus",
        whatToLearn: "Build strong fluency in one compiled backend language with concurrency and memory awareness.",
        howToImprove: "Write a multi-threaded rate limiter or task worker in Java, C++, or Go.",
      },
      {
        skill: "System Design & Scalability",
        matchKeys: ["system_design"],
        levelTag: "Core Focus",
        whatToLearn: "Design scalable services using load balancers, caching, sharding, queues, and replication.",
        howToImprove: "Diagram and benchmark a URL shortener or notification queue architecture.",
      },
      {
        skill: "SQL & Relational Databases",
        matchKeys: ["sql", "databases"],
        levelTag: "Core Focus",
        whatToLearn: "Understand ACID transactions, indexing, query plans, normalization, and lock contention.",
        howToImprove: "Optimize a slow SQL join with composite indexes and inspect EXPLAIN ANALYZE.",
      },
      {
        skill: "REST APIs & Backend Services",
        matchKeys: ["apis", "nodejs", "fastapi", "java"],
        levelTag: "Quick Win",
        whatToLearn: "Design clean, versioned REST APIs with authentication, pagination, and proper error codes.",
        howToImprove: "Build a backend microservice with JWT auth, validation, and OpenAPI docs.",
      },
      {
        skill: "OOP & Clean Design Patterns",
        matchKeys: ["oop"],
        levelTag: "Quick Win",
        whatToLearn: "Apply SOLID principles, dependency injection, and low-level design patterns cleanly.",
        howToImprove: "Implement a clean Low-Level Design (LLD) project like a parking lot or cache.",
      },
      {
        skill: "Git, CI/CD & Automated Testing",
        matchKeys: ["git", "cicd", "testing"],
        levelTag: "Next Step",
        whatToLearn: "Automate unit/integration tests, linting, and pull-request checks using GitHub Actions.",
        howToImprove: "Add 80%+ test coverage and a GitHub Actions CI workflow to your flagship repo.",
      },
      {
        skill: "Docker & Cloud Fundamentals",
        matchKeys: ["docker", "cloud", "kubernetes"],
        levelTag: "Next Step",
        whatToLearn: "Containerize backend services and deploy them cleanly with health checks and logs.",
        howToImprove: "Package a backend API + Postgres stack with Docker Compose and deploy live.",
      },
    ],
    stretchGaps: [
      {
        skill: "Distributed Consensus & Event-Driven Systems",
        levelTag: "Next Step",
        whatToLearn: "Handle idempotency, outbox patterns, Kafka consumers, and eventual consistency.",
        howToImprove: "Build an idempotent order-processing pipeline using Redis streams or Kafka.",
      },
      {
        skill: "Low-Level Concurrency & Performance Profiling",
        levelTag: "Next Step",
        whatToLearn: "Diagnose thread contention, GC pauses, memory leaks, and tail-latency spikes.",
        howToImprove: "Load-test your API with k6 and cut P99 latency by 40% via profiling.",
      },
      {
        skill: "Production Observability & Incident Debugging",
        levelTag: "Quick Win",
        whatToLearn: "Implement structured logging, RED metrics, and distributed tracing across services.",
        howToImprove: "Wire OpenTelemetry traces and Prometheus metrics into a sample service.",
      },
    ],
    courses: [
      {
        title: "MIT 6.006: Introduction to Algorithms",
        platform: "MIT OpenCourseWare",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "10 Weeks",
        skillsCovered: ["Data Structures & Algorithms", "OOP & Clean Design Patterns"],
        courseUrl: null,
        searchQuery: "6.006 Introduction to Algorithms",
      },
      {
        title: "Data Structures & Algorithms in Java / C++",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Data Structures & Algorithms", "Java / C++ / Go"],
        courseUrl: null,
        searchQuery: "Programming Data Structures and Algorithms",
      },
      {
        title: "Back End Development & REST APIs",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "5 Weeks",
        skillsCovered: ["REST APIs & Backend Services", "SQL & Relational Databases"],
        courseUrl: null,
        searchQuery: "Back End Development and APIs",
      },
      {
        title: "Relational Database Systems & SQL",
        platform: "Stanford OpenCourseWare",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "6 Weeks",
        skillsCovered: ["SQL & Relational Databases", "System Design & Scalability"],
        courseUrl: null,
        searchQuery: "Databases Relational Databases and SQL",
      },
      {
        title: "Cloud Native & Containerized Backend Apps",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Hours",
        skillsCovered: ["Docker & Cloud Fundamentals", "Git, CI/CD & Automated Testing"],
        courseUrl: null,
        searchQuery: "Build and Deploy Cloud Native Applications",
      },
      {
        title: "Git, GitHub Actions & Software Testing Path",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["Git, CI/CD & Automated Testing", "OOP & Clean Design Patterns"],
        courseUrl: null,
        searchQuery: "GitHub Actions automated testing",
      },
      {
        title: "Algorithms Specialization (Stanford)",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "10 Weeks",
        skillsCovered: ["Data Structures & Algorithms", "Java / C++ / Go"],
        courseUrl: null,
        searchQuery: "Algorithms Specialization Stanford",
      },
      {
        title: "System Design & Microservices Architecture Mastery",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "18 Hours",
        skillsCovered: ["System Design & Scalability", "REST APIs & Backend Services"],
        courseUrl: null,
        searchQuery: "Software Architecture System Design Microservices",
      },
      {
        title: "Java Spring Boot & Microservices Bootcamp",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "26 Hours",
        skillsCovered: ["Java / C++ / Go", "REST APIs & Backend Services", "SQL & Relational Databases"],
        courseUrl: null,
        searchQuery: "Spring Boot Microservices Java",
      },
      {
        title: "Software Engineering Professional Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "10 Weeks",
        skillsCovered: ["OOP & Clean Design Patterns", "Git, CI/CD & Automated Testing"],
        courseUrl: null,
        searchQuery: "IBM Full Stack Software Developer",
      },
      {
        title: "C++ & Systems Software Developer Nanodegree",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["Java / C++ / Go", "Data Structures & Algorithms"],
        courseUrl: null,
        searchQuery: "C++ Developer Nanodegree",
      },
      {
        title: "Distributed Systems & Cloud Software Architecture",
        platform: "edX",
        pricingType: "PAID",
        difficulty: "Advanced",
        duration: "8 Weeks",
        skillsCovered: ["System Design & Scalability", "Docker & Cloud Fundamentals"],
        courseUrl: null,
        searchQuery: "Software Architecture Distributed Systems",
      },
    ],
    jobs: [
      {
        roleTitle: "Software Development Engineer (SDE) Intern",
        category: "entry",
        level: "Internship",
        companyType: "Product Tech Giants & Unicorns",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹45K–90K / mo stipend",
        matchedSkills: ["Data Structures & Algorithms", "Java / C++ / Go"],
        skillsToLearn: ["System Design & Scalability", "Git, CI/CD & Automated Testing"],
        fitNote: "Classic SDE internship building scalable backend features with strong mentorship.",
      },
      {
        roleTitle: "SDE-1 (Backend & Core Systems)",
        category: "entry",
        level: "Entry-Level",
        companyType: "E-Commerce, FinTech & SaaS Companies",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹12–22 LPA",
        matchedSkills: ["SQL", "REST APIs"],
        skillsToLearn: ["System Design & Scalability", "Docker & Cloud Fundamentals"],
        fitNote: "Own API endpoints, relational data models, and production service reliability.",
      },
      {
        roleTitle: "Associate Software Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "Global Product MNCs",
        location: "Pune / Hyderabad",
        salaryRange: "₹8–14 LPA",
        matchedSkills: ["OOP", "Git & GitHub"],
        skillsToLearn: ["Data Structures & Algorithms", "SQL & Relational Databases"],
        fitNote: "Structured engineering rotational track covering APIs, testing, and cloud.",
      },
      {
        roleTitle: "Junior Backend Developer (Java / Go / Node)",
        category: "entry",
        level: "Entry-Level",
        companyType: "High-Growth Consumer Startups",
        location: "Bengaluru / Remote",
        salaryRange: "₹9–16 LPA",
        matchedSkills: ["REST APIs", "SQL"],
        skillsToLearn: ["Docker & Cloud Fundamentals", "Git, CI/CD & Automated Testing"],
        fitNote: "Ship high-traffic microservices and payment/user workflows rapidly.",
      },
      {
        roleTitle: "Software Development Engineer II (SDE-2)",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Tier-1 Product Tech & FinTech",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹22–40 LPA",
        matchedSkills: ["Data Structures & Algorithms", "System Design"],
        skillsToLearn: ["Docker & Cloud Fundamentals", "Observability"],
        fitNote: "Lead end-to-end distributed service architecture and technical design reviews.",
      },
      {
        roleTitle: "Backend Systems Engineer",
        category: "fulltime",
        level: "Full-Time",
        companyType: "Cloud, Payments & Developer Platforms",
        location: "Bengaluru / Remote",
        salaryRange: "₹18–34 LPA",
        matchedSkills: ["Java / C++ / Go", "SQL"],
        skillsToLearn: ["System Design & Scalability", "Docker & Cloud Fundamentals"],
        fitNote: "Build low-latency, high-throughput services handling millions of daily requests.",
      },
      {
        roleTitle: "Platform & Core Infrastructure SDE",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Enterprise SaaS & Global MNCs",
        location: "Hyderabad / Pune",
        salaryRange: "₹18–32 LPA",
        matchedSkills: ["Git & GitHub", "REST APIs"],
        skillsToLearn: ["System Design & Scalability", "Docker & Cloud Fundamentals"],
        fitNote: "Own shared auth, billing, and internal platform services across engineering teams.",
      },
      {
        roleTitle: "Distributed Systems Software Engineer",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Data Infrastructure & AI Platforms",
        location: "Bengaluru / Remote",
        salaryRange: "₹24–42 LPA",
        matchedSkills: ["Data Structures & Algorithms", "SQL"],
        skillsToLearn: ["System Design & Scalability", "Docker & Cloud Fundamentals"],
        fitNote: "Solve deep concurrency, storage, and fault-tolerance engineering challenges.",
      },
    ],
  },

  // 4. Data Scientist
  {
    id: "data-scientist",
    canonicalName: "Data Scientist",
    aliases: ["data scientist", "applied scientist", "decision scientist", "ml scientist"],
    requiredSkills: [
      {
        skill: "Python (Pandas & NumPy)",
        matchKeys: ["python", "pandas_numpy"],
        levelTag: "Core Focus",
        whatToLearn: "Perform vectorized data manipulation, cleaning, feature engineering, and EDA in Python.",
        howToImprove: "Publish a clean end-to-end EDA + feature pipeline notebook on a noisy dataset.",
      },
      {
        skill: "Statistical Inference & Probability",
        matchKeys: ["statistics"],
        levelTag: "Core Focus",
        whatToLearn: "Master hypothesis testing, confidence intervals, Bayesian reasoning, and distributions.",
        howToImprove: "Write a statistical decision memo quantifying uplift and confidence bounds.",
      },
      {
        skill: "Machine Learning (Scikit-Learn)",
        matchKeys: ["ml"],
        levelTag: "Core Focus",
        whatToLearn: "Build regression, classification, clustering, and gradient-boosted models with proper validation.",
        howToImprove: "Train an XGBoost churn model with stratified K-fold CV and SHAP explainability.",
      },
      {
        skill: "SQL & Data Warehousing",
        matchKeys: ["sql", "databases", "data_eng"],
        levelTag: "Core Focus",
        whatToLearn: "Write complex analytical SQL using CTEs, window functions, and warehouse joins.",
        howToImprove: "Build a cohort retention and funnel dataset purely in SQL.",
      },
      {
        skill: "Data Visualization & Storytelling",
        matchKeys: ["data_viz", "bi_tools"],
        levelTag: "Quick Win",
        whatToLearn: "Communicate model insights visually using Matplotlib, Seaborn, Plotly, or Tableau.",
        howToImprove: "Turn a model's feature importances into a crisp 5-slide executive readout.",
      },
      {
        skill: "A/B Testing & Experimentation",
        matchKeys: ["ab_testing", "product_analytics"],
        levelTag: "Core Focus",
        whatToLearn: "Design randomized experiments, compute sample sizes, detect novelty effects, and guard metrics.",
        howToImprove: "Simulate an end-to-end A/B test in Python with power analysis and p-value checks.",
      },
      {
        skill: "Deep Learning & NLP Basics",
        matchKeys: ["dl", "pytorch_tf", "llm_rag"],
        levelTag: "Next Step",
        whatToLearn: "Apply neural embeddings, text classification, and forecasting when tabular models plateau.",
        howToImprove: "Build a sentiment or topic-clustering pipeline using sentence embeddings.",
      },
      {
        skill: "Model Deployment & MLOps",
        matchKeys: ["docker", "mlops", "fastapi", "cloud"],
        levelTag: "Next Step",
        whatToLearn: "Package models cleanly with MLflow tracking, drift monitoring, and reproducible inference.",
        howToImprove: "Track model experiments in MLflow and serve predictions via a FastAPI app.",
      },
    ],
    stretchGaps: [
      {
        skill: "Causal Inference & Uplift Modeling",
        levelTag: "Next Step",
        whatToLearn: "Estimate treatment effects from observational data using propensity matching and DiD.",
        howToImprove: "Run a Difference-in-Differences case study on a marketing campaign dataset.",
      },
      {
        skill: "Time-Series Forecasting at Scale",
        levelTag: "Next Step",
        whatToLearn: "Model seasonality, anomalies, and demand forecasts with Prophet, ARIMA, and LightGBM.",
        howToImprove: "Build a multi-horizon retail demand forecasting benchmark with rolling validation.",
      },
      {
        skill: "Experimentation Platform Design",
        levelTag: "Quick Win",
        whatToLearn: "Handle network effects, CUPED variance reduction, and sequential testing in product teams.",
        howToImprove: "Implement CUPED variance reduction on a synthetic A/B test notebook.",
      },
    ],
    courses: [
      {
        title: "Data Science & Pandas / ML Micro-Courses",
        platform: "Kaggle Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "10 Hours",
        skillsCovered: ["Python (Pandas & NumPy)", "Machine Learning (Scikit-Learn)"],
        courseUrl: null,
        searchQuery: "Pandas Feature Engineering Machine Learning",
      },
      {
        title: "Data Analysis with Python Certification",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "5 Weeks",
        skillsCovered: ["Python (Pandas & NumPy)", "Data Visualization & Storytelling"],
        courseUrl: null,
        searchQuery: "Data Analysis with Python",
      },
      {
        title: "Statistical Learning (Hastie & Tibshirani)",
        platform: "Stanford OpenCourseWare",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Statistical Inference & Probability", "Machine Learning (Scikit-Learn)"],
        courseUrl: null,
        searchQuery: "Statistical Learning",
      },
      {
        title: "Data Science for Engineers (IIT Madras)",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Statistical Inference & Probability", "Python (Pandas & NumPy)"],
        courseUrl: null,
        searchQuery: "Data Science for Engineers IIT Madras",
      },
      {
        title: "A/B Testing & Data Science Fundamentals",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "6 Hours",
        skillsCovered: ["SQL & Data Warehousing", "A/B Testing & Experimentation"],
        courseUrl: null,
        searchQuery: "BigQuery Machine Learning Data Science",
      },
      {
        title: "Data Science & ML on Azure Learning Path",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Hours",
        skillsCovered: ["Model Deployment & MLOps", "Machine Learning (Scikit-Learn)"],
        courseUrl: null,
        searchQuery: "Data Scientist Machine Learning",
      },
      {
        title: "IBM Data Science Professional Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "10 Weeks",
        skillsCovered: ["Python (Pandas & NumPy)", "SQL & Data Warehousing", "Data Visualization & Storytelling"],
        courseUrl: null,
        searchQuery: "IBM Data Science Professional Certificate",
      },
      {
        title: "Applied Data Science with Python Specialization",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Machine Learning (Scikit-Learn)", "Data Visualization & Storytelling"],
        courseUrl: null,
        searchQuery: "Applied Data Science with Python Michigan",
      },
      {
        title: "Mathematics for Machine Learning & Data Science",
        platform: "DeepLearning.AI",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "6 Weeks",
        skillsCovered: ["Statistical Inference & Probability", "Machine Learning (Scikit-Learn)"],
        courseUrl: null,
        searchQuery: "Mathematics for Machine Learning and Data Science",
      },
      {
        title: "Complete Data Science, ML & A/B Testing Bootcamp",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "28 Hours",
        skillsCovered: ["A/B Testing & Experimentation", "Machine Learning (Scikit-Learn)"],
        courseUrl: null,
        searchQuery: "Data Science Machine Learning Bootcamp",
      },
      {
        title: "Data Scientist Nanodegree",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["A/B Testing & Experimentation", "Model Deployment & MLOps"],
        courseUrl: null,
        searchQuery: "Data Scientist Nanodegree",
      },
      {
        title: "Data Science MicroMasters (MIT / HarvardX)",
        platform: "edX",
        pricingType: "PAID",
        difficulty: "Advanced",
        duration: "12 Weeks",
        skillsCovered: ["Statistical Inference & Probability", "Deep Learning & NLP Basics"],
        courseUrl: null,
        searchQuery: "Data Science MicroMasters Statistics",
      },
    ],
    jobs: [
      {
        roleTitle: "Data Science Intern",
        category: "entry",
        level: "Internship",
        companyType: "E-Commerce, FinTech & Consumer Tech",
        location: "Bengaluru / Hybrid",
        salaryRange: "₹35K–65K / mo stipend",
        matchedSkills: ["Python", "SQL"],
        skillsToLearn: ["A/B Testing & Experimentation", "Machine Learning (Scikit-Learn)"],
        fitNote: "Run experiments, build predictive features, and analyze live user cohorts.",
      },
      {
        roleTitle: "Junior Data Scientist",
        category: "entry",
        level: "Entry-Level",
        companyType: "Analytics & Product Tech Companies",
        location: "Bengaluru / Mumbai",
        salaryRange: "₹9–15 LPA",
        matchedSkills: ["Python", "SQL"],
        skillsToLearn: ["Statistical Inference & Probability", "A/B Testing & Experimentation"],
        fitNote: "Build forecasting, churn, and pricing models with clear business KPIs.",
      },
      {
        roleTitle: "Associate Decision Scientist",
        category: "entry",
        level: "Entry-Level",
        companyType: "Banking, Consulting & SaaS Teams",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹8–14 LPA",
        matchedSkills: ["SQL", "Data Visualization"],
        skillsToLearn: ["Statistical Inference & Probability", "A/B Testing & Experimentation"],
        fitNote: "Turn noisy product datasets into crisp executive experimentation insights.",
      },
      {
        roleTitle: "Applied Analytics & ML Intern",
        category: "entry",
        level: "Internship",
        companyType: "Mobility & Logistics Platforms",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹30K–60K / mo stipend",
        matchedSkills: ["Python", "Pandas & NumPy"],
        skillsToLearn: ["SQL & Data Warehousing", "Machine Learning (Scikit-Learn)"],
        fitNote: "Work on ETA prediction, marketplace matching, and demand modeling.",
      },
      {
        roleTitle: "Data Scientist (Product & Experimentation)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "High-Growth Consumer Unicorns",
        location: "Bengaluru / Remote",
        salaryRange: "₹16–30 LPA",
        matchedSkills: ["Python", "SQL"],
        skillsToLearn: ["A/B Testing & Experimentation", "Statistical Inference & Probability"],
        fitNote: "Partner with PMs to design experiments and drive retention/conversion lifts.",
      },
      {
        roleTitle: "Applied Data Scientist (Risk & Pricing)",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "FinTech & Payments Leaders",
        location: "Bengaluru / Mumbai",
        salaryRange: "₹18–34 LPA",
        matchedSkills: ["Python", "Machine Learning"],
        skillsToLearn: ["Model Deployment & MLOps", "Statistical Inference & Probability"],
        fitNote: "Build fraud detection, credit scoring, and real-time risk models at scale.",
      },
      {
        roleTitle: "Data Scientist (NLP & GenAI Analytics)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "Enterprise SaaS & Global MNCs",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹16–32 LPA",
        matchedSkills: ["Python", "SQL"],
        skillsToLearn: ["Deep Learning & NLP Basics", "Model Deployment & MLOps"],
        fitNote: "Combine statistical rigor with modern embeddings and LLM evaluation.",
      },
      {
        roleTitle: "Senior Product Data Scientist",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Global Tech & SaaS Platforms",
        location: "Bengaluru / Remote",
        salaryRange: "₹24–42 LPA",
        matchedSkills: ["SQL", "Statistical Inference"],
        skillsToLearn: ["Causal Inference", "Model Deployment & MLOps"],
        fitNote: "Shape roadmap bets through rigorous causal inference and experimentation.",
      },
    ],
  },

  // 5. Full Stack Developer
  {
    id: "full-stack-developer",
    canonicalName: "Full Stack Developer",
    aliases: ["full stack developer", "full-stack developer", "fullstack developer", "full stack engineer", "mern stack developer", "web developer"],
    requiredSkills: [
      {
        skill: "React / Next.js",
        matchKeys: ["react", "nextjs"],
        levelTag: "Core Focus",
        whatToLearn: "Build modular, accessible React/Next.js apps with clean state, routing, and data fetching.",
        howToImprove: "Build a multi-view React/Next.js app with optimistic updates and responsive layout.",
      },
      {
        skill: "Node.js / Express Backend",
        matchKeys: ["nodejs", "fastapi"],
        levelTag: "Core Focus",
        whatToLearn: "Architect structured Express/Node APIs with middleware, validation, and secure auth.",
        howToImprove: "Create a typed Node/Express REST server with JWT sessions and rate limiting.",
      },
      {
        skill: "TypeScript End-to-End",
        matchKeys: ["typescript"],
        levelTag: "Core Focus",
        whatToLearn: "Share strict TypeScript interfaces and schema validation across frontend and backend.",
        howToImprove: "Migrate a full-stack project to strict TypeScript with Zod request validation.",
      },
      {
        skill: "PostgreSQL / MongoDB",
        matchKeys: ["databases", "sql"],
        levelTag: "Core Focus",
        whatToLearn: "Model normalized schemas, indexes, migrations, and fast queries with Prisma or SQL.",
        howToImprove: "Design a multi-entity Postgres schema with migrations and seed scripts.",
      },
      {
        skill: "REST & GraphQL APIs",
        matchKeys: ["apis"],
        levelTag: "Quick Win",
        whatToLearn: "Design clean API contracts, pagination, error envelopes, and real-time webhook flows.",
        howToImprove: "Document and test all CRUD + search endpoints with clean HTTP status handling.",
      },
      {
        skill: "HTML, CSS & Tailwind",
        matchKeys: ["html_css", "tailwind"],
        levelTag: "Quick Win",
        whatToLearn: "Craft crisp, responsive, accessible interfaces with modern CSS Grid, Flexbox, and Tailwind.",
        howToImprove: "Build a responsive SaaS dashboard passing keyboard accessibility and mobile checks.",
      },
      {
        skill: "Docker & Cloud Deployment",
        matchKeys: ["docker", "cloud", "cicd"],
        levelTag: "Next Step",
        whatToLearn: "Containerize full-stack apps and deploy with CI/CD pipelines and environment configs.",
        howToImprove: "Dockerize your React + Node + Postgres app and deploy it with automated CI.",
      },
      {
        skill: "Git & Automated Testing",
        matchKeys: ["git", "testing"],
        levelTag: "Next Step",
        whatToLearn: "Write unit, API integration, and E2E Playwright/Vitest tests to ship confidently.",
        howToImprove: "Add Vitest API tests and a Playwright smoke test covering login and core CRUD.",
      },
    ],
    stretchGaps: [
      {
        skill: "Web Performance & Core Web Vitals",
        levelTag: "Quick Win",
        whatToLearn: "Optimize bundle splitting, caching headers, image loading, and SSR streaming.",
        howToImprove: "Audit a live app with Lighthouse and push Performance & Accessibility above 95.",
      },
      {
        skill: "Redis Caching & Real-Time WebSockets",
        levelTag: "Next Step",
        whatToLearn: "Add low-latency pub/sub updates, session caching, and background job queues.",
        howToImprove: "Add live collaborative status updates backed by Redis pub/sub.",
      },
      {
        skill: "Web Security (Auth, CSRF & XSS)",
        levelTag: "Next Step",
        whatToLearn: "Harden cookies, CORS, OAuth flows, input sanitization, and role-based access control.",
        howToImprove: "Implement HttpOnly refresh tokens and RBAC route guards on an Express API.",
      },
    ],
    courses: [
      {
        title: "Full Stack Open (University of Helsinki)",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "10 Weeks",
        skillsCovered: ["React / Next.js", "Node.js / Express Backend", "TypeScript End-to-End"],
        courseUrl: null,
        searchQuery: "Full Stack Web Development React Node",
      },
      {
        title: "Responsive Web Design & JavaScript Algorithms",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Weeks",
        skillsCovered: ["HTML, CSS & Tailwind", "TypeScript End-to-End"],
        courseUrl: null,
        searchQuery: "Responsive Web Design JavaScript",
      },
      {
        title: "CS50's Web Programming with JavaScript & SQL",
        platform: "edX",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["PostgreSQL / MongoDB", "REST & GraphQL APIs"],
        courseUrl: null,
        searchQuery: "CS50 Web Programming",
      },
      {
        title: "Build Web Apps with TypeScript & Node.js",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "8 Hours",
        skillsCovered: ["TypeScript End-to-End", "Node.js / Express Backend"],
        courseUrl: null,
        searchQuery: "Build JavaScript applications Node.js TypeScript",
      },
      {
        title: "Deploy Containerized Full-Stack Web Apps",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "6 Hours",
        skillsCovered: ["Docker & Cloud Deployment", "REST & GraphQL APIs"],
        courseUrl: null,
        searchQuery: "Cloud Run Full Stack Web App",
      },
      {
        title: "Modern Web Application Architecture (IIT)",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["PostgreSQL / MongoDB", "REST & GraphQL APIs"],
        courseUrl: null,
        searchQuery: "Modern Application Development",
      },
      {
        title: "Meta Front-End & Back-End Developer Certificates",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "10 Weeks",
        skillsCovered: ["React / Next.js", "REST & GraphQL APIs", "Git & Automated Testing"],
        courseUrl: null,
        searchQuery: "Meta Front-End Developer Professional Certificate",
      },
      {
        title: "React, Next.js & TypeScript Complete Guide",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "28 Hours",
        skillsCovered: ["React / Next.js", "TypeScript End-to-End", "HTML, CSS & Tailwind"],
        courseUrl: null,
        searchQuery: "React Next.js TypeScript Complete Guide",
      },
      {
        title: "Node.js, Express, PostgreSQL & MongoDB Bootcamp",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "24 Hours",
        skillsCovered: ["Node.js / Express Backend", "PostgreSQL / MongoDB", "REST & GraphQL APIs"],
        courseUrl: null,
        searchQuery: "Node.js Express MongoDB PostgreSQL Bootcamp",
      },
      {
        title: "IBM Full Stack Software Developer Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "10 Weeks",
        skillsCovered: ["Docker & Cloud Deployment", "Node.js / Express Backend"],
        courseUrl: null,
        searchQuery: "IBM Full Stack Software Developer",
      },
      {
        title: "Full Stack JavaScript Developer Nanodegree",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["TypeScript End-to-End", "PostgreSQL / MongoDB", "Docker & Cloud Deployment"],
        courseUrl: null,
        searchQuery: "Full Stack JavaScript Developer Nanodegree",
      },
      {
        title: "Automated Testing & CI/CD for Modern Web Apps",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Hours",
        skillsCovered: ["Git & Automated Testing", "Docker & Cloud Deployment"],
        courseUrl: null,
        searchQuery: "Playwright Jest React Testing CI CD",
      },
    ],
    jobs: [
      {
        roleTitle: "Full Stack Developer Intern (React / Node)",
        category: "entry",
        level: "Internship",
        companyType: "SaaS & Consumer Tech Startups",
        location: "Bengaluru / Remote",
        salaryRange: "₹25K–55K / mo stipend",
        matchedSkills: ["React", "JavaScript"],
        skillsToLearn: ["TypeScript End-to-End", "PostgreSQL / MongoDB"],
        fitNote: "Ship real user-facing screens and backend endpoints every sprint.",
      },
      {
        roleTitle: "Junior Full Stack Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "High-Growth Product Startups",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹8–15 LPA",
        matchedSkills: ["React", "Node.js"],
        skillsToLearn: ["Docker & Cloud Deployment", "Git & Automated Testing"],
        fitNote: "Own end-to-end product slices from Figma handoff to database migrations.",
      },
      {
        roleTitle: "Associate Web Application Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "Enterprise SaaS & Global MNCs",
        location: "Pune / Chennai",
        salaryRange: "₹7–13 LPA",
        matchedSkills: ["HTML & CSS", "SQL"],
        skillsToLearn: ["React / Next.js", "TypeScript End-to-End"],
        fitNote: "Modernize enterprise web portals with clean TypeScript and REST APIs.",
      },
      {
        roleTitle: "Frontend-Leaning Full Stack Intern",
        category: "entry",
        level: "Internship",
        companyType: "AI Tooling & Design Startups",
        location: "Remote / Bengaluru",
        salaryRange: "₹30K–60K / mo stipend",
        matchedSkills: ["React", "Tailwind CSS"],
        skillsToLearn: ["Node.js / Express Backend", "REST & GraphQL APIs"],
        fitNote: "Build snappy interactive interfaces backed by modern API routes.",
      },
      {
        roleTitle: "Full Stack Engineer (TypeScript & Cloud)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "B2B SaaS & FinTech Companies",
        location: "Bengaluru / Remote",
        salaryRange: "₹14–26 LPA",
        matchedSkills: ["TypeScript", "React"],
        skillsToLearn: ["Docker & Cloud Deployment", "Git & Automated Testing"],
        fitNote: "Architect resilient end-to-end web products serving global customers.",
      },
      {
        roleTitle: "Product Engineer (Next.js / Postgres)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "AI-First & Developer Tools Startups",
        location: "Remote / Bengaluru",
        salaryRange: "₹16–30 LPA",
        matchedSkills: ["React", "Node.js"],
        skillsToLearn: ["PostgreSQL / MongoDB", "Docker & Cloud Deployment"],
        fitNote: "High-agency role owning UX craft, backend APIs, and rapid experimentation.",
      },
      {
        roleTitle: "Senior Full Stack Developer (MERN / PERN)",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "E-Commerce & Consumer Unicorns",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹18–34 LPA",
        matchedSkills: ["Node.js", "PostgreSQL / MongoDB"],
        skillsToLearn: ["Docker & Cloud Deployment", "System Design"],
        fitNote: "Lead performance optimization, API architecture, and cross-team web delivery.",
      },
      {
        roleTitle: "Full Stack Platform Developer",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Global Product MNCs",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹15–28 LPA",
        matchedSkills: ["TypeScript", "REST & GraphQL APIs"],
        skillsToLearn: ["Git & Automated Testing", "Docker & Cloud Deployment"],
        fitNote: "Build internal developer portals, design systems, and cloud service UIs.",
      },
    ],
  },

  // 6. Data Analyst
  {
    id: "data-analyst",
    canonicalName: "Data Analyst",
    aliases: ["data analyst", "business analyst", "business intelligence analyst", "bi analyst", "product analyst", "analytics analyst"],
    requiredSkills: [
      {
        skill: "Advanced SQL",
        matchKeys: ["sql", "databases"],
        levelTag: "Core Focus",
        whatToLearn: "Master CTEs, window functions, cohort joins, and aggregations for business reporting.",
        howToImprove: "Solve 30 SQL business case queries covering retention, churn, and revenue growth.",
      },
      {
        skill: "Power BI / Tableau",
        matchKeys: ["bi_tools", "data_viz"],
        levelTag: "Core Focus",
        whatToLearn: "Design clean executive dashboards with DAX/calculated fields, drill-downs, and KPI cards.",
        howToImprove: "Publish an interactive Sales & Retention dashboard in Power BI or Tableau Public.",
      },
      {
        skill: "Excel & Statistical Modeling",
        matchKeys: ["excel"],
        levelTag: "Quick Win",
        whatToLearn: "Build dynamic PivotTables, XLOOKUP models, Power Query transforms, and forecast sheets.",
        howToImprove: "Create an automated KPI tracker workbook with Power Query and scenario tabs.",
      },
      {
        skill: "Python (Data Wrangling)",
        matchKeys: ["python", "pandas_numpy"],
        levelTag: "Core Focus",
        whatToLearn: "Automate messy CSV cleaning, merges, and exploratory charts using Pandas and Seaborn.",
        howToImprove: "Write a reusable Python cleaning script that prepares raw exports for BI dashboards.",
      },
      {
        skill: "Statistics & KPI Analysis",
        matchKeys: ["statistics"],
        levelTag: "Core Focus",
        whatToLearn: "Apply descriptive stats, variance, correlation, and hypothesis testing to diagnose metric dips.",
        howToImprove: "Write a 1-page root-cause analysis diagnosing a 15% funnel drop using stats.",
      },
      {
        skill: "Data Cleaning & ETL Basics",
        matchKeys: ["data_eng", "sql"],
        levelTag: "Next Step",
        whatToLearn: "Handle duplicates, schema drift, missing timestamps, and clean staging tables reliably.",
        howToImprove: "Build a documented raw-to-clean SQL/dbt data transformation workflow.",
      },
      {
        skill: "A/B Testing & Funnel Analytics",
        matchKeys: ["ab_testing", "product_analytics"],
        levelTag: "Next Step",
        whatToLearn: "Track conversion funnels, cohort retention curves, and significance in product experiments.",
        howToImprove: "Analyze a multi-step checkout funnel dataset and recommend 2 high-leverage fixes.",
      },
      {
        skill: "Business Storytelling & Communication",
        matchKeys: ["client_comm", "product_strategy"],
        levelTag: "Quick Win",
        whatToLearn: "Translate complex charts into crisp So-What recommendations for non-technical leaders.",
        howToImprove: "Summarize one portfolio analysis into a 5-slide executive decision deck.",
      },
    ],
    stretchGaps: [
      {
        skill: "Analytics Engineering with dbt",
        levelTag: "Next Step",
        whatToLearn: "Version-control BI metrics with modular SQL models and automated freshness tests.",
        howToImprove: "Build a clean 4-model dbt repo powering your KPI dashboard.",
      },
      {
        skill: "Self-Serve BI & Semantic Layer Design",
        levelTag: "Quick Win",
        whatToLearn: "Standardize company-wide KPI definitions so finance and product numbers never conflict.",
        howToImprove: "Publish a data dictionary and metric lineage sheet alongside a BI dashboard.",
      },
      {
        skill: "Automated Reporting & Anomaly Alerts",
        levelTag: "Next Step",
        whatToLearn: "Schedule SQL/Python health checks that alert teams immediately when key KPIs deviate.",
        howToImprove: "Automate a weekly KPI digest script with threshold-based anomaly flags.",
      },
    ],
    courses: [
      {
        title: "Intro to SQL & Advanced SQL",
        platform: "Kaggle Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "7 Hours",
        skillsCovered: ["Advanced SQL", "Data Cleaning & ETL Basics"],
        courseUrl: null,
        searchQuery: "Advanced SQL",
      },
      {
        title: "Microsoft Power BI Data Analyst Learning Path",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "10 Hours",
        skillsCovered: ["Power BI / Tableau", "Business Storytelling & Communication"],
        courseUrl: null,
        searchQuery: "Power BI Data Analyst",
      },
      {
        title: "Data Analysis with Python (Pandas & NumPy)",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "5 Weeks",
        skillsCovered: ["Python (Data Wrangling)", "Statistics & KPI Analysis"],
        courseUrl: null,
        searchQuery: "Data Analysis with Python",
      },
      {
        title: "Data Analyst Learning Path (BigQuery & Looker)",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Hours",
        skillsCovered: ["Advanced SQL", "Power BI / Tableau"],
        courseUrl: null,
        searchQuery: "Data Analyst Learning Path BigQuery",
      },
      {
        title: "Business Analytics & Data Mining (IIT Roorkee)",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Statistics & KPI Analysis", "Excel & Statistical Modeling"],
        courseUrl: null,
        searchQuery: "Business Analytics Data Mining",
      },
      {
        title: "Pandas & Data Visualization Micro-Courses",
        platform: "Kaggle Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["Python (Data Wrangling)", "Power BI / Tableau"],
        courseUrl: null,
        searchQuery: "Data Visualization Pandas",
      },
      {
        title: "Google Data Analytics Professional Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "10 Weeks",
        skillsCovered: ["Advanced SQL", "Excel & Statistical Modeling", "Business Storytelling & Communication"],
        courseUrl: null,
        searchQuery: "Google Data Analytics Professional Certificate",
      },
      {
        title: "Microsoft Power BI Desktop & DAX Mastery",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "18 Hours",
        skillsCovered: ["Power BI / Tableau", "Data Cleaning & ETL Basics"],
        courseUrl: null,
        searchQuery: "Microsoft Power BI Desktop Business Intelligence",
      },
      {
        title: "SQL & Tableau Business Intelligence Bootcamp",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "16 Hours",
        skillsCovered: ["Advanced SQL", "Power BI / Tableau"],
        courseUrl: null,
        searchQuery: "Tableau SQL Data Analytics Bootcamp",
      },
      {
        title: "Excel Skills for Business Specialization",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "6 Weeks",
        skillsCovered: ["Excel & Statistical Modeling", "Business Storytelling & Communication"],
        courseUrl: null,
        searchQuery: "Excel Skills for Business",
      },
      {
        title: "Data Analyst Nanodegree",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["Python (Data Wrangling)", "Statistics & KPI Analysis", "A/B Testing & Funnel Analytics"],
        courseUrl: null,
        searchQuery: "Data Analyst Nanodegree",
      },
      {
        title: "Data Analytics & Visualization Professional Certificate",
        platform: "edX",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Power BI / Tableau", "Business Storytelling & Communication"],
        courseUrl: null,
        searchQuery: "IBM Data Analytics Professional Certificate",
      },
    ],
    jobs: [
      {
        roleTitle: "Data Analyst Intern",
        category: "entry",
        level: "Internship",
        companyType: "E-Commerce, SaaS & D2C Startups",
        location: "Bengaluru / Remote",
        salaryRange: "₹20K–45K / mo stipend",
        matchedSkills: ["SQL", "Excel"],
        skillsToLearn: ["Power BI / Tableau", "Python (Data Wrangling)"],
        fitNote: "Build weekly growth dashboards and answer ad-hoc product KPI questions.",
      },
      {
        roleTitle: "Junior Data / Business Analyst",
        category: "entry",
        level: "Entry-Level",
        companyType: "FinTech, Consulting & Retail Teams",
        location: "Bengaluru / Mumbai",
        salaryRange: "₹6–11 LPA",
        matchedSkills: ["SQL", "Excel"],
        skillsToLearn: ["Power BI / Tableau", "Business Storytelling & Communication"],
        fitNote: "Own operational KPI reporting and executive performance reviews.",
      },
      {
        roleTitle: "Associate Product Analyst",
        category: "entry",
        level: "Entry-Level",
        companyType: "Consumer Apps & SaaS Platforms",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹7–13 LPA",
        matchedSkills: ["SQL", "Python"],
        skillsToLearn: ["A/B Testing & Funnel Analytics", "Statistics & KPI Analysis"],
        fitNote: "Analyze user funnels, feature adoption, and onboarding drop-offs.",
      },
      {
        roleTitle: "BI & Reporting Analyst (Power BI / Tableau)",
        category: "entry",
        level: "Entry-Level",
        companyType: "Analytics Firms & Global GCCs",
        location: "Hyderabad / Pune",
        salaryRange: "₹6–12 LPA",
        matchedSkills: ["Power BI / Tableau", "SQL"],
        skillsToLearn: ["Data Cleaning & ETL Basics", "Excel & Statistical Modeling"],
        fitNote: "Design clean self-serve BI suites for finance, supply chain, and sales teams.",
      },
      {
        roleTitle: "Data Analyst (Growth & Product)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "High-Growth Tech & Consumer Unicorns",
        location: "Bengaluru / Remote",
        salaryRange: "₹10–18 LPA",
        matchedSkills: ["Advanced SQL", "Python"],
        skillsToLearn: ["A/B Testing & Funnel Analytics", "Business Storytelling & Communication"],
        fitNote: "Partner with growth and product squads to uncover high-ROI retention levers.",
      },
      {
        roleTitle: "Business Intelligence (BI) Engineer",
        category: "fulltime",
        level: "Full-Time",
        companyType: "Global Product MNCs & E-Commerce",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹12–22 LPA",
        matchedSkills: ["Advanced SQL", "Power BI / Tableau"],
        skillsToLearn: ["Data Cleaning & ETL Basics", "Python (Data Wrangling)"],
        fitNote: "Combine strong SQL modeling with automated executive BI dashboards.",
      },
      {
        roleTitle: "Senior Revenue & Marketing Data Analyst",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "B2B SaaS & FinTech Leaders",
        location: "Bengaluru / Mumbai",
        salaryRange: "₹12–20 LPA",
        matchedSkills: ["SQL", "Excel"],
        skillsToLearn: ["Statistics & KPI Analysis", "A/B Testing & Funnel Analytics"],
        fitNote: "Drive attribution modeling, LTV/CAC forecasting, and quarterly planning.",
      },
      {
        roleTitle: "Lead Product & Strategy Analyst",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Enterprise SaaS & Global GCCs",
        location: "Bengaluru / Remote",
        salaryRange: "₹15–26 LPA",
        matchedSkills: ["Advanced SQL", "Power BI / Tableau"],
        skillsToLearn: ["Business Storytelling & Communication", "A/B Testing & Funnel Analytics"],
        fitNote: "Own company-wide metric governance and advise leadership on strategic bets.",
      },
    ],
  },

  // 7. Cloud & DevOps Engineer
  {
    id: "cloud-devops-engineer",
    canonicalName: "Cloud & DevOps Engineer",
    aliases: ["cloud & devops engineer", "cloud and devops engineer", "devops engineer", "cloud engineer", "sre", "site reliability engineer", "cloud & devops architect"],
    requiredSkills: [
      {
        skill: "AWS / Azure / GCP",
        matchKeys: ["cloud"],
        levelTag: "Core Focus",
        whatToLearn: "Provision VPCs, IAM roles, managed compute, object storage, and load balancers securely.",
        howToImprove: "Architect a multi-tier cloud web app using least-privilege IAM and private subnets.",
      },
      {
        skill: "Docker & Containerization",
        matchKeys: ["docker"],
        levelTag: "Core Focus",
        whatToLearn: "Write slim multi-stage Dockerfiles, health checks, and local Compose stacks.",
        howToImprove: "Shrink an app image by 60%+ using multi-stage builds and non-root users.",
      },
      {
        skill: "Kubernetes & Orchestration",
        matchKeys: ["kubernetes"],
        levelTag: "Core Focus",
        whatToLearn: "Manage pods, deployments, ingress, ConfigMaps, autoscaling, and Helm charts.",
        howToImprove: "Deploy a 2-service app to Minikube/kind with readiness probes and HPA.",
      },
      {
        skill: "Linux Administration & Bash",
        matchKeys: ["bash", "python"],
        levelTag: "Core Focus",
        whatToLearn: "Debug processes, systemd services, file permissions, DNS, and write automation scripts.",
        howToImprove: "Write a Bash/Python health-check and automated log-rotation utility on Linux.",
      },
      {
        skill: "Terraform (Infrastructure as Code)",
        matchKeys: ["terraform"],
        levelTag: "Core Focus",
        whatToLearn: "Declare reproducible cloud networks, clusters, and state backends cleanly in Terraform.",
        howToImprove: "Provision a VPC + compute service with reusable Terraform modules and remote state.",
      },
      {
        skill: "CI/CD Pipelines",
        matchKeys: ["cicd", "git"],
        levelTag: "Quick Win",
        whatToLearn: "Automate builds, tests, vulnerability scans, and zero-downtime rollouts in GitHub Actions.",
        howToImprove: "Create a CI/CD pipeline that tests, builds, pushes to registry, and deploys on merge.",
      },
      {
        skill: "Monitoring & Observability",
        matchKeys: ["observability"],
        levelTag: "Next Step",
        whatToLearn: "Instrument Prometheus metrics, Grafana dashboards, structured logs, and SLO alerts.",
        howToImprove: "Spin up Prometheus + Grafana to monitor API latency, CPU, and error budgets.",
      },
      {
        skill: "Cloud Networking & Security",
        matchKeys: ["network_sec", "cloud_sec"],
        levelTag: "Next Step",
        whatToLearn: "Configure TLS, security groups, secrets managers, and least-privilege network policies.",
        howToImprove: "Audit a cloud stack for public buckets, open ports, and hardcoded credentials.",
      },
    ],
    stretchGaps: [
      {
        skill: "GitOps with ArgoCD & Progressive Delivery",
        levelTag: "Next Step",
        whatToLearn: "Automate declarative Kubernetes rollouts with canary releases and instant rollbacks.",
        howToImprove: "Configure ArgoCD to sync a Helm chart repository to a local cluster.",
      },
      {
        skill: "FinOps & Cloud Cost Optimization",
        levelTag: "Quick Win",
        whatToLearn: "Rightsizing compute, spot instances, autoscaling policies, and storage lifecycle rules.",
        howToImprove: "Document a cloud cost-reduction checklist saving 30% on a sample architecture.",
      },
      {
        skill: "Incident Response & Chaos Engineering",
        levelTag: "Next Step",
        whatToLearn: "Run blameless postmortems, define SLIs/SLOs, and test failover resilience.",
        howToImprove: "Write a concise incident runbook and simulate a pod failure recovery drill.",
      },
    ],
    courses: [
      {
        title: "Cloud DevOps & SRE Learning Path",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "12 Hours",
        skillsCovered: ["AWS / Azure / GCP", "CI/CD Pipelines", "Monitoring & Observability"],
        courseUrl: null,
        searchQuery: "Cloud DevOps Engineer Learning Path",
      },
      {
        title: "DevOps & Kubernetes Fundamentals",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "10 Hours",
        skillsCovered: ["Kubernetes & Orchestration", "CI/CD Pipelines"],
        courseUrl: null,
        searchQuery: "DevOps Engineer Kubernetes CI CD",
      },
      {
        title: "Docker, Linux & DevOps Full Course",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "8 Hours",
        skillsCovered: ["Docker & Containerization", "Linux Administration & Bash"],
        courseUrl: null,
        searchQuery: "Docker Kubernetes DevOps Course",
      },
      {
        title: "Cloud Computing & Distributed Systems (IIT Kharagpur)",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["AWS / Azure / GCP", "Cloud Networking & Security"],
        courseUrl: null,
        searchQuery: "Cloud Computing IIT Kharagpur",
      },
      {
        title: "Introduction to Kubernetes & Cloud Native (Linux Foundation)",
        platform: "edX",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "6 Weeks",
        skillsCovered: ["Kubernetes & Orchestration", "Docker & Containerization"],
        courseUrl: null,
        searchQuery: "Introduction to Kubernetes Linux Foundation",
      },
      {
        title: "Terraform & Infrastructure Automation Labs",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "6 Hours",
        skillsCovered: ["Terraform (Infrastructure as Code)", "AWS / Azure / GCP"],
        courseUrl: null,
        searchQuery: "Terraform Infrastructure as Code",
      },
      {
        title: "AWS Cloud Solutions Architect Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["AWS / Azure / GCP", "Cloud Networking & Security"],
        courseUrl: null,
        searchQuery: "AWS Cloud Solutions Architect Professional Certificate",
      },
      {
        title: "Docker & Kubernetes: The Complete Practical Guide",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "22 Hours",
        skillsCovered: ["Docker & Containerization", "Kubernetes & Orchestration"],
        courseUrl: null,
        searchQuery: "Docker and Kubernetes Complete Guide",
      },
      {
        title: "HashiCorp Terraform & GitHub Actions Mastery",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "16 Hours",
        skillsCovered: ["Terraform (Infrastructure as Code)", "CI/CD Pipelines"],
        courseUrl: null,
        searchQuery: "Terraform Associate AWS DevOps",
      },
      {
        title: "Cloud DevOps Engineer Nanodegree",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["CI/CD Pipelines", "Kubernetes & Orchestration", "Monitoring & Observability"],
        courseUrl: null,
        searchQuery: "Cloud DevOps Engineer Nanodegree",
      },
      {
        title: "IBM DevOps & Software Engineering Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "10 Weeks",
        skillsCovered: ["CI/CD Pipelines", "Docker & Containerization", "Linux Administration & Bash"],
        courseUrl: null,
        searchQuery: "IBM DevOps and Software Engineering",
      },
      {
        title: "Prometheus, Grafana & Site Reliability Engineering",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "14 Hours",
        skillsCovered: ["Monitoring & Observability", "Kubernetes & Orchestration"],
        courseUrl: null,
        searchQuery: "Prometheus Grafana Monitoring DevOps",
      },
    ],
    jobs: [
      {
        roleTitle: "Cloud & DevOps Intern",
        category: "entry",
        level: "Internship",
        companyType: "SaaS & Cloud Infrastructure Startups",
        location: "Bengaluru / Hybrid",
        salaryRange: "₹30K–55K / mo stipend",
        matchedSkills: ["Linux & Bash", "Git & GitHub"],
        skillsToLearn: ["Docker & Containerization", "CI/CD Pipelines"],
        fitNote: "Automate build pipelines and help containerize staging environments.",
      },
      {
        roleTitle: "Junior DevOps / Cloud Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "Product Tech & FinTech Companies",
        location: "Bengaluru / Pune",
        salaryRange: "₹8–14 LPA",
        matchedSkills: ["AWS / Azure / GCP", "Docker"],
        skillsToLearn: ["Terraform (Infrastructure as Code)", "Kubernetes & Orchestration"],
        fitNote: "Maintain CI/CD runners, container builds, and cloud staging stacks.",
      },
      {
        roleTitle: "Associate Site Reliability Engineer (SRE)",
        category: "entry",
        level: "Entry-Level",
        companyType: "Global Product MNCs & E-Commerce",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹9–16 LPA",
        matchedSkills: ["Linux & Bash", "Python"],
        skillsToLearn: ["Monitoring & Observability", "Kubernetes & Orchestration"],
        fitNote: "Focus on uptime automation, alerting hygiene, and incident tooling.",
      },
      {
        roleTitle: "Cloud Support & Infrastructure Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "Cloud Providers & Enterprise Tech",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹8–15 LPA",
        matchedSkills: ["AWS / Azure / GCP", "Linux & Bash"],
        skillsToLearn: ["Cloud Networking & Security", "Terraform (Infrastructure as Code)"],
        fitNote: "Troubleshoot real production cloud networking, IAM, and compute workloads.",
      },
      {
        roleTitle: "Cloud & DevOps Engineer (AWS / K8s)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "High-Growth SaaS & FinTech Scale-Ups",
        location: "Bengaluru / Remote",
        salaryRange: "₹15–28 LPA",
        matchedSkills: ["Docker", "AWS / Azure / GCP"],
        skillsToLearn: ["Kubernetes & Orchestration", "Terraform (Infrastructure as Code)"],
        fitNote: "Own production Kubernetes clusters, IaC modules, and zero-downtime deploys.",
      },
      {
        roleTitle: "Site Reliability Engineer (SRE)",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Consumer Unicorns & Payments Platforms",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹18–34 LPA",
        matchedSkills: ["Linux & Bash", "AWS / Azure / GCP"],
        skillsToLearn: ["Monitoring & Observability", "Kubernetes & Orchestration"],
        fitNote: "Drive 99.99% reliability, SLO budgets, and automated failover systems.",
      },
      {
        roleTitle: "Platform & Infrastructure Engineer",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "AI & Enterprise Software Companies",
        location: "Bengaluru / Remote",
        salaryRange: "₹18–32 LPA",
        matchedSkills: ["Terraform (IaC)", "CI/CD Pipelines"],
        skillsToLearn: ["Kubernetes & Orchestration", "Cloud Networking & Security"],
        fitNote: "Build golden paved-road infrastructure and internal developer platforms.",
      },
      {
        roleTitle: "Senior Cloud Infrastructure Architect",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Global Product MNCs",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹24–42 LPA",
        matchedSkills: ["AWS / Azure / GCP", "Kubernetes"],
        skillsToLearn: ["Cloud Networking & Security", "Monitoring & Observability"],
        fitNote: "Lead multi-region resilience, security governance, and cloud FinOps.",
      },
    ],
  },

  // 8. Cybersecurity Engineer
  {
    id: "cybersecurity-engineer",
    canonicalName: "Cybersecurity Engineer",
    aliases: ["cybersecurity engineer", "security engineer", "infosec engineer", "appsec engineer", "soc analyst", "penetration tester", "ethical hacker"],
    requiredSkills: [
      {
        skill: "Network Security & Protocols",
        matchKeys: ["network_sec"],
        levelTag: "Core Focus",
        whatToLearn: "Inspect TCP/IP, DNS, TLS handshakes, firewalls, packet captures, and zero-trust segmentation.",
        howToImprove: "Analyze a real Wireshark PCAP trace and document suspicious traffic indicators.",
      },
      {
        skill: "Ethical Hacking & Pentesting",
        matchKeys: ["pentest"],
        levelTag: "Core Focus",
        whatToLearn: "Perform authorized reconnaissance, vulnerability verification, and remediation reporting.",
        howToImprove: "Complete 10 TryHackMe/HackTheBox labs and write clean executive remediation reports.",
      },
      {
        skill: "OWASP & Web Application Security",
        matchKeys: ["owasp"],
        levelTag: "Core Focus",
        whatToLearn: "Identify and remediate OWASP Top 10 flaws including XSS, SQLi, SSRF, and broken auth.",
        howToImprove: "Audit an intentionally vulnerable web app with Burp Suite and patch 5 flaws.",
      },
      {
        skill: "SIEM & Threat Detection",
        matchKeys: ["siem", "observability"],
        levelTag: "Core Focus",
        whatToLearn: "Correlate security telemetry, write detection rules, and map incidents to MITRE ATT&CK.",
        howToImprove: "Build a Wazuh or Splunk home lab with 3 custom brute-force/anomaly alert rules.",
      },
      {
        skill: "Linux & Python Security Scripting",
        matchKeys: ["bash", "python"],
        levelTag: "Quick Win",
        whatToLearn: "Harden Linux hosts and write Python scripts to automate log triage and security checks.",
        howToImprove: "Build a Python script that parses auth logs and flags anomalous login bursts.",
      },
      {
        skill: "Cloud Security & IAM",
        matchKeys: ["cloud_sec", "cloud"],
        levelTag: "Next Step",
        whatToLearn: "Enforce least-privilege IAM, KMS encryption, WAF rules, and cloud posture scanning.",
        howToImprove: "Run a CIS benchmark audit on a cloud sandbox and remediate IAM over-permissions.",
      },
      {
        skill: "Cryptography Fundamentals",
        matchKeys: ["cryptography"],
        levelTag: "Quick Win",
        whatToLearn: "Apply symmetric/asymmetric encryption, password hashing, TLS certificates, and JWT signing safely.",
        howToImprove: "Review and fix insecure token storage and hashing in a sample web backend.",
      },
      {
        skill: "DevSecOps & CI Security Gates",
        matchKeys: ["cicd", "docker", "owasp"],
        levelTag: "Next Step",
        whatToLearn: "Integrate SAST, secrets scanning, SBOMs, and container vulnerability scans into CI/CD.",
        howToImprove: "Add Trivy container scanning and Gitleaks checks to a GitHub Actions workflow.",
      },
    ],
    stretchGaps: [
      {
        skill: "Threat Modeling (STRIDE) for Modern APIs",
        levelTag: "Quick Win",
        whatToLearn: "Proactively uncover trust-boundary and authorization flaws during architecture design.",
        howToImprove: "Write a crisp STRIDE threat model for a multi-tenant SaaS authentication flow.",
      },
      {
        skill: "Kubernetes & Container Runtime Hardening",
        levelTag: "Next Step",
        whatToLearn: "Lock down pod security standards, network policies, image signing, and runtime alerts.",
        howToImprove: "Harden a sample Kubernetes manifest with read-only filesystems and RBAC rules.",
      },
      {
        skill: "AI & LLM Application Security (OWASP LLM)",
        levelTag: "Next Step",
        whatToLearn: "Defend AI apps against prompt injection, data leakage, and unsafe tool invocation.",
        howToImprove: "Build an input/output guardrail test suite covering OWASP Top 10 for LLMs.",
      },
    ],
    courses: [
      {
        title: "Information Security & Cryptography (IIT)",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Network Security & Protocols", "Cryptography Fundamentals"],
        courseUrl: null,
        searchQuery: "Information Security Cryptography",
      },
      {
        title: "Cybersecurity Fundamentals & Zero Trust",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "8 Hours",
        skillsCovered: ["SIEM & Threat Detection", "Cloud Security & IAM"],
        courseUrl: null,
        searchQuery: "Security Fundamentals Zero Trust",
      },
      {
        title: "Security Engineer Learning Path",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "10 Hours",
        skillsCovered: ["Cloud Security & IAM", "DevSecOps & CI Security Gates"],
        courseUrl: null,
        searchQuery: "Security Engineer Learning Path",
      },
      {
        title: "Information Security Certification Curriculum",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "5 Weeks",
        skillsCovered: ["OWASP & Web Application Security", "Linux & Python Security Scripting"],
        courseUrl: null,
        searchQuery: "Information Security Python",
      },
      {
        title: "MIT 6.858: Computer Systems Security",
        platform: "MIT OpenCourseWare",
        pricingType: "FREE",
        difficulty: "Advanced",
        duration: "8 Weeks",
        skillsCovered: ["OWASP & Web Application Security", "Network Security & Protocols"],
        courseUrl: null,
        searchQuery: "Computer Systems Security",
      },
      {
        title: "Web Security & Cryptography Foundations",
        platform: "Stanford OpenCourseWare",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "6 Weeks",
        skillsCovered: ["Cryptography Fundamentals", "OWASP & Web Application Security"],
        courseUrl: null,
        searchQuery: "Computer and Network Security",
      },
      {
        title: "Google Cybersecurity Professional Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "10 Weeks",
        skillsCovered: ["SIEM & Threat Detection", "Network Security & Protocols", "Linux & Python Security Scripting"],
        courseUrl: null,
        searchQuery: "Google Cybersecurity Professional Certificate",
      },
      {
        title: "Practical Ethical Hacking & Web AppSec Lab",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "24 Hours",
        skillsCovered: ["Ethical Hacking & Pentesting", "OWASP & Web Application Security"],
        courseUrl: null,
        searchQuery: "Practical Ethical Hacking Web Application Security",
      },
      {
        title: "Security Engineer Nanodegree",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["Cloud Security & IAM", "DevSecOps & CI Security Gates"],
        courseUrl: null,
        searchQuery: "Security Engineer Nanodegree",
      },
      {
        title: "Cybersecurity Fundamentals MicroBachelors",
        platform: "edX",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Network Security & Protocols", "SIEM & Threat Detection"],
        courseUrl: null,
        searchQuery: "Cybersecurity Fundamentals",
      },
      {
        title: "IBM Cybersecurity Analyst Professional Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "10 Weeks",
        skillsCovered: ["SIEM & Threat Detection", "Network Security & Protocols"],
        courseUrl: null,
        searchQuery: "IBM Cybersecurity Analyst Professional Certificate",
      },
      {
        title: "DevSecOps & Cloud Security Automation Bootcamp",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "16 Hours",
        skillsCovered: ["DevSecOps & CI Security Gates", "Cloud Security & IAM"],
        courseUrl: null,
        searchQuery: "DevSecOps AWS Cloud Security",
      },
    ],
    jobs: [
      {
        roleTitle: "Cybersecurity / SOC Intern",
        category: "entry",
        level: "Internship",
        companyType: "Security Startups & MSSPs",
        location: "Bengaluru / Remote",
        salaryRange: "₹25K–55K / mo stipend",
        matchedSkills: ["Linux & Bash", "Network Security"],
        skillsToLearn: ["SIEM & Threat Detection", "OWASP & Web Application Security"],
        fitNote: "Hands-on alert triage, log analysis, and vulnerability verification.",
      },
      {
        roleTitle: "Junior Application Security Engineer",
        category: "entry",
        level: "Entry-Level",
        companyType: "FinTech & SaaS Companies",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹9–16 LPA",
        matchedSkills: ["REST & GraphQL APIs", "Linux & Bash"],
        skillsToLearn: ["OWASP & Web Application Security", "DevSecOps & CI Security Gates"],
        fitNote: "Review PRs, run security scans, and partner with developers on clean fixes.",
      },
      {
        roleTitle: "Security Operations (SOC) Analyst",
        category: "entry",
        level: "Entry-Level",
        companyType: "Enterprise MNCs & Banking Tech",
        location: "Pune / Gurugram",
        salaryRange: "₹7–13 LPA",
        matchedSkills: ["Network Security", "Linux & Bash"],
        skillsToLearn: ["SIEM & Threat Detection", "Linux & Python Security Scripting"],
        fitNote: "Monitor enterprise telemetry and craft high-signal threat detection rules.",
      },
      {
        roleTitle: "Application Security (AppSec) Intern",
        category: "entry",
        level: "Internship",
        companyType: "Cloud Security & FinTech Startups",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹35K–60K / mo stipend",
        matchedSkills: ["Python", "Network Security"],
        skillsToLearn: ["Ethical Hacking & Pentesting", "OWASP & Web Application Security"],
        fitNote: "Audit web APIs, verify findings, and strengthen CI security pipelines.",
      },
      {
        roleTitle: "Cloud Security Engineer",
        category: "fulltime",
        level: "Full-Time",
        companyType: "Product Tech & Cloud Leaders",
        location: "Bengaluru / Remote",
        salaryRange: "₹16–32 LPA",
        matchedSkills: ["AWS / Azure / GCP", "Docker"],
        skillsToLearn: ["Cloud Security & IAM", "DevSecOps & CI Security Gates"],
        fitNote: "Harden cloud workloads, IAM policies, and production Kubernetes clusters.",
      },
      {
        roleTitle: "Product & Application Security Engineer",
        category: "fulltime",
        level: "Full-Time",
        companyType: "FinTech & High-Growth SaaS",
        location: "Bengaluru / Mumbai",
        salaryRange: "₹18–34 LPA",
        matchedSkills: ["Python", "OWASP & Web AppSec"],
        skillsToLearn: ["Cloud Security & IAM", "DevSecOps & CI Security Gates"],
        fitNote: "Embed threat modeling and automated security guardrails into engineering.",
      },
      {
        roleTitle: "DevSecOps Engineer",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Global Product MNCs",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹16–30 LPA",
        matchedSkills: ["Docker", "CI/CD Pipelines"],
        skillsToLearn: ["DevSecOps & CI Security Gates", "Cloud Security & IAM"],
        fitNote: "Automate compliance and vulnerability remediation across every release.",
      },
      {
        roleTitle: "Offensive Security / Penetration Tester",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Security Consultancies & Enterprise Red Teams",
        location: "Bengaluru / Remote",
        salaryRange: "₹15–28 LPA",
        matchedSkills: ["Ethical Hacking", "Network Security"],
        skillsToLearn: ["Cloud Security & IAM", "OWASP & Web Application Security"],
        fitNote: "Simulate real-world adversary tactics across web, API, and cloud targets.",
      },
    ],
  },

  // 9. Product Manager (Tech / AI)
  {
    id: "product-manager-tech-ai",
    canonicalName: "Product Manager (Tech / AI)",
    aliases: ["product manager (tech / ai)", "product manager", "ai product manager", "technical product manager", "associate product manager", "apm", "pm"],
    requiredSkills: [
      {
        skill: "Product Strategy & PRDs",
        matchKeys: ["product_strategy"],
        levelTag: "Core Focus",
        whatToLearn: "Define sharp user problems, PRDs, competitive positioning, and north-star outcomes.",
        howToImprove: "Write a crisp 2-page PRD with user stories, non-goals, and success metrics.",
      },
      {
        skill: "User Research & Discovery",
        matchKeys: ["user_research"],
        levelTag: "Core Focus",
        whatToLearn: "Run unbiased user interviews, usability sessions, and synthesize high-leverage pain points.",
        howToImprove: "Conduct 5 structured user interviews and synthesize top 3 validated insights.",
      },
      {
        skill: "Agile & Prioritization Roadmaps",
        matchKeys: ["agile"],
        levelTag: "Quick Win",
        whatToLearn: "Prioritize ruthlessly using RICE/ICE, run crisp sprints, and align trade-offs transparently.",
        howToImprove: "Build a quarterly product roadmap with clear scope, dependencies, and risk callouts.",
      },
      {
        skill: "SQL & Product Analytics",
        matchKeys: ["sql", "product_analytics", "bi_tools"],
        levelTag: "Core Focus",
        whatToLearn: "Pull your own funnel, cohort retention, and activation metrics using SQL or Mixpanel/Amplitude.",
        howToImprove: "Define a complete KPI tree and write SQL queries tracking D7 retention.",
      },
      {
        skill: "A/B Testing & Experimentation",
        matchKeys: ["ab_testing", "statistics"],
        levelTag: "Core Focus",
        whatToLearn: "Frame falsifiable hypotheses, guard-rail metrics, and ship/iterate decisions cleanly.",
        howToImprove: "Design an A/B experiment spec for an onboarding redesign with success criteria.",
      },
      {
        skill: "AI Product Lifecycle & Evals",
        matchKeys: ["llm_rag", "ml"],
        levelTag: "Core Focus",
        whatToLearn: "Scope LLM features around latency, hallucination risk, human-in-the-loop UX, and eval rubrics.",
        howToImprove: "Write an AI feature PRD defining golden eval cases, fallback UX, and cost per query.",
      },
      {
        skill: "Wireframing & UX Fluency",
        matchKeys: ["ux_wireframing"],
        levelTag: "Quick Win",
        whatToLearn: "Sketch clear user flows and clickable low-fidelity wireframes in Figma to align designers fast.",
        howToImprove: "Create a 4-screen Figma wireframe flow illustrating an AI copilot interaction.",
      },
      {
        skill: "Stakeholder Alignment & GTM",
        matchKeys: ["client_comm"],
        levelTag: "Next Step",
        whatToLearn: "Align engineering, design, sales, and leadership around crisp launch plans and ROI stories.",
        howToImprove: "Draft a 1-page Go-To-Market launch brief with positioning, rollout phases, and FAQs.",
      },
    ],
    stretchGaps: [
      {
        skill: "Monetization, Pricing & Packaging",
        levelTag: "Next Step",
        whatToLearn: "Design seat-based vs. usage-based pricing tiers aligned to customer value metrics.",
        howToImprove: "Write a pricing teardown comparing 3 B2B AI SaaS products.",
      },
      {
        skill: "Technical Architecture Fluency (APIs & Latency)",
        levelTag: "Quick Win",
        whatToLearn: "Collaborate deeply with engineers on API limits, caching, and build-vs-buy trade-offs.",
        howToImprove: "Review an API spec with an engineer and document scope trade-offs cleanly.",
      },
      {
        skill: "Executive Storytelling & Product Sense",
        levelTag: "Next Step",
        whatToLearn: "Practice structured product sense, root-cause, and strategy cases for PM interviews.",
        howToImprove: "Complete 6 timed product-sense and metric-diagnosis mock teardowns.",
      },
    ],
    courses: [
      {
        title: "Product Design & Prototyping Essentials",
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["Wireframing & UX Fluency", "User Research & Discovery"],
        courseUrl: null,
        searchQuery: "UI UX Design Figma Product Design",
      },
      {
        title: "Intro to SQL & Data Analytics for PMs",
        platform: "Kaggle Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["SQL & Product Analytics", "A/B Testing & Experimentation"],
        courseUrl: null,
        searchQuery: "Intro to SQL",
      },
      {
        title: "Generative AI Leader & AI Product Foundations",
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "8 Hours",
        skillsCovered: ["AI Product Lifecycle & Evals", "Product Strategy & PRDs"],
        courseUrl: null,
        searchQuery: "Introduction to Generative AI Learning Path",
      },
      {
        title: "Product Design & Innovation Management (IIT)",
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Product Strategy & PRDs", "User Research & Discovery"],
        courseUrl: null,
        searchQuery: "Product Design and Innovation",
      },
      {
        title: "AI for Business & Product Teams",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["AI Product Lifecycle & Evals", "Stakeholder Alignment & GTM"],
        courseUrl: null,
        searchQuery: "AI strategy business leaders",
      },
      {
        title: "Agile Delivery & Digital Product Fundamentals",
        platform: "Stanford OpenCourseWare",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "5 Weeks",
        skillsCovered: ["Agile & Prioritization Roadmaps", "Stakeholder Alignment & GTM"],
        courseUrl: null,
        searchQuery: "Product Management Strategy",
      },
      {
        title: "AI For Everyone & Generative AI Product Strategy",
        platform: "DeepLearning.AI",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "4 Weeks",
        skillsCovered: ["AI Product Lifecycle & Evals", "Product Strategy & PRDs"],
        courseUrl: null,
        searchQuery: "AI For Everyone Generative AI",
      },
      {
        title: "Digital Product Management Specialization (UVA Darden)",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["Product Strategy & PRDs", "Agile & Prioritization Roadmaps", "User Research & Discovery"],
        courseUrl: null,
        searchQuery: "Digital Product Management Specialization",
      },
      {
        title: "Google Project & Agile Management Certificate",
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "10 Weeks",
        skillsCovered: ["Agile & Prioritization Roadmaps", "Stakeholder Alignment & GTM"],
        courseUrl: null,
        searchQuery: "Google Project Management Professional Certificate",
      },
      {
        title: "Become a Product Manager: PRDs, Metrics & A/B Tests",
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Beginner",
        duration: "15 Hours",
        skillsCovered: ["Product Strategy & PRDs", "A/B Testing & Experimentation", "SQL & Product Analytics"],
        courseUrl: null,
        searchQuery: "Become a Product Manager Learn the Skills",
      },
      {
        title: "AI Product Manager Nanodegree",
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["AI Product Lifecycle & Evals", "A/B Testing & Experimentation"],
        courseUrl: null,
        searchQuery: "AI Product Manager Nanodegree",
      },
      {
        title: "Product Management MicroMasters (Boston University)",
        platform: "edX",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "10 Weeks",
        skillsCovered: ["Product Strategy & PRDs", "Stakeholder Alignment & GTM"],
        courseUrl: null,
        searchQuery: "Digital Product Management",
      },
    ],
    jobs: [
      {
        roleTitle: "Product Management Intern",
        category: "entry",
        level: "Internship",
        companyType: "Consumer Tech & SaaS Startups",
        location: "Bengaluru / Hybrid",
        salaryRange: "₹35K–65K / mo stipend",
        matchedSkills: ["User Research", "Wireframing & UX"],
        skillsToLearn: ["SQL & Product Analytics", "A/B Testing & Experimentation"],
        fitNote: "Draft PRDs, talk to users weekly, and track feature adoption funnels.",
      },
      {
        roleTitle: "Associate Product Manager (APM)",
        category: "entry",
        level: "Entry-Level",
        companyType: "Unicorns, FinTech & E-Commerce",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹12–20 LPA",
        matchedSkills: ["Product Strategy", "Agile"],
        skillsToLearn: ["SQL & Product Analytics", "AI Product Lifecycle & Evals"],
        fitNote: "Flagship rotational PM program owning high-visibility consumer or B2B features.",
      },
      {
        roleTitle: "Junior Technical Product Manager",
        category: "entry",
        level: "Entry-Level",
        companyType: "Developer Tools & B2B SaaS",
        location: "Bengaluru / Remote",
        salaryRange: "₹11–18 LPA",
        matchedSkills: ["REST & GraphQL APIs", "SQL"],
        skillsToLearn: ["Product Strategy & PRDs", "Stakeholder Alignment & GTM"],
        fitNote: "Ideal bridge for engineers transitioning into API and platform product roles.",
      },
      {
        roleTitle: "Product Analyst / Growth APM",
        category: "entry",
        level: "Entry-Level",
        companyType: "High-Growth Consumer Apps",
        location: "Bengaluru / Mumbai",
        salaryRange: "₹10–17 LPA",
        matchedSkills: ["SQL", "A/B Testing"],
        skillsToLearn: ["Product Strategy & PRDs", "User Research & Discovery"],
        fitNote: "Run rapid onboarding and retention experiments with clear conversion targets.",
      },
      {
        roleTitle: "Product Manager (AI & GenAI Products)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "AI-First Startups & Enterprise SaaS",
        location: "Bengaluru / Remote",
        salaryRange: "₹22–40 LPA",
        matchedSkills: ["Product Strategy", "AI Product Lifecycle"],
        skillsToLearn: ["A/B Testing & Experimentation", "Stakeholder Alignment & GTM"],
        fitNote: "Own copilot workflows, model quality evals, and enterprise AI adoption.",
      },
      {
        roleTitle: "Technical Product Manager (Platform & Data)",
        category: "fulltime",
        level: "Full-Time",
        companyType: "FinTech & Global Product MNCs",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹20–36 LPA",
        matchedSkills: ["SQL", "Agile & Roadmapping"],
        skillsToLearn: ["AI Product Lifecycle & Evals", "Stakeholder Alignment & GTM"],
        fitNote: "Lead platform APIs, data products, and cross-functional engineering squads.",
      },
      {
        roleTitle: "Product Manager (Growth & Monetization)",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Consumer Unicorns & SaaS Leaders",
        location: "Bengaluru / Gurugram",
        salaryRange: "₹20–38 LPA",
        matchedSkills: ["SQL & Product Analytics", "A/B Testing"],
        skillsToLearn: ["Product Strategy & PRDs", "Stakeholder Alignment & GTM"],
        fitNote: "Drive self-serve activation, pricing experiments, and net revenue retention.",
      },
      {
        roleTitle: "Senior Product Manager (B2B SaaS)",
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Global SaaS & Enterprise Tech",
        location: "Bengaluru / Remote",
        salaryRange: "₹28–48 LPA",
        matchedSkills: ["Product Strategy", "User Research"],
        skillsToLearn: ["AI Product Lifecycle & Evals", "SQL & Product Analytics"],
        fitNote: "Own multi-quarter product vision, enterprise discovery, and executive GTM.",
      },
    ],
  },
] as const;

export const CORE_TARGET_ROLE_TITLES: readonly string[] = CORE_ROLE_BLUEPRINTS.map(
  (bp) => bp.canonicalName
);

function normalizeRoleKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\u2013\u2014\-_/()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Strictly checks whether the given targetRole matches one of our 9 built-in Core Target Jobs.
 * Custom typed job titles return null so they route to Gemini AI.
 */
export function matchCoreRoleBlueprint(targetRole: string): CoreRoleBlueprint | null {
  const normalized = normalizeRoleKey(targetRole);
  if (!normalized) return null;

  for (const bp of CORE_ROLE_BLUEPRINTS) {
    if (normalizeRoleKey(bp.canonicalName) === normalized) {
      return bp;
    }
    if (bp.aliases.some((alias) => normalizeRoleKey(alias) === normalized)) {
      return bp;
    }
  }
  return null;
}

export function isCoreTargetRole(targetRole: string): boolean {
  return matchCoreRoleBlueprint(targetRole) !== null;
}

/**
 * Fallback blueprint used ONLY for custom roles when Gemini is unavailable or for course/job padding.
 */
function buildCustomRoleBlueprint(targetRole: string): CoreRoleBlueprint {
  const role = targetRole.trim() || "Software Engineer";
  return {
    id: "custom-role",
    canonicalName: role,
    aliases: [],
    requiredSkills: [
      {
        skill: `${role} Core Fundamentals`,
        matchKeys: ["python", "typescript", "javascript", "java", "cpp"],
        levelTag: "Core Focus",
        whatToLearn: `Master the core languages, workflows, and engineering principles expected for ${role}.`,
        howToImprove: `Build one clean, end-to-end ${role} starter project with clear documentation.`,
      },
      {
        skill: "SQL & Data Fluency",
        matchKeys: ["sql", "databases"],
        levelTag: "Core Focus",
        whatToLearn: "Query, model, and validate structured data reliably across backend or analytics workflows.",
        howToImprove: "Design a clean relational schema and analytical queries for your flagship project.",
      },
      {
        skill: "APIs & System Integration",
        matchKeys: ["apis", "nodejs", "fastapi"],
        levelTag: "Core Focus",
        whatToLearn: "Connect services cleanly using typed API contracts, authentication, and error handling.",
        howToImprove: "Build a clean REST API layer with schema validation and integration tests.",
      },
      {
        skill: "System Design & Architecture",
        matchKeys: ["system_design", "oop"],
        levelTag: "Next Step",
        whatToLearn: "Reason clearly about reliability, scalability, maintainability, and latency trade-offs.",
        howToImprove: `Write a 1-page architecture decision brief for your main ${role} project.`,
      },
      {
        skill: "Cloud & Container Deployment",
        matchKeys: ["docker", "cloud", "kubernetes"],
        levelTag: "Next Step",
        whatToLearn: "Package and ship working solutions with Docker, environment configs, and health checks.",
        howToImprove: "Deploy one live portfolio demo with a 2-minute walkthrough README.",
      },
      {
        skill: "Git, Testing & CI/CD",
        matchKeys: ["git", "testing", "cicd"],
        levelTag: "Quick Win",
        whatToLearn: "Automate unit tests, linting, and clean pull-request workflows on every commit.",
        howToImprove: "Add automated tests and a GitHub Actions CI check to your main repository.",
      },
    ],
    stretchGaps: [
      {
        skill: `Production ${role} Architecture`,
        levelTag: "Next Step",
        whatToLearn: `Apply real-world observability, testing, and reliability standards to ${role} systems.`,
        howToImprove: `Ship a benchmarked ${role} capstone with clear performance metrics.`,
      },
    ],
    courses: [
      {
        title: `${role} Foundations & Hands-On Labs`,
        platform: "freeCodeCamp",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "5 Weeks",
        skillsCovered: [`${role} Core Fundamentals`, "APIs & System Integration"],
        courseUrl: null,
        searchQuery: `${role} fundamentals`,
      },
      {
        title: `Cloud & Production Engineering for ${role}`,
        platform: "Google Cloud Skills Boost",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Hours",
        skillsCovered: ["Cloud & Container Deployment", "System Design & Architecture"],
        courseUrl: null,
        searchQuery: `${role} cloud architecture`,
      },
      {
        title: `Systems & Engineering Foundations (${role})`,
        platform: "NPTEL",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: ["System Design & Architecture", "SQL & Data Fluency"],
        courseUrl: null,
        searchQuery: `${role} engineering`,
      },
      {
        title: "Modern Developer & Cloud Tooling",
        platform: "Microsoft Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["Git, Testing & CI/CD", "Cloud & Container Deployment"],
        courseUrl: null,
        searchQuery: `${role} developer learning path`,
      },
      {
        title: `OpenCourseWare Core Principles for ${role}`,
        platform: "MIT OpenCourseWare",
        pricingType: "FREE",
        difficulty: "Intermediate",
        duration: "6 Weeks",
        skillsCovered: [`${role} Core Fundamentals`, "System Design & Architecture"],
        courseUrl: null,
        searchQuery: `${role} fundamentals`,
      },
      {
        title: "SQL & Data Analysis Essentials",
        platform: "Kaggle Learn",
        pricingType: "FREE",
        difficulty: "Beginner",
        duration: "6 Hours",
        skillsCovered: ["SQL & Data Fluency"],
        courseUrl: null,
        searchQuery: "Intro to SQL",
      },
      {
        title: `${role} Professional Specialization`,
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "8 Weeks",
        skillsCovered: [`${role} Core Fundamentals`, "System Design & Architecture"],
        courseUrl: null,
        searchQuery: `${role} Professional Certificate`,
      },
      {
        title: `Practical ${role} Bootcamp & Real Projects`,
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "18 Hours",
        skillsCovered: ["APIs & System Integration", "Cloud & Container Deployment"],
        courseUrl: null,
        searchQuery: `${role} Complete Bootcamp`,
      },
      {
        title: `${role} Applied Nanodegree`,
        platform: "Udacity",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "12 Weeks",
        skillsCovered: ["System Design & Architecture", "Git, Testing & CI/CD"],
        courseUrl: null,
        searchQuery: `${role} Nanodegree`,
      },
      {
        title: `Advanced ${role} Systems & Architecture`,
        platform: "edX",
        pricingType: "PAID",
        difficulty: "Advanced",
        duration: "6 Weeks",
        skillsCovered: ["System Design & Architecture", "Cloud & Container Deployment"],
        courseUrl: null,
        searchQuery: `${role} Systems Architecture`,
      },
      {
        title: `${role} Production Engineering Certificate`,
        platform: "Coursera",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "6 Weeks",
        skillsCovered: ["Git, Testing & CI/CD", "Cloud & Container Deployment"],
        courseUrl: null,
        searchQuery: `${role} Production Engineering`,
      },
      {
        title: `End-to-End ${role} Portfolio Masterclass`,
        platform: "Udemy",
        pricingType: "PAID",
        difficulty: "Intermediate",
        duration: "15 Hours",
        skillsCovered: [`${role} Core Fundamentals`, "APIs & System Integration"],
        courseUrl: null,
        searchQuery: `${role} Projects Masterclass`,
      },
    ],
    jobs: [
      {
        roleTitle: `${role} Intern`,
        category: "entry",
        level: "Internship",
        companyType: "High-Growth Tech Startups",
        location: "Bengaluru / Remote",
        salaryRange: "₹25K–55K / mo stipend",
        matchedSkills: ["Problem Solving", "Git & GitHub"],
        skillsToLearn: [`${role} Core Fundamentals`, "Git, Testing & CI/CD"],
        fitNote: `Hands-on internship building real ${role} deliverables with team mentorship.`,
      },
      {
        roleTitle: `Junior ${role}`,
        category: "entry",
        level: "Entry-Level",
        companyType: "Product & SaaS Companies",
        location: "Bengaluru / Hyderabad",
        salaryRange: "₹8–15 LPA",
        matchedSkills: ["Technical Foundations", "SQL"],
        skillsToLearn: ["APIs & System Integration", "Cloud & Container Deployment"],
        fitNote: `Entry-level ${role} role focused on production shipping and clean fundamentals.`,
      },
      {
        roleTitle: `Associate ${role}`,
        category: "entry",
        level: "Entry-Level",
        companyType: "Global Product MNCs",
        location: "Pune / Bengaluru",
        salaryRange: "₹7–13 LPA",
        matchedSkills: ["Git & GitHub", "Problem Solving"],
        skillsToLearn: ["System Design & Architecture", "Git, Testing & CI/CD"],
        fitNote: "Structured onboarding into enterprise engineering and cross-functional delivery.",
      },
      {
        roleTitle: role,
        category: "fulltime",
        level: "Full-Time",
        companyType: "Product Startups & Scale-Ups",
        location: "Bengaluru / Remote",
        salaryRange: "₹14–26 LPA",
        matchedSkills: ["Technical Foundations", "APIs"],
        skillsToLearn: ["System Design & Architecture", "Cloud & Container Deployment"],
        fitNote: `Own core ${role} features, architecture decisions, and reliability metrics.`,
      },
      {
        roleTitle: `Mid-Level ${role}`,
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Enterprise Tech & FinTech Leaders",
        location: "Hyderabad / Bengaluru",
        salaryRange: "₹18–32 LPA",
        matchedSkills: ["System Integration", "SQL"],
        skillsToLearn: ["System Design & Architecture", "Cloud & Container Deployment"],
        fitNote: `Lead high-impact ${role} initiatives with end-to-end production ownership.`,
      },
      {
        roleTitle: `Senior ${role}`,
        category: "fulltime",
        level: "Mid-Level",
        companyType: "Global Tech & SaaS Platforms",
        location: "Bengaluru / Remote",
        salaryRange: "₹22–38 LPA",
        matchedSkills: ["Architecture", "Delivery"],
        skillsToLearn: ["System Design & Architecture", "Cloud & Container Deployment"],
        fitNote: `Shape technical strategy and mentor engineers across core ${role} systems.`,
      },
    ],
  };
}

/**
 * Scores how strongly a course covers the user's missing skill gaps so gap-closing courses appear first.
 */
function scoreCourseRelevance(course: RecommendedCourse, gapTerms: string[]): number {
  if (gapTerms.length === 0) return 0;
  const courseText = `${course.title} ${course.skillsCovered.join(" ")}`.toLowerCase();
  let score = 0;
  for (const term of gapTerms) {
    if (courseText.includes(term)) {
      score += 3;
    } else {
      const words = term.split(/[^a-z0-9+#]+/).filter((w) => w.length >= 3);
      for (const word of words) {
        if (courseText.includes(word)) score += 1;
      }
    }
  }
  return score;
}

/**
 * Ensures at least 6 FREE + 6 PAID curated courses (prioritizing missing skill gaps)
 * and 6–8 balanced Job Opportunities.
 */
export function ensureMinimumCoursesAndJobs(params: {
  targetRole: string;
  courses: RecommendedCourse[];
  jobs: JobOpportunity[];
  strengths?: string[];
  skillGaps?: SkillGapItem[];
}): {
  recommendedCourses: RecommendedCourse[];
  jobOpportunities: JobOpportunity[];
} {
  const targetRole = params.targetRole.trim() || "Software Developer (SDE)";
  const matched = matchCoreRoleBlueprint(targetRole);
  const bp = matched ?? buildCustomRoleBlueprint(targetRole);

  const gapTerms = (params.skillGaps ?? []).map((g) => g.skill.toLowerCase());
  const seenCourseTitles = new Set<string>();
  const freeList: RecommendedCourse[] = [];
  const paidList: RecommendedCourse[] = [];

  const pushCourse = (course: RecommendedCourse) => {
    const key = course.title.trim().toLowerCase();
    if (!key || seenCourseTitles.has(key)) return;
    seenCourseTitles.add(key);
    if (course.pricingType === "FREE") {
      freeList.push(course);
    } else {
      paidList.push(course);
    }
  };

  for (const c of params.courses ?? []) {
    pushCourse(c);
  }
  for (const c of bp.courses) {
    if (c.pricingType === "FREE" && freeList.length < 6) {
      pushCourse(c);
    } else if (c.pricingType === "PAID" && paidList.length < 6) {
      pushCourse(c);
    }
  }

  // Prioritize courses that directly target the user's missing skill gaps
  const sortByGapMatch = (list: RecommendedCourse[]) =>
    [...list].sort(
      (a, b) => scoreCourseRelevance(b, gapTerms) - scoreCourseRelevance(a, gapTerms)
    );

  const recommendedCourses = [
    ...sortByGapMatch(freeList).slice(0, 8),
    ...sortByGapMatch(paidList).slice(0, 8),
  ];

  const seenJobTitles = new Set<string>();
  const finalJobs: JobOpportunity[] = [];
  const strengths = params.strengths ?? [];
  const gaps = params.skillGaps ?? [];

  const pushJob = (job: JobOpportunity, personalize: boolean) => {
    const key = job.roleTitle.trim().toLowerCase();
    if (!key || seenJobTitles.has(key)) return;
    seenJobTitles.add(key);

    if (!personalize) {
      finalJobs.push(job);
      return;
    }

    const idx = finalJobs.length;
    const candidateMatches =
      strengths.length >= 2
        ? [strengths[idx % strengths.length], strengths[(idx + 1) % strengths.length]]
        : strengths.length === 1
          ? [strengths[0]]
          : job.matchedSkills;
    const candidateBuilds =
      gaps.length >= 2
        ? [gaps[idx % gaps.length].skill, gaps[(idx + 1) % gaps.length].skill]
        : gaps.length === 1
          ? [gaps[0].skill]
          : job.skillsToLearn;

    finalJobs.push({
      ...job,
      matchedSkills: Array.from(new Set(candidateMatches)).slice(0, 3),
      skillsToLearn: Array.from(new Set(candidateBuilds)).slice(0, 2),
    });
  };

  for (const j of params.jobs ?? []) {
    pushJob(j, false);
  }
  for (const j of bp.jobs) {
    if (finalJobs.length >= 8) break;
    pushJob(j, true);
  }

  return {
    recommendedCourses,
    jobOpportunities: finalJobs.slice(0, 8),
  };
}

/**
 * Builds an interactive day-by-day adaptive study schedule directly covering the user's missing skill gaps.
 */
export function buildAdaptiveRoadmapSchedule(params: {
  targetRole: string;
  skillGaps: SkillGapItem[];
  baseWeeks?: RoadmapWeek[];
  durationMonths: RoadmapDurationMonths;
  daysPerWeek: StudyDaysPerWeek;
  dailyHours: DailyStudyHours;
}): PersonalizedRoadmapSchedule {
  const {
    targetRole,
    skillGaps,
    baseWeeks,
    durationMonths,
    daysPerWeek,
    dailyHours,
  } = params;

  const targetWeekCount =
    durationMonths === 9 ? 9 : durationMonths === 6 ? 6 : 4;

  const gaps: SkillGapItem[] =
    skillGaps.length > 0
      ? skillGaps
      : [
          {
            skill: `${targetRole} Core Foundations`,
            levelTag: "Core Focus",
            whatToLearn: `Master essential concepts and workflows for ${targetRole}.`,
            howToImprove: `Build one clean, documented ${targetRole} project.`,
          },
          {
            skill: "Applied System Building",
            levelTag: "Quick Win",
            whatToLearn: "Connect real data, APIs, and tests into a reliable application.",
            howToImprove: "Ship one working module with automated checks.",
          },
          {
            skill: "Deployment & Portfolio Polish",
            levelTag: "Next Step",
            whatToLearn: "Deploy publicly with clean READMEs and benchmark notes.",
            howToImprove: "Publish a live demo and rehearse your architecture walkthrough.",
          },
        ];

  const durationCue = dailyHours === 2 ? "2-hr deep session" : "90-min focused sprint";

  const dayGenerators: Array<
    (gap: SkillGapItem) => { topic: string; action: string }
  > = [
    (gap) => ({
      topic: `${gap.skill}: Core Concepts`,
      action: `${durationCue}: ${gap.whatToLearn}`,
    }),
    (gap) => ({
      topic: `${gap.skill}: Guided Hands-On Drill`,
      action: `Complete 2 practical exercises implementing ${gap.skill} cleanly.`,
    }),
    (gap) => ({
      topic: `${gap.skill}: Practical Mini-Build`,
      action: gap.howToImprove,
    }),
    (gap) => ({
      topic: `${gap.skill}: Testing & Edge Cases`,
      action: `Add tests, error handling, and clean structure to your ${gap.skill} build.`,
    }),
    (gap) => ({
      topic: `${gap.skill}: Weekly Ship & Notes`,
      action: "Commit clean code, update README takeaways, and review key patterns.",
    }),
    (gap) => ({
      topic: `${gap.skill}: Performance & Refactor`,
      action: `Profile bottlenecks and polish your ${gap.skill} implementation for production.`,
    }),
    (gap) => ({
      topic: `${gap.skill}: Interview Walkthrough`,
      action: `Practice explaining your ${gap.skill} design choices aloud in 3 minutes.`,
    }),
  ];

  if (
    baseWeeks &&
    baseWeeks.length > 0 &&
    baseWeeks.length === targetWeekCount &&
    baseWeeks.every((w) => w.days.length === daysPerWeek)
  ) {
    return {
      durationMonths,
      daysPerWeek,
      dailyHours,
      weeks: baseWeeks.map((week, idx) => ({
        ...week,
        weekNumber: idx + 1,
        monthNumber: Math.min(
          durationMonths,
          Math.max(1, Math.ceil(((idx + 1) / targetWeekCount) * durationMonths))
        ),
      })),
    };
  }

  const weeks: RoadmapWeek[] = Array.from(
    { length: targetWeekCount },
    (_, weekIdx) => {
      const weekNumber = weekIdx + 1;
      const monthNumber = Math.min(
        durationMonths,
        Math.max(1, Math.ceil((weekNumber / targetWeekCount) * durationMonths))
      );
      const gap = gaps[weekIdx % gaps.length];
      const existingWeek = baseWeeks?.[weekIdx];
      const isFinalWeek = weekNumber === targetWeekCount;

      const weekTitle = existingWeek?.weekTitle
        ? existingWeek.weekTitle
        : isFinalWeek
          ? `${targetRole} Capstone & Interview Prep`
          : weekIdx < gaps.length
            ? `${gap.skill} Foundations & Practice`
            : `Applied ${gap.skill} Project Sprint`;

      const focusArea = existingWeek?.focusArea
        ? existingWeek.focusArea
        : isFinalWeek
          ? "Portfolio & Interview Readiness"
          : weekIdx === 0
            ? "Core Foundations"
            : weekIdx < Math.ceil(targetWeekCount * 0.65)
              ? "Hands-On Mastery"
              : "Applied Portfolio Build";

      const days: RoadmapDayTask[] = Array.from(
        { length: daysPerWeek },
        (_, dayIdx) => {
          const existingDay = existingWeek?.days[dayIdx];
          if (existingDay) {
            return {
              dayNumber: dayIdx + 1,
              topic: existingDay.topic,
              action: existingDay.action,
            };
          }
          const synthesized = dayGenerators[dayIdx % dayGenerators.length](gap);
          return {
            dayNumber: dayIdx + 1,
            topic: synthesized.topic,
            action: synthesized.action,
          };
        }
      );

      return {
        weekNumber,
        monthNumber,
        weekTitle,
        focusArea,
        days,
      };
    }
  );

  return {
    durationMonths,
    daysPerWeek,
    dailyHours,
    weeks,
  };
}

/**
 * Deterministic Local-First Career Path Engine (< 15ms, zero API dependency):
 * Step 1: Extract exact skills from full resume text / manual form via SKILL_ALIAS_DICTIONARY.
 * Step 2: True Delta comparison against the role's complete curated skill blueprint.
 *         readinessScore = Math.round((matchedCount / totalRoleSkills) * 100).
 *         skillGaps = ONLY skills missing from the candidate's resume.
 * Step 3: Load role's curated roadmap, 6+ Free Courses, 6+ Paid Courses (gap-prioritized),
 *         and 8 Relevant Jobs personalized to actual strengths & missing skills.
 */
export function generateLocalCareerAnalysis(params: {
  targetRole: string;
  resumeText?: string;
  profile?: Partial<ManualProfileInput>;
}): CareerPathAnalysisResult {
  const rawRole = params.targetRole.trim() || "Software Developer (SDE)";
  const coreBlueprint = matchCoreRoleBlueprint(rawRole);
  const bp = coreBlueprint ?? buildCustomRoleBlueprint(rawRole);
  const displayRole = coreBlueprint ? coreBlueprint.canonicalName : rawRole;

  const combinedText = [
    params.resumeText ?? "",
    params.profile?.education ?? "",
    params.profile?.projects ?? "",
    params.profile?.experience ?? "",
  ].join("\n");

  const { matchedKeys, displayLabels, explicitExtras } = extractResumeSkills(
    combinedText,
    params.profile?.skills ?? []
  );

  // Step 2: True Delta Skill Gap Calculation against role blueprint
  const matchedRoleSkills: string[] = [];
  const matchedRoleKeys = new Set<string>();
  const missingRoleGaps: SkillGapItem[] = [];

  for (const reqSkill of bp.requiredSkills) {
    const isMatched = reqSkill.matchKeys.some((key) => matchedKeys.has(key));
    if (isMatched) {
      matchedRoleSkills.push(reqSkill.skill);
      reqSkill.matchKeys.forEach((k) => matchedRoleKeys.add(k));
    } else {
      missingRoleGaps.push({
        skill: reqSkill.skill,
        levelTag: reqSkill.levelTag,
        whatToLearn: reqSkill.whatToLearn,
        howToImprove: reqSkill.howToImprove,
      });
    }
  }

  const totalRoleSkills = Math.max(1, bp.requiredSkills.length);
  const matchedCount = matchedRoleSkills.length;
  const readinessScore = Math.max(
    0,
    Math.min(100, Math.round((matchedCount / totalRoleSkills) * 100))
  );

  // Additional extracted resume skills not already represented by a matched role skill badge
  const extraDetectedLabels = SKILL_ALIAS_DICTIONARY.filter(
    (entry) => matchedKeys.has(entry.key) && !matchedRoleKeys.has(entry.key)
  ).map((entry) => entry.label);

  // Build clean, non-redundant evidence-backed existingStrengths strictly from resume/manual skills
  const existingStrengths = Array.from(
    new Set([...matchedRoleSkills, ...extraDetectedLabels, ...explicitExtras])
  ).slice(0, 8);

  // Output ONLY missing skills (prioritizing Core Focus -> Quick Win -> Next Step).
  // If candidate already matches 100% of required blueprint skills, show advanced stretch mastery areas.
  const tagOrder: Record<SkillGapLevelTag, number> = {
    "Core Focus": 0,
    "Quick Win": 1,
    "Next Step": 2,
  };
  const sortedMissingGaps = [...missingRoleGaps].sort(
    (a, b) => tagOrder[a.levelTag] - tagOrder[b.levelTag]
  );

  const skillGaps: SkillGapItem[] =
    sortedMissingGaps.length > 0
      ? sortedMissingGaps.slice(0, 5)
      : bp.stretchGaps.slice(0, 3);

  const topStrengthLabel =
    existingStrengths.slice(0, 2).join(" & ") || "your foundational background";
  const topGapLabel = skillGaps[0]?.skill || "production portfolio depth";

  const summary =
    matchedCount === totalRoleSkills
      ? `Strong match (${readinessScore}%): your background covers all ${totalRoleSkills} core skills for ${displayRole}. Level up next with ${topGapLabel} to stand out in interviews.`
      : existingStrengths.length > 0
        ? `You match ${matchedCount} of ${totalRoleSkills} core skills for ${displayRole} with strengths in ${topStrengthLabel}. Focus next on ${topGapLabel} to close the gap.`
        : `Ready to start your ${displayRole} track from the ground up. Build momentum first with ${topGapLabel} and ship one showcase project.`;

  // Step 3: Gap-prioritized roadmap, 6+ Free Courses, 6+ Paid Courses, and personalized Jobs
  const roadmapSchedule = buildAdaptiveRoadmapSchedule({
    targetRole: displayRole,
    skillGaps,
    durationMonths: 3,
    daysPerWeek: 5,
    dailyHours: 1.5,
  });

  const roadmap: RoadmapPhase[] = [
    {
      phaseNumber: 1,
      phaseTitle: "Foundations & Priority Skill Gaps",
      duration: "Month 1",
      milestones: roadmapSchedule.weeks.slice(0, 2).map((w) => w.weekTitle),
      topics: skillGaps.slice(0, 2).map((g) => g.skill),
      projectIdeas: [
        skillGaps[0]?.howToImprove || `Core ${displayRole} starter repository`,
      ],
    },
    {
      phaseNumber: 2,
      phaseTitle: "Applied Hands-On Build",
      duration: "Month 2",
      milestones: roadmapSchedule.weeks.slice(2, 3).map((w) => w.weekTitle),
      topics: skillGaps.slice(1, 3).map((g) => g.skill),
      projectIdeas: [
        skillGaps[1]?.howToImprove || `End-to-end ${displayRole} project`,
      ],
    },
    {
      phaseNumber: 3,
      phaseTitle: "Portfolio & Interview Readiness",
      duration: "Month 3",
      milestones: roadmapSchedule.weeks.slice(3).map((w) => w.weekTitle),
      topics: skillGaps.slice(2).map((g) => g.skill),
      projectIdeas: [
        `Deployed ${displayRole} capstone project with benchmarks and walkthrough README`,
      ],
    },
  ];

  // Prioritize courses whose skillsCovered match the user's missing skill gaps
  const gapTerms = skillGaps.map((g) => g.skill.toLowerCase());
  const prioritizedCourses = [...bp.courses].sort(
    (a, b) => scoreCourseRelevance(b, gapTerms) - scoreCourseRelevance(a, gapTerms)
  );

  // Personalize job cards strictly with candidate's extracted strengths & missing gaps
  const personalizedJobs: JobOpportunity[] = bp.jobs.map((job, idx) => {
    const candidateMatches =
      existingStrengths.length >= 2
        ? [
            existingStrengths[idx % existingStrengths.length],
            existingStrengths[(idx + 1) % existingStrengths.length],
            ...(existingStrengths.length >= 3
              ? [existingStrengths[(idx + 2) % existingStrengths.length]]
              : []),
          ]
        : existingStrengths.length === 1
          ? [existingStrengths[0]]
          : job.matchedSkills;

    const candidateBuilds =
      skillGaps.length >= 2
        ? [
            skillGaps[idx % skillGaps.length].skill,
            skillGaps[(idx + 1) % skillGaps.length].skill,
          ]
        : skillGaps.length === 1
          ? [skillGaps[0].skill]
          : job.skillsToLearn;

    return {
      ...job,
      matchedSkills: Array.from(new Set(candidateMatches)).slice(0, 3),
      skillsToLearn: Array.from(new Set(candidateBuilds)).slice(0, 2),
    };
  });

  const enriched = ensureMinimumCoursesAndJobs({
    targetRole: displayRole,
    courses: prioritizedCourses,
    jobs: personalizedJobs,
    strengths: existingStrengths,
    skillGaps,
  });

  return {
    targetRole: displayRole,
    readinessScore,
    summary,
    strengths: existingStrengths,
    skillGaps,
    roadmap,
    roadmapSchedule,
    recommendedCourses: enriched.recommendedCourses,
    jobOpportunities: enriched.jobOpportunities,
  };
}
