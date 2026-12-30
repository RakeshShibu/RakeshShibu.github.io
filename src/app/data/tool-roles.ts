import { ToolName } from './models';
import { SKILLS } from './skills';

/** What each tool does in a project, shown on the details page. */
export const TOOL_ROLES: Readonly<Record<ToolName, string>> = {
  Angular: 'Builds the screens',
  TypeScript: 'Catches mistakes before the app runs',
  Vite: 'Packs the app for the browser',
  Python: 'Takes requests in and sends answers out',
  PostgreSQL: 'Runs the business rules and keeps records',
  CSS: 'Holds the shared colours and layout',
  React: 'Builds the screens',
  Java: 'Runs the product service',
  'Spring Boot': 'Gives the REST services',
  Hibernate: 'Links the code to the tables',
  MySQL: 'Stores the products',
  Bootstrap: 'Gives responsive parts',
};

/** Path of the tool's official logo, taken from the skills so each logo is listed only once. */
export function logoForTool(tool: ToolName): string {
  const skill = SKILLS.find(({ name }) => name === tool);
  if (!skill) throw new Error(`No logo for ${tool}`);
  return skill.logo;
}
