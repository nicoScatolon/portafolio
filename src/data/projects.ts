export interface Project {
  slug: string;
  title: string;
  description: string;
  image: string;
  techs: string[];
}

export const projects: Project[] = [
  {
    slug: "api-ecommerce",
    title: "API de E-commerce",
    description: "Sistema completo de e-commerce con autenticación JWT.",
    image: "/projects/ecommerce.png",
    techs: ["Node.js", "Express", "MongoDB", "JWT"],
  },
  {
    slug: "task-manager",
    title: "Sistema de Gestión de Tareas",
    description: "REST API con seguimiento en tiempo real.",
    image: "/projects/tasks.png",
    techs: ["Python", "Django", "PostgreSQL", "WebSocket"],
  },
  {
    slug: "task-manager",
    title: "Sistema de Gestión de Tareas",
    description: "REST API con seguimiento en tiempo real.",
    image: "/projects/tasks.png",
    techs: ["Python", "Django", "PostgreSQL", "WebSocket"],
  },
  {
    slug: "task-manager",
    title: "Sistema de Gestión de Tareas",
    description: "REST API con seguimiento en tiempo real.",
    image: "/projects/tasks.png",
    techs: ["Python", "Django", "PostgreSQL", "WebSocket"],
  },
  {
    slug: "task-manager",
    title: "Sistema de Gestión de Tareas",
    description: "REST API con seguimiento en tiempo real.",
    image: "/projects/tasks.png",
    techs: ["Python", "Django", "PostgreSQL", "WebSocket"],
  },
];
