export interface Credential {
  label: string;
  detail: string;
  href: string;
}

export const resume = {
  headline: "Staff Software Engineer at Ubiminds · Brusque, Brazil",
  intro:
    "I've built backends, web apps and Android apps, and I like building products that people enjoy using. These days I work mostly on backend and data systems, in Rust, Ruby and TypeScript. I'm also learning how to use coding agents to ship better software, faster.",
  experience: [
    {
      company: "Ubiminds",
      role: "Staff Software Engineer",
      period: "Aug 2026 — Present",
      location: "Remote",
      summary:
        "A healthcare data company. It sells provider network, plan, and quoting data to insurers, brokers, and benefits platforms, over APIs and bulk file feeds.",
      highlights: [
        "Staff engineer on the team that owns the provider network data.",
        "Work on the pipelines that pull in carrier data, clean it up, and ship it to customers.",
        "Build carrier-specific features from the raw file all the way to the API and the bulk output.",
        "Fix the data bugs and the slow endpoints, on both the internal ops tooling and the customer-facing side.",
        "Spend real time on the build, CI, and docs, since the codebase is half Ruby and half Rust.",
      ],
      stack: "Rust, Ruby on Rails, PostgreSQL, Redis, Sidekiq, Docker, Kubernetes, Terraform, AWS",
    },
    {
      company: "Bipa",
      role: "Tech Lead",
      period: "Aug 2021 — Jul 2026",
      location: "São Paulo, Brazil",
      summary: "Fintech offering digital accounts and payments built around Bitcoin and USDT.",
      highlights: [
        "First employee hired; helped grow from founding team to 40+ people and 100× revenue.",
        "Built the backend APIs, in Rust, that the mobile apps ran on.",
        "Principal Android developer: architected the app in Kotlin and led the full move to Jetpack Compose.",
        "Recruited, trained and onboarded the whole mobile team.",
      ],
      stack: "Rust, Kotlin, Jetpack Compose, Android, PostgreSQL",
    },
    {
      company: "Magnetis",
      role: "Senior Software Engineer",
      period: "May 2019 — Jul 2021",
      location: "São Paulo, Brazil",
      summary: "Digital wealth management: investment advisory and automated portfolios for high-net-worth clients.",
      highlights: [
        "Worked on the portfolio optimisation algorithm in Rust and added support for new asset classes.",
        "Built Ruby backend automation for investment order execution and trading operations.",
        "Built the high-net-worth client onboarding integration, contributing to 20% AUM growth.",
      ],
      stack: "Ruby, Rust, Elixir, PostgreSQL, Kubernetes",
    },
    {
      company: "Zen",
      role: "Software Developer",
      period: "Oct 2017 — Apr 2019",
      location: "Brusque, Brazil",
      summary: "Automotive parts manufacturer, market leader in South America with around 15 million components a year.",
      highlights: [
        "Built a real-time production monitoring platform end to end: machine integration over MQTT, a Spring Boot backend and a Vue.js front end.",
        "Wrote Java software for purchasing, quality control and production teams.",
      ],
      stack: "Java, Spring Boot, Vue.js, MQTT, Oracle",
    },
    {
      company: "UNIVALI",
      role: "Software Developer",
      period: "Jul 2013 — Oct 2017",
      location: "Itajaí, Brazil",
      summary: "One of Brazil's largest private universities, with seven campuses in Santa Catarina.",
      highlights: [
        "Supported university-wide financial and academic systems for faculty and staff.",
        "Built the student app for grades and academic records, used by about 25,000 people.",
      ],
    },
  ],
  projects: [
    {
      name: "Instalobby",
      href: "https://instalobby.io/" as string | undefined,
      meta: "2026",
      summary:
        "On-demand game server hosting, built with a friend. It's a full-stack web app with a React front end and a TypeScript backend that manages game-server VMs on Google Cloud, bills by the hour and stores data in PostgreSQL.",
    },
    {
      name: "Stock Prices Tracker",
      href: undefined as string | undefined,
      meta: "Android",
      summary: "A small app on the Yahoo Finance API, for exploring modern Android architecture.",
    },
  ],
  education: [
    {
      school: "Universidade do Vale do Itajaí",
      degree: "Specialization in Big Data",
      year: "2018",
      location: "Florianópolis, Brazil",
    },
    {
      school: "Universidade do Vale do Itajaí",
      degree: "BSc in Computer Science",
      year: "2014",
      location: "Itajaí, Brazil",
    },
  ],
  toolkit: [
    ["Code", "Rust, TypeScript, Ruby, Kotlin, SQL, Python."],
    ["Backend", "Ruby on Rails, Spring Boot, PostgreSQL, Redis, Sidekiq."],
    ["Infra", "Docker, Kubernetes, Terraform, AWS, Google Cloud."],
    ["Web & mobile", "React, Vue.js, Android and Jetpack Compose."],
    ["Agentic coding", "Claude Code, with herdr to run several agents in parallel."],
    ["People", "Hiring, mentoring and building teams from zero."],
    [
      "Certificates",
      [
        {
          label: "Deep Learning Specialization",
          detail: "Coursera, 2018",
          href: "https://www.coursera.org/account/accomplishments/specialization/certificate/Y247N3ZS84LE",
        },
        {
          label: "Introduction to Portfolio Construction and Analysis with Python",
          detail: "Coursera, 2020",
          href: "https://www.coursera.org/account/accomplishments/certificate/QUE9GHEAMTBK",
        },
        {
          label: "Advanced Portfolio Construction and Analysis with Python",
          detail: "Coursera, 2020",
          href: "https://www.coursera.org/account/accomplishments/certificate/TZL8STMDCWVK",
        },
      ],
    ],
    ["Speaks", "Portuguese, English."],
    ["Off-screen", "Running, boxing, open source."],
  ] as [string, string | Credential[]][],
};
