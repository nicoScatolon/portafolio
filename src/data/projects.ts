// src/data/projects.ts
export interface Project {
  slug: string;
  title: string;
  description: string; // Descripción corta para la tarjeta
  longDescription: string; // Descripción larga en formato Markdown
  media: {
    type: "image" | "video";
    src: string;
    poster?: string;
  };
  techs: string[];
  github?: string; // URL del repositorio de GitHub
  demo?: string; // URL del demo en vivo (opcional)
}

export const projects: Project[] = [
  {
    slug: "master-of-files",
    title: "Master of Files",
    description: "Sistema distribuido de gestión de archivos con planificación de queries y file system personalizado.",
    longDescription: `
# Master of Files

🎓 **Trabajo Práctico – Sistemas Operativos**

🏫 *Universidad Tecnológica Nacional – Facultad Regional Buenos Aires (UTN-FRBA)*


📅 *Segundo cuatrimestre de 2025*

---

> 💾 Este trabajo práctico propone el desarrollo de un **sistema distribuido de gestión de archivos**, donde múltiples componentes cooperan para interpretar consultas, planificar su ejecución y persistir información de manera eficiente, aplicando conceptos centrales de la materia.

---

## 👥 Integrantes

* [Mateo Brancato](https://github.com/MateooSB)
* [German Carapezza](https://github.com/GerCarapezza)
* [Franco Ibañez](https://github.com/franmaxi)
* [Dalia Morel](https://github.com/daliamorel24)
* [Nicolás Scatolon](https://github.com/nicoScatolon)

---

## 🧠 Descripción general del proyecto

**Master of Files** es una simulación de una plataforma distribuida orientada al manejo de archivos y versiones. El sistema recibe *queries* compuestas por instrucciones de alto nivel, las planifica según distintos criterios y las ejecuta sobre un File System propio que soporta **paginación**, **caché**, **persistencia**, **deduplicación** y **concurrencia**.

Cada componente del sistema se ejecuta como un proceso independiente y se comunica con los demás mediante **sockets** y un **protocolo de mensajes**, permitiendo su despliegue en múltiples máquinas y el análisis del comportamiento bajo distintas cargas.

Los módulos que integran el sistema son:

* 🧩 **Query Control**: Franco Ibañez
* 🧠 **Master**: Franco Ibañez y Dalia Morel
* ⚙️ **Worker**: German Carapezza y Nicolás Scatolon
* 💾 **Storage**: Mateo Brancato y Franco Ibañez

---

## 🧩 Componentes del sistema

### 🧩 Query Control

El módulo **Query Control** es el punto de entrada al sistema. Su función es solicitar la ejecución de una *query* definida en un archivo, indicando además una prioridad asociada.

Responsabilidades principales:

* Conexión inicial con el módulo **Master**.
* Envío del path de la query junto con su prioridad.
* Recepción de mensajes de lectura generados durante la ejecución.
* Notificación del resultado final de la query.

Este módulo permite simular múltiples clientes solicitando operaciones concurrentes sobre el sistema.

---

### 🧠 Master

El **Master** actúa como el coordinador central del sistema, siendo responsable de administrar y planificar la ejecución de las queries.

Funciones clave:

* Recepción de queries desde múltiples Query Control.
* Asignación de identificadores únicos a cada query.
* Planificación de corto plazo mediante:
  * FIFO
  * Prioridades con desalojo
  * Mecanismo de *aging* para evitar inanición
* Coordinación dinámica con múltiples **Workers**.
* Reenvío de resultados parciales al Query Control correspondiente.
* Manejo de desconexiones de clientes y workers durante la ejecución.

Este módulo define el grado de multiprocesamiento del sistema según la cantidad de Workers conectados.

---

### ⚙️ Worker

El módulo **Worker** es el encargado de ejecutar efectivamente las queries, interpretando instrucción por instrucción.

Características principales:

* Interpretación secuencial de archivos de query.
* Ejecución de instrucciones como: \`CREATE\`, \`TRUNCATE\`, \`READ\`, \`WRITE\`, \`TAG\`, \`COMMIT\`, \`FLUSH\`, \`DELETE\` y \`END\`.
* Comunicación directa con **Storage** para operaciones persistentes.
* Implementación de una **memoria interna** con paginación bajo demanda.
* Soporte de algoritmos de reemplazo de páginas (LRU y CLOCK-M).
* Capacidad de ser desalojado y reanudar la ejecución desde un Program Counter específico.

Este módulo permite analizar el impacto del uso de memoria, los reemplazos de páginas y la latencia asociada.

---

### 💾 Storage

El módulo **Storage** implementa un File System propio sobre el sistema operativo anfitrión.

Responsabilidades:

* Inicialización y montaje del File System.
* Gestión de bloques físicos y lógicos.
* Administración de Files y Tags con control de versiones.
* Persistencia de datos mediante estructuras nativas y metadata.
* Implementación de **deduplicación de bloques** usando hashing MD5.
* Manejo de accesos concurrentes desde múltiples Workers.

Este componente representa el núcleo persistente del sistema y permite estudiar el funcionamiento interno de un sistema de archivos real.

---

✨ Este trabajo práctico integra conceptos de **planificación**, **memoria**, **sistemas distribuidos**, **file systems** y **sincronización**, consolidando los contenidos fundamentales de la materia en una implementación práctica.
    `,

    media: {
      type: "image",
      src: "Master-Of-Files.png",
    },
    techs: ["C", "Sockets", "Sistemas Distribuidos", "File Systems", "Concurrencia", "Paginación", "LRU", "CLOCK-M"],
    github: "https://github.com/nicoScatolon/ssoo-tp-2025-2c",
  },

{
  slug: "the-rise-of-gopher",
  title: "The Rise of Gopher",
  description: "Simulación didáctica de un sistema operativo moderno con Kernel, CPU, Memoria y I/O.",
  longDescription: `
# The Rise of Gopher

🎓 **Trabajo Práctico – Sistemas Operativos**
🏫 *Universidad Tecnológica Nacional – Facultad Regional Buenos Aires (UTN-FRBA)*
📅 *Primer cuatrimestre de 2025*

---

> 💡 Este proyecto propone una simulación didáctica de un sistema operativo moderno, enfocándose en la interacción entre sus componentes internos y en la aplicación práctica de los conceptos vistos en clase.

---

## 👥 Integrantes

- [Mateo Brancato](https://github.com/MateooSB)
- [German Carapezza](https://github.com/GerCarapezza)
- [Franco Ibañez](https://github.com/franmaxi)
- [Dalia Morel](https://github.com/daliamorel24)
- [Nicolás Scatolon](https://github.com/nicoScatolon)

---

## 🧠 Descripción general del proyecto

El sistema implementado replica, de forma modular, el funcionamiento interno de un sistema operativo. Cada componente se ejecuta como un proceso independiente y se comunica con los demás a través de **protocolos de red**, permitiendo una arquitectura distribuida y escalable.

Los módulos principales del sistema son:

* 🧠 **Kernel**: Franco Ibañez y Dalia Morel
* ⚙️ **CPU**: Mateo Brancato, German Carapezza y Nicolás Scatolon
* 💾 **Memoria**: German Carapezza y Nicolás Scatolon
* 🔌 **I/O**: Nicolás Scatolon

El proyecto permite ejecutar procesos definidos por pseudocódigo, administrar su ciclo de vida completo y simular el impacto realista de la memoria virtual y la entrada/salida bloqueante.

---

## 🧩 Componentes del sistema

### 🧠 Kernel

El Kernel actúa como el **orquestador central** del sistema. Sus responsabilidades incluyen:

* Creación, planificación y finalización de procesos.
* Manejo de los estados clásicos: \`NEW\`, \`READY\`, \`EXEC\`, \`BLOCKED\`, \`READY_SUSPENDED\`, \`BLOCKED_SUSPENDED\` y \`EXIT\`.
* Implementación de planificación de **largo**, **mediano** y **corto plazo**.
* Selección dinámica del algoritmo de corto plazo mediante archivo de configuración:
  * FIFO
  * SJF con y sin desalojo
  * Algoritmo propio definido para el trabajo
* Coordinación con:
  * **CPU**, para el despacho y desalojo de procesos.
  * **Memoria**, para la inicialización, suspensión y liberación de procesos.
  * **I/O**, para la gestión de bloqueos por dispositivos.
* Registro de métricas y generación de logs detallados sobre cambios de estado y decisiones de planificación.

---

### ⚙️ CPU

La CPU simula la ejecución de instrucciones de los procesos mediante el clásico **ciclo de instrucción**:

\`Fetch → Decode → Execute\`

Principales características:

* Comunicación con el Kernel mediante dos canales independientes:
  * **Dispatch**, para recibir contextos de ejecución.
  * **Interrupt**, para recibir señales de desalojo.
* Acceso a Memoria para obtener instrucciones y datos.
* Traducción de direcciones lógicas a físicas a través de una **MMU**, con soporte de **TLB**.
* Implementación de algoritmos de reemplazo configurables para la TLB.
* Ejecución de instrucciones de pseudocódigo como operaciones de lectura, escritura, saltos, llamadas a I/O y finalización del proceso.

---

### 💾 Memoria

Este módulo representa la **memoria principal** del sistema junto con un área de **swap** persistente.

Funcionalidades:

* Administración del espacio de direcciones de cada proceso mediante **paginación**.
* Manejo de tablas de páginas y asignación de marcos físicos.
* Atención de solicitudes provenientes de:
  * Kernel (alta, suspensión y baja de procesos).
  * CPU (lectura de instrucciones y acceso a datos).
* Simulación de operaciones de **swap in** y **swap out**, incluyendo retardos configurables para modelar el acceso a disco.
* Registro de métricas y posibilidad de generar dumps del estado de la memoria.

---

### 🔌 I/O

Cada módulo de I/O representa un **dispositivo independiente** capaz de ejecutar operaciones bloqueantes.

* Recibe solicitudes desde el Kernel indicando:
  * Proceso solicitante.
  * Tiempo de operación a simular.
* Bloquea el proceso durante el tiempo indicado.
* Notifica al Kernel una vez finalizada la operación para su replanificación.
* Se pueden ejecutar concurrentemente múltiples instancias de I/O.

---

✨ Este proyecto integra conceptos fundamentales de **planificación de procesos**, **gestión de memoria**, **ciclo de instrucción**, **MMU**, **TLB**, **sistemas distribuidos** y **sincronización**, consolidando el conocimiento práctico de Sistemas Operativos.
`,
  media: {
    type: "image",
    src: "The-Rise-of-Gopher.png",
  },
  techs: ["Go", "Caché", "Paginación", "MMU", "TLB", "Planificación", "Swap", "Sistemas Distribuidos"],
  github: "https://github.com/nicoScatolon/ssoo-tp-2025-1c",
},
  {
  slug: "metamapa",
  title: "MetaMapa",
  description: "Plataforma descentralizada de mapeo colaborativo para la recolección y visualización de hechos.",
  longDescription: `
# MetaMapa

> ⚠️ **Documentación en construcción**  
> Esta sección está siendo elaborada. A continuación se presenta un video demostrativo del despliegue del proyecto.

🏫 *Universidad Tecnológica Nacional – Facultad Regional Buenos Aires (UTN-FRBA)*

📅 Año *2025*

---

## 🎥Entrega Despliegue del Proyecto

Este video fue presentado como parte de la entrega de despliegue del proyecto, sirve para demostrar su funcionamiento y las características principales implementadas.
<iframe width="100%" height="500" src="https://www.youtube.com/embed/HmwNubMAsCE" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

---



---
  `,

  media: {
    type: "image",
    src: "MetaMapa.png",
  },
  techs: ["Java", "Spring Boot", "Thymeleaf", "MySQL", "Dokploy", "Hibernate","JPA", "MultiModulo", "Maven", "JWT", "REST API", "Stateless Auth"],
  github: "https://github.com/nicoScatolon/ddsi-tp-2025",
}
];