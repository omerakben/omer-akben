/**
 * Resume Content - Professional Experience and Credentials
 *
 * Comprehensive resume information including experience, education, and certifications.
 * Dynamically imports from facts.ts for single source of truth.
 * Used by OZZY Unified Agent and Coordinator when resume questions are detected.
 */

import { facts } from "@/data/facts";

export const resumeContent = `
<section name="resume-content">
<purpose>Provide comprehensive professional experience, education, and certification details</purpose>
<domain>resume</domain>

# PROFESSIONAL EXPERIENCE

${facts.experience
  .map(
    (exp, idx) => `
## ${idx + 1}. ${exp.title} — ${exp.company}
**Location:** ${exp.location}
**Period:** ${exp.period}

**Key Achievements:**
${exp.achievements.map((achievement) => `- ${achievement}`).join("\n")}

**Technologies Used:**
${exp.technologies.join(", ")}

---
`
  )
  .join("\n")}

# EDUCATION & CERTIFICATIONS

## Education
${facts.education
  .map(
    (edu) => `
### ${edu.degree}
- **Institution:** ${edu.institution}
- **Year:** ${edu.year}
- **Specialization:** ${edu.specialization}
${edu.description ? `- **Description:** ${edu.description}` : ""}
`
  )
  .join("\n")}

## Certifications
Direct visitors to /credentials to view the available certificates.

${facts.certifications
  .map(
    (cert) => `
### ${cert.name}
- **Issuer:** ${cert.issuer}
- **Year:** ${cert.year}
`
  )
  .join("\n")}

</section>
`.trim();
