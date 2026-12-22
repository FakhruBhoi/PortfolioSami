export const PORTFOLIO_DATA = {
  identity: {
    name: 'Mohammed Abdul Sami',
    shortName: 'M.A. Sami',
    monogram: 'MAS',
    roles: ['AI/ML Engineer', 'Python Developer', 'Full-Stack Builder'],
    pitch:
      'B.E. AI & Data Science student building multi-agent AI workflows, full-stack web apps, and data-driven intelligence systems.',
    resumeUrl: '/mohammed_abdul_sami_resume.pdf',
    location: 'Hyderabad, India',
    email: 'modomer8@gmail.com',
    phone: '+91 8019547903',
    github: 'https://github.com/modomer8',
    linkedin: 'https://www.linkedin.com/in/mohammed-abdul-sami-aa69043b6/',
    availability: 'Open to AI/ML & Full-Stack Internships / Entry-Level Roles',
  },

  about: {
    summary:
      'Artificial Intelligence and Data Science engineering student with internship experience in AI software development and hands-on expertise in Python, machine learning, LangChain, and CrewAI. Experienced in building multi-agent AI workflows, backend APIs with FastAPI, and interactive web applications using React, HTML, CSS, and JavaScript.',
    education: {
      degree: 'Bachelor of Engineering in Artificial Intelligence and Data Science',
      institution: 'Muffakham Jah College of Engineering and Technology, Hyderabad',
      duration: '2023 – 2027',
      expectedGraduation: 'Expected Graduation: 2027',
    },
    interests: [
      'Artificial Intelligence',
      'Machine Learning',
      'Generative AI',
      'Multi-Agent Systems',
      'Natural Language Processing',
      'MLOps',
      'Data Science',
      'Full-Stack Development',
    ],
  },

  experience: [
    {
      role: 'AI Software Development Engineer Intern',
      company: 'Cyber Tech NA Inc.',
      duration: 'March 2026 – July 2026',
      highlights: [
        'Developed AI-driven software workflows using Python, LangChain, and CrewAI to automate multi-step tasks.',
        'Designed and implemented multi-agent architectures, agent orchestration pipelines, and structured tool integrations.',
        'Applied prompt engineering techniques to improve workflow reliability, reasoning consistency, and response accuracy.',
        'Collaborated within an agile software engineering environment using version control and modular coding practices.',
      ],
    },
  ],

  projectFilters: ['All', 'AI / GenAI', 'Data Science', 'Full-Stack'],

  projects: [
    {
      id: 'enterprise-graphrag',
      title: 'Enterprise GraphRAG Intelligence System',
      category: 'AI / GenAI',
      filterTags: ['AI / GenAI'],
      badge: 'AI / GenAI',
      image: '/assets/project-graphrag.jpg',
      stack: ['Python', 'LangChain', 'Embeddings', 'Neo4j', 'Vector DB', 'FastAPI'],
      problem:
        'Unstructured enterprise documents often cause standard vector-only RAG pipelines to miss multi-hop entity relationships, leading to incomplete or hallucinated answers.',
      architectureFlow: [
        'PDFs',
        'Entity Extraction',
        'Neo4j + Vector DB',
        'Hybrid Retrieval',
        'FastAPI',
        'Evidence-Backed Answer',
      ],
      highlights: [
        'Document intelligence platform combining vector similarity search with Neo4j knowledge graphs for hybrid retrieval.',
        'Automated entity extraction and relationship mapping pipelines for unstructured enterprise documents.',
        'FastAPI backend delivering evidence-backed, context-aware answers with reduced hallucination rates.',
      ],
      githubUrl: null,
    },
    {
      id: 'ai-observability',
      title: 'AI Observability & Model Monitoring Platform',
      category: 'Full-Stack',
      filterTags: ['Full-Stack'],
      badge: 'Full-Stack',
      image: '/assets/project-observability.jpg',
      stack: ['Python', 'FastAPI', 'React', 'PostgreSQL', 'MLflow'],
      problem:
        'Production LLM and ML deployments require unified tracking of inference latency, token spend, drift, and version lineage across experiments.',
      highlights: [
        'Full-stack monitoring platform tracking model accuracy, inference latency, error rates, token usage, API costs, and data drift.',
        'Integrated MLflow for experiment tracking and model versioning, backed by PostgreSQL for persistent telemetry logging.',
        'Responsive React dashboard powered by FastAPI REST APIs for real-time visibility into LLM and ML model health.',
      ],
      githubUrl: null,
    },
    {
      id: 'timeseries-forecasting',
      title: 'Intelligent Time-Series Forecasting System',
      category: 'Data Science',
      filterTags: ['Data Science'],
      badge: 'Data Science',
      image: null,
      accentPattern: 'forecast',
      stack: ['Python', 'XGBoost', 'ARIMA', 'Prophet', 'Streamlit', 'Plotly'],
      problem:
        'Sales and demand datasets exhibit seasonal shifts and sudden anomalies that single-model forecasting pipelines struggle to capture consistently.',
      highlights: [
        'Forecasting pipeline predicting sales and demand trends while detecting statistical anomalies in historical datasets.',
        'Benchmarked statistical models (ARIMA, Prophet) against gradient-boosted ML models (XGBoost) to optimize forecast accuracy.',
        'Interactive Streamlit and Plotly interface visualizing forecasts, confidence intervals, and model comparisons.',
      ],
      githubUrl: null,
    },
    {
      id: 'skill-gap-analyzer',
      title: 'AI-Based Skill Gap Analyzer and Learning Path Provider',
      category: 'AI / GenAI & Data Science | Academic Team Project',
      filterTags: ['AI / GenAI', 'Data Science'],
      badge: 'Academic Team Project',
      image: null,
      accentPattern: 'skillgap',
      stack: ['Python', 'PyMuPDF', 'Streamlit', 'Pandas', 'Plotly'],
      problem:
        'Candidates targeting specialized engineering roles lack structured visibility into which technical competencies are missing from their resumes.',
      highlights: [
        'Interactive application parsing resumes via PyMuPDF and identifying skill gaps against target job-role requirements.',
        'Context-aware skill matching, skill-gap visualizations, and personalized learning and project recommendations.',
      ],
      githubUrl: 'https://github.com/Ilyakhudus/Major_Project_Prototype',
    },
    {
      id: 'student-performance',
      title: 'Student Performance Prediction Using Machine Learning',
      category: 'Data Science | Academic Project',
      filterTags: ['Data Science'],
      badge: 'Academic Project',
      image: null,
      accentPattern: 'student',
      stack: ['Python', 'Pandas', 'Machine Learning'],
      problem:
        'Identifying early indicators of academic outcomes across structured student datasets requires clean feature preprocessing and comparative predictive modeling.',
      highlights: [
        'Applied data preprocessing and predictive modeling to analyze patterns affecting student academic outcomes on structured datasets.',
      ],
      githubUrl: null,
    },
  ],

  skillCategories: [
    {
      category: 'Languages',
      items: ['Python', 'JavaScript', 'SQL'],
    },
    {
      category: 'AI & Machine Learning',
      items: [
        'Machine Learning',
        'NLP',
        'Generative AI',
        'Multi-Agent Systems',
        'RAG / GraphRAG',
        'Prompt Engineering',
        'Time-Series Forecasting (XGBoost, ARIMA, Prophet)',
      ],
    },
    {
      category: 'AI & MLOps Frameworks',
      items: ['LangChain', 'CrewAI', 'MLflow', 'Embeddings', 'Vector Databases'],
    },
    {
      category: 'Backend & Databases',
      items: ['FastAPI', 'REST APIs', 'PostgreSQL', 'Neo4j (Graph DB)'],
    },
    {
      category: 'Frontend & Visualization',
      items: ['React', 'HTML5', 'CSS3', 'JavaScript', 'Streamlit', 'Pandas', 'Plotly'],
    },
    {
      category: 'Document Processing & Tools',
      items: ['PyMuPDF', 'PDF Text Extraction', 'Entity Extraction', 'Git', 'GitHub', 'VS Code'],
    },
  ],
};
