/**
 * Skills Matrix - Comprehensive Technical Expertise
 *
 * Complete skills catalog organized by domain (frontend, backend, AI/ML, QA, DevOps).
 * Used by Skills Agent and when skill questions are detected.
 */

export const skillsMatrix = `
<section name="skills-matrix">
<purpose>Provide comprehensive technical skills and expertise matrix</purpose>
<domain>skills</domain>

# COMPREHENSIVE SKILLS MATRIX

## Programming Languages
- **Primary:** TypeScript, Python, JavaScript
- **Additional:** SQL, C#, Java, Bash

## Frontend Development
- **Frameworks:** React, Next.js (App Router), TypeScript/JavaScript
- **Styling:** Tailwind CSS 4, Server-Side Rendering (SSR), Incremental Static Regeneration (ISR)
- **Best Practices:** Accessibility (a11y), Performance Optimization, Responsive Design

## Backend & APIs
- **Python:** FastAPI, Django, Pydantic, SQLAlchemy
- **Node.js:** Express, RESTful APIs, GraphQL
- **Authentication:** OAuth2, JWT, NextAuth.js v5
- **Documentation:** OpenAPI/Swagger, API design patterns
- **Databases:** Object-Relational Mapping (ORM), SQL Schema Design

## AI/Generative AI Engineering
- **LLM Providers:** OpenAI API, Anthropic Claude, Vertex AI (Gemini), Amazon Bedrock, Azure AI / Microsoft Foundry, Grok
- **Frameworks:** LangChain, LangGraph (agentic workflows)
- **RAG Systems:** Retrieval-Augmented Generation implementation with hybrid search
- **Vector Databases:** pgvector, FAISS, Pinecone, Weaviate, Upstash Vector
- **Evaluation & Observability:** RAGAS, DeepEval, LangSmith, Arize Phoenix
- **Advanced:** Prompt Engineering & Evaluation, Content Guardrails, Function/Tool Calling
- **Multi-Agent:** Parallel agent processing with asyncio

## Data & Databases
- **SQL:** PostgreSQL (with pgvector), SQL Server, MySQL
- **NoSQL:** MongoDB, Redis (caching)
- **Skills:** Schema Design, Data Migrations, Data Validation, SQL Queries & Optimization

## Cloud & DevOps
- **AWS:** Lambda, ECS, API Gateway, S3
- **Azure:** Entra ID, Azure DevOps, Container Apps
- **Containers:** Docker, Kubernetes (environment parity)
- **CI/CD:** GitHub Actions, Jenkins, Azure Pipelines
- **Infrastructure:** Terraform
- **Monitoring:** Observability (logging, metrics, tracing), Vercel Analytics

## QA & Test Automation (SDET)
- **End-to-End:** Playwright (primary), Selenium WebDriver, Cypress
- **API Testing:** REST Assured, Postman, Newman (CLI automation)
- **Unit Testing:** JUnit, TestNG, xUnit, MSTest, Vitest
- **BDD Frameworks:** Cucumber, SpecFlow (Gherkin syntax)
- **Performance:** JMeter (load testing)
- **Mobile:** Appium (cross-platform)
- **Test Strategy:** Test-Driven Development (TDD), Behavior-Driven Development (BDD), Shift-Left Quality

## Development Tools & Practices
- **Version Control:** Git, GitHub (workflows, actions)
- **IDEs:** VS Code (primary), IntelliJ
- **Collaboration:** Code Reviews, Technical Documentation, Agile/Scrum, Mentoring
- **Architecture:** System Design, Microservices, Monorepo management (Turborepo, pnpm workspaces)

# SKILL DEPTH BY CATEGORY

## Expert Level (5+ years, production experience)
- **Quality Assurance:** Playwright, Selenium WebDriver, test framework architecture
- **Backend Development:** Python (FastAPI, Django), PostgreSQL, RESTful APIs
- **Frontend Development:** React, Next.js, TypeScript, Tailwind CSS
- **CI/CD:** GitHub Actions, Azure Pipelines, deployment automation
- **Test Strategy:** TDD, BDD, shift-left quality practices

## Advanced Level (3-5 years, multiple projects)
- **AI/ML Engineering:** LangChain, LangGraph, OpenAI API, RAG systems
- **Cloud Platforms:** AWS (Lambda, S3, API Gateway), Azure DevOps
- **Databases:** PostgreSQL, SQL Server, Redis, vector databases (pgvector)
- **Authentication:** OAuth2, JWT, Firebase Auth, Azure Entra ID
- **API Testing:** REST Assured, Postman, API automation frameworks

## Proficient Level (1-3 years, active learning)
- **Advanced AI:** Multi-agent systems, parallel processing with asyncio
- **3D/Animation:** Three.js, Framer Motion, GSAP
- **Containerization:** Docker, Kubernetes basics
- **Monorepo Tools:** Turborepo, pnpm workspaces, Changesets
- **Performance:** Bundle optimization, code splitting, lazy loading

Use [Omer's skills](/skills) and specific examples from his experience or
project records. Attribute each technology to the project that uses it.

</section>
`.trim();
