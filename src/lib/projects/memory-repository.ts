import { randomUUID } from "node:crypto";

import {
  collectTechnologies,
  matchesProjectQuery,
} from "@/lib/projects/mappers";
import type {
  ProjectCreateInput,
  ProjectQuery,
  ProjectRecord,
  ProjectUpdateInput,
} from "@/lib/validations/project";

const seedProjects: ProjectRecord[] = [
  {
    "id": "11111111-1111-4111-8111-111111111111",
    "title": "Quick Quiz (MCQ Application)",
    "slug": "quick-quiz-mcq-application",
    "description": "Quick Quiz is a simple, fast, and interactive Multiple Choice Question (MCQ) web application designed to test knowledge in an engaging way. It is ideal for students, teachers, and self-learners who want quick assessments and instant feedback.",
    "techStack": [
      "React",
      "Node.js",
      "PostgreSQL",
      "HTML"
    ],
    "images": [
      "/projects/quick-quiz-mcq-application.png"
    ],
    "featured": true,
    "sortOrder": 1,
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z",
    "liveUrl": "https://situjjwal.github.io/Quiz-Computer/"
  },
  {
    "id": "22222222-2222-4222-8222-222222222222",
    "title": "live class",
    "slug": "live-class",
    "description": "Live Class is an interactive real-time online learning platform that connects teachers and students through live video sessions. It allows learners to attend classes from anywhere and interact just like a physical classroom.",
    "techStack": [
      "React",
      "WebSocket",
      "MongoDB",
      "Express"
    ],
    "images": [
      "/projects/live-class.png"
    ],
    "featured": true,
    "sortOrder": 2,
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "33333333-3333-4333-8333-333333333333",
    "title": "Finlogy Finance Tracker Web Application",
    "slug": "finlogy-finance-tracker-web-application",
    "description": "Finlogy is a smart and user-friendly Finance Tracker Web Application designed to help users manage their income, expenses, and savings efficiently. It provides a clear overview of financial activities, making money management simple and organized.",
    "techStack": [
      "React",
      "Chart.js",
      "API Integration"
    ],
    "images": [
      "/projects/finlogy-finance-tracker-web-application.png"
    ],
    "featured": true,
    "sortOrder": 3,
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z",
    "liveUrl": "https://finlogy-frontend-tf3a.onrender.com/login"
  },
  {
    "id": "44444444-4444-4444-8444-444444444444",
    "title": "To-Do List Web Application",
    "slug": "to-do-list-web-application",
    "description": "The To-Do List Web Application is a simple and efficient task management tool that helps users organize their daily work and improve productivity. Users can add, update, and delete tasks easily, making it perfect for personal and academic use.",
    "techStack": [
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "images": [
      "/projects/to-do-list-web-application.png"
    ],
    "featured": false,
    "sortOrder": 4,
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z",
    "liveUrl": "https://situjjwal.github.io/to-do-list123/"
  },
  {
    "id": "55555555-5555-4555-8555-555555555555",
    "title": "HEX-Color-Generator-Applicaiton",
    "slug": "hex-color-generator-applicaiton",
    "description": "The HEX Color Generator Application is a simple and interactive web tool that generates random HEX color codes with a single click. It helps designers and developers quickly find and copy colors for websites, apps, and UI designs.",
    "techStack": [
      "JavaScript"
    ],
    "images": [
      "/projects/hex-color-generator-applicaiton.png"
    ],
    "featured": false,
    "sortOrder": 5,
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  }
];

function sortProjects(projects: ProjectRecord[]) {
  return [...projects].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.title.localeCompare(b.title);
  });
}

export class MemoryProjectsRepository {
  private projects: ProjectRecord[];

  constructor(initial: ProjectRecord[] = seedProjects) {
    this.projects = sortProjects(
      initial.map((project) => ({ ...project, images: [...project.images] })),
    );
  }

  async list(query: ProjectQuery = {}) {
    const filtered = this.projects.filter((project) =>
      matchesProjectQuery(project, query),
    );
    return {
      projects: sortProjects(filtered),
      technologies: collectTechnologies(this.projects),
    };
  }

  async getById(id: string) {
    return this.projects.find((project) => project.id === id) ?? null;
  }

  async create(input: ProjectCreateInput) {
    const now = new Date().toISOString();
    const project: ProjectRecord = {
      id: randomUUID(),
      ...input,
      githubUrl: input.githubUrl,
      liveUrl: input.liveUrl,
      images: input.images,
      createdAt: now,
      updatedAt: now,
    };
    this.projects = sortProjects([...this.projects, project]);
    return project;
  }

  async update(id: string, input: ProjectUpdateInput) {
    const index = this.projects.findIndex((project) => project.id === id);
    if (index === -1) return null;

    const current = this.projects[index]!;
    const updated: ProjectRecord = {
      ...current,
      ...input,
      images: input.images ?? current.images,
      updatedAt: new Date().toISOString(),
    };

    this.projects = sortProjects(
      this.projects.map((project, i) => (i === index ? updated : project)),
    );

    return updated;
  }

  async delete(id: string) {
    const exists = this.projects.some((project) => project.id === id);
    if (!exists) return false;
    this.projects = this.projects.filter((project) => project.id !== id);
    return true;
  }

  reset(initial: ProjectRecord[] = seedProjects) {
    this.projects = sortProjects(
      initial.map((project) => ({ ...project, images: [...project.images] })),
    );
  }
}

export const memoryProjectsRepository = new MemoryProjectsRepository();
