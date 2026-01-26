export interface Project {
  slug: string;
  title: string;
  description: string;
  media: {
    type: "image" | "video";
    src: string;
    poster?: string;
  };
  techs: string[];
}

export const projects: Project[] = [
  {
    slug: "api-ecommerce",
    title: "API de E-commerce",
    description: "Sistema completo de e-commerce con autenticación JWT.",
    media: {
      type: "image",
      src: "/projects/ecommerce.png",
    },
    techs: ["Node.js", "Express", "MongoDB", "JWT"],
  },
  {
    slug: "task-manager",
    title: "Sistema de Gestión de Tareas",
    description: "REST API con seguimiento en tiempo real.",
    media: {
      type: "video",
      src: "/projects/task-manager.mp4",
      poster: "/projects/task-manager-cover.png",
    },
    techs: ["Python", "Django", "PostgreSQL", "WebSocket"],
  },
  {
    slug: "task-manager",
    title: "Sistema de Gestión de Tareas",
    description: "REST API con seguimiento en tiempo real.",
    media: {
      type: "image",
      src: "/projects/tasks.png",
    },
    techs: ["Python", "Django", "PostgreSQL", "WebSocket"],
  },
  {
    slug: "task-manager",
    title: "Sistema de Gestión de Tareas",
    description: "REST API con seguimiento en tiempo real.",
    media: {
      type: "image",
      src: "/projects/tasks.png",
    },
    techs: ["Python", "Django", "PostgreSQL", "WebSocket"],
  },
  {
    slug: "task-manager",
    title: "Sistema de Gestión de Tareas",
    description: "REST API con seguimiento en tiempo real.",
    media: {
      type: "image",
      src: "/projects/tasks.png",
    },
    techs: ["Python", "Django", "PostgreSQL", "WebSocket"],
  },
];
