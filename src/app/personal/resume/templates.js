export const baseTrack = "Base template";
export const focusedTracks = ["Full Stack", "AI/ML", "Security"];

export function initialDraft(track, sections, header) {
  if (!focusedTracks.includes(track)) return {...header,...sections};
  const draft = {...header,...Object.fromEntries(Object.keys(sections).map(key => [key, []]))};
  draft.Education = ["Hong Kong Baptist University | B.Sc. (Hons) in Computer Science\nHong Kong | Expected 2027 | cGPA 3.59 | Full scholarship for overseas applicants"];
  const internship = "IPv4 Superhub Limited | Full Stack Developer Intern\nHong Kong | Jun 2025 – Present";
  const centre = "Hong Kong Baptist University Language Centre";
  const leadership = "HKBU Coding Club | Founder & President, Jul 2025 – Jun 2026\n• Led eight executive members to organize HKBU’s first student-led hackathon. Launched 11 technical workshops for 100+ participants.";
  if (track === "Full Stack") {
    draft.Experience = [internship+"\n• Integrated Stripe Billing for subscriptions, saved cards, invoice webhooks and payment retries.\n• Built deposit and withdrawal workflows with automated OCR verification for admin approvals.\n• Implemented multi-factor authentication, role-based access control and password-reset workflows.",
      centre+" | Software Developer Intern, Jun – Aug 2024\n• Debugged a full-stack link-shortening application and redesigned its interface in Figma. Automated academic-record preparation with Python."];
    draft.Projects = [sections.Projects[3], sections.Projects[2]];
    draft.Activities = [leadership];
    draft.Skills = ["Java, Spring Boot, JavaScript, TypeScript, React, Next.js, Express.js, MySQL, MongoDB, Docker, Git"];
  } else if (track === "AI/ML") {
    draft.Projects = [sections.Projects[1],"Escape My Room | Applied computer vision and 3D reconstruction\n• Team project exploring room reconstruction from video using Gaussian splatting and visual positioning for AR/VR."];
    draft.Publications = [sections.Publications[0]];
    draft.Experience = [internship+"\n• Integrated automated OCR verification into a full-stack payment platform for deposit and withdrawal approvals.",
      centre+" | Student Assistant, Sep 2024 – Jan 2025\n• Organized generative AI workshops for 50+ students and contributed to an in-house chatbot serving 100+ users.",
      centre+" | Software Developer Intern, Jun – Aug 2024\n• Wrote Python scripts to clean and transform academic records for downstream use."];
    draft.Skills = ["Python, C/C++, SQL, Git, Docker, Linux | Vision-language models, spatial grounding, OCR integration"];
  } else {
    draft.Experience = [internship+"\n• Implemented multi-factor authentication and role-based access control for a payment platform.\n• Built administrator workflows for user management, password resets and transaction approvals.",
      centre+" | Software Developer Intern, Jun – Aug 2024\n• Debugged a full-stack application and automated academic-record preparation with Python."];
    draft.Projects = [sections.Projects[2],sections.Projects[3]];
    draft.Education.push("Relevant coursework\nCybersecurity & Data Privacy, Data Communications & Networking, Operating Systems, Distributed & Cloud Computing");
    draft.Activities = [leadership];
    draft.Skills = ["Java, Python, C/C++, Linux, Git, Docker, MySQL | Spring Security certification"];
  }
  return draft;
}
