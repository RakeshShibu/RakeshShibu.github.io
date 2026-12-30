export type ToolName =
  | 'Angular'
  | 'TypeScript'
  | 'Vite'
  | 'Python'
  | 'PostgreSQL'
  | 'CSS'
  | 'React'
  | 'Java'
  | 'Spring Boot'
  | 'Hibernate'
  | 'MySQL'
  | 'Bootstrap';

export interface Project {
  /** Used in the address, for example /projects/trip-management. */
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
  readonly tools: readonly ToolName[];
  /** Line under the name on the details page. Null when it is not decided yet. */
  readonly origin: 'Built at Muoooum Software' | 'Personal project' | null;
  readonly intro: string;
  readonly features: readonly string[];
}

export interface Skill {
  readonly name: string;
  /** Path of the official logo inside /public, for example logos/angular.svg. */
  readonly logo: string;
  /** Main and accent particle colours taken from the logo. */
  readonly colour: string;
  readonly accent: string;
  readonly description: string;
}

export interface ContactLink {
  readonly label: string;
  /** Shorter wording, for the buttons in the chat bubble. */
  readonly answer: string;
  readonly href: string;
  readonly external: boolean;
}
