import { experience, siteConfig, skillGroups } from "@/data/portfolio";
import { memoryProjectsRepository } from "@/lib/projects/memory-repository";

export type KnowledgeChunk = {
  id: string;
  topic: "profile" | "skills" | "experience" | "projects" | "contact";
  title: string;
  content: string;
};

export async function buildKnowledgeBase(): Promise<KnowledgeChunk[]> {
  const { projects } = await memoryProjectsRepository.list();

  const profile: KnowledgeChunk = {
    id: "profile",
    topic: "profile",
    title: "Profile",
    content: `${siteConfig.fullName} is a ${siteConfig.title}. ${siteConfig.description} Location: ${siteConfig.location}. Email: ${siteConfig.email}.`,
  };

  const skills: KnowledgeChunk = {
    id: "skills",
    topic: "skills",
    title: "Skills",
    content: skillGroups
      .map((group) => `${group.category}: ${group.skills.join(", ")}.`)
      .join(" "),
  };

  const work: KnowledgeChunk = {
    id: "experience",
    topic: "experience",
    title: "Experience",
    content: experience
      .map(
        (item) =>
          `${item.role} at ${item.company} (${item.period}): ${item.description}`,
      )
      .join(" "),
  };

  const projectChunks: KnowledgeChunk[] = projects.map((project) => ({
    id: `project-${project.slug}`,
    topic: "projects" as const,
    title: project.title,
    content: `${project.title}: ${project.description} Tech stack: ${project.techStack.join(", ")}.${project.liveUrl ? ` Live: ${project.liveUrl}.` : ""}${project.githubUrl ? ` GitHub: ${project.githubUrl}.` : ""}`,
  }));

  const contact: KnowledgeChunk = {
    id: "contact",
    topic: "contact",
    title: "Contact",
    content: `To hire or collaborate with ${siteConfig.fullName}, use the contact form on the site or email ${siteConfig.email}.`,
  };

  return [profile, skills, work, ...projectChunks, contact];
}

export function rankKnowledgeChunks(
  question: string,
  chunks: KnowledgeChunk[],
  limit = 4,
) {
  const terms = question
    .toLowerCase()
    .split(/[^a-z0-9+#.]/i)
    .filter((term) => term.length > 2);

  return [...chunks]
    .map((chunk) => {
      const haystack = `${chunk.title} ${chunk.content}`.toLowerCase();
      const score = terms.reduce(
        (total, term) => total + (haystack.includes(term) ? 1 : 0),
        chunk.topic === "profile" ? 0.2 : 0,
      );
      return { chunk, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .filter((item) => item.score > 0)
    .map((item) => item.chunk);
}

export function buildFallbackAnswer(
  question: string,
  chunks: KnowledgeChunk[],
) {
  const ranked = rankKnowledgeChunks(question, chunks, 3);
  if (ranked.length === 0) {
    return `I can answer questions about ${siteConfig.fullName}'s resume, skills, and projects. Try asking about tech stack, recent experience, or a specific project.`;
  }

  return ranked.map((chunk) => `${chunk.title}: ${chunk.content}`).join("\n\n");
}
