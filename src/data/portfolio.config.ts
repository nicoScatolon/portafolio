export const GITHUB_USER = "nicoScatolon";

export interface ProjectMedia {
  type: "image" | "video";
  src: string;
  poster?: string;
  position?: string;
}

export interface PortfolioRepoConfig {
  repo: string;
  title?: string;
  description?: string;
  techs: string[];
  tools?: string[];
  demo?: string;
  media?: ProjectMedia;
}

export const PORTFOLIO_REPOS: PortfolioRepoConfig[] = [
  {
    repo: "ssoo-tp-2025-2c",
    title: "Master of Files",
    description:
      "Sistema distribuido de gestión de archivos en C, con planificación de queries, paginación bajo demanda y deduplicación.",
    techs: [
      "C",
      "Sockets",
      "Sistemas Distribuidos",
      "File Systems",
      "Concurrencia",
      "Paginación",
      "LRU",
      "CLOCK-M",
    ],
    tools: ["Linux", "Git", "GCC"],
    media: {
      type: "image",
      src: "Master-Of-Files.png",
      position: "80% 20%",
    },
  },
  {
    repo: "ssoo-tp-2025-1c",
    title: "The Rise of Gopher",
    description:
      "Simulador de sistema operativo en Go con planificación de procesos, CPU con MMU/TLB, memoria paginada con swap y E/S.",
    techs: [
      "Go",
      "Caché",
      "Paginación",
      "MMU",
      "TLB",
      "Planificación",
      "Swap",
      "Sistemas Distribuidos",
    ],
    tools: ["Linux", "Git"],
    media: {
      type: "image",
      src: "The-Rise-of-Gopher.png",
      position: "80% 20%",
    },
  },
  {
    repo: "ddsi-tp-2025",
    title: "MetaMapa",
    description:
      "Portal colaborativo de hechos geolocalizados en Java y Spring Boot, con ingesta multi-fuente, moderación y mapas.",
    techs: [
      "Java",
      "Spring Boot",
      "Thymeleaf",
      "MySQL",
      "Hibernate",
      "JPA",
      "Maven",
      "JWT",
      "REST API",
    ],
    tools: ["Dokploy", "Docker", "Git"],
    media: {
      type: "image",
      src: "MetaMapa.png",
      position: "top",
    },
  },
];
