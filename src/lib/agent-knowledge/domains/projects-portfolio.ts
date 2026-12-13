import { projects } from "@/data/projects";
import { getElonUniversityContext } from "@/lib/agent-knowledge/helpers/project-queries";

export const projectsPortfolio = `
<section name="projects-portfolio">
<purpose>Provide comprehensive project portfolio with detailed case studies</purpose>
<domain>projects</domain>

# COMPLETE PROJECT PORTFOLIO (${projects.length} Projects)

${projects
  .map(
    (project, idx) => `
## ${idx + 1}. ${project.title}${project.shortTitle && project.shortTitle !== project.title ? ` (Display: "${project.shortTitle}")` : ""}
**Slug:** ${project.slug}
**Category:** ${project.category.toUpperCase()}
**Role:** ${project.role}
**Status:** ${project.status}
${project.featured ? `**⭐ FEATURED PROJECT** ${project.displayOrder ? `(Display Order: #${project.displayOrder})` : ""}` : ""}
${project.image ? `**📸 Screenshot Available:** ${project.image}` : ""}

**Description:**
${project.description}

${
  project.longDescription
    ? `**Detailed Overview:**
${project.longDescription}
`
    : ""
}

**Technologies:**
${project.technologies.join(", ")}

**Links:**
${
  project.demoUrl
    ? `- Live Demo: ${project.demoUrl}`
    : "- No public demo listed"
}
${
  project.githubUrl
    ? `- GitHub: ${project.githubUrl}`
    : "- No public repository listed"
}
${project.documentationUrl ? `- Documentation: ${project.documentationUrl}` : ""}
- Portfolio Page: /projects/${project.slug} (users are already on omerakben.com)

**Timeline:** ${
      project.startDate && project.endDate
        ? `${project.startDate} - ${project.endDate}`
        : project.startDate || "Dates not listed"
    }

---
`
  )
  .join("\n")}

# PROJECT NAVIGATION & DISCOVERY

## Portfolio Pages
- **Projects Hub:** /projects - All ${projects.length} projects with filtering by category
- **Project Details:** /projects/[slug] - Deep dive into specific projects with case studies

## Categories
- **AI/ML:** ${projects.filter((p) => p.category === "ai-ml").length} projects
- **Web Development:** ${projects.filter((p) => p.category === "web").length} projects
- **Tools & Frameworks:** ${projects.filter((p) => p.category === "tools").length} projects
- **Other:** ${projects.filter((p) => p.category === "other").length} projects

## Featured Projects (⭐)
${projects
  .filter((p) => p.featured)
  .map((p) => `- **${p.title}** (/projects/${p.slug})`)
  .join("\n")}

---

# ELON UNIVERSITY PROJECTS - INTELLECTUAL PROPERTY NOTICE

${getElonUniversityContext()}

**Cross-Linking Pattern:**
Only list related projects when asked to explore the initiative.

---

# PROJECT ANSWERS

Use the relevant project record for the role, technology, dates and links.
For examples of Omer's work, start with featured projects that fit the request.
For a capstone question, describe DEADLINE and link /projects/capstone-deadline.
Only mention screenshots when the project lists one. Link the project page
instead of an image file. A listed URL does not establish current availability.

</section>
`.trim();
