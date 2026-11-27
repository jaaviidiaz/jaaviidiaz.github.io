/**
 * Todo lo que NO viene de la API de GitHub vive aquí.
 * Los datos salen del README de perfil y del repositorio `portfolio` (noviembre 2026).
 */
export const PROFILE = {
  username: 'jaaviidiaz',
  displayName: 'Javier Díaz Rodríguez',
  headline: 'Estudiante de DAM en busca de prácticas',
  location: 'Málaga',
  bio: 'Estudiante del Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM) en Davante Medac Nova (Málaga). Me gusta construir interfaces limpias y usables, estructurar bien la lógica de las aplicaciones y resolver problemas con constancia, trabajo en equipo y aprendizaje continuo.',
  focus: 'Quiero seguir creciendo en el desarrollo de aplicaciones y software, sobre todo en interfaces web cuidando la usabilidad y la estructura del código.',

  email: 'diazrodjavier@gmail.com',
  linkedin: 'https://www.linkedin.com/in/javier-dr123',

  cvFile: 'cv.pdf',

  /** Repositorios que no deben aparecer como edificio (el del README de perfil). */
  excludeRepos: ['jaaviidiaz'],
  maxProjects: 8,

  /** Tecnologías del README de perfil, aunque aún no tengan código público. */
  declaredSkills: ['HTML', 'CSS', 'JavaScript', 'Java', 'Kotlin', 'MySQL', 'SQL', 'Git', 'Linux', 'Odoo'],
  learning: ['Python', 'Spring Boot'],

  /** Parcelas "en obras" de la aldea: proyectos que todavía no tienen repositorio. */
  upcoming: [
    {
      name: 'Signia',
      description: 'Propuesta de aplicación de traducción bidireccional en tiempo real de lengua de signos a voz con avatar 3D.',
    },
  ],

  timeline: [
    {
      period: '01/2026 a 03/2026',
      title: 'Prácticas en OpenWebinars',
      detail: 'Trabajando con Java, HTML, CSS, MySQL, SQL y Git.',
    },
    {
      period: 'En curso',
      title: 'Técnico Superior en Desarrollo de Aplicaciones Multiplataforma',
      detail: 'Davante Medac Nova (Málaga).',
    },
  ],
  certifications: 'OpenWebinars: Administración de BBDD con MySQL (DDL y DML), SQL desde cero, Git, Java intermedio, HTML5 y CSS3.',
  spokenLanguages: 'Inglés B2 (Trinity 2024) y francés básico.',
};
