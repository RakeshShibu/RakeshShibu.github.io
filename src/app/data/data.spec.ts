/// <reference types="node" />
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CONTACT_LINKS } from './contact';
import { PROJECTS } from './projects';
import { REQUEST_FLOW } from './request-flow';
import { SKILLS } from './skills';
import { logoForTool, TOOL_ROLES } from './tool-roles';

/** Tests run from the root of the site. */
const logoExists = (logo: string): boolean => existsSync(join(process.cwd(), 'public', logo));
const toAddress = (name: string): string => name.toLowerCase().replaceAll(' ', '-');

describe('portfolio data', () => {
  it('has 15 projects, each with its own address made from its name', () => {
    expect(PROJECTS.length).toBe(15);
    expect(new Set(PROJECTS.map(({ slug }) => slug)).size).toBe(15);
    for (const { slug, name } of PROJECTS) expect(slug).toBe(toAddress(name));
  });

  it('has a summary, an intro and at least one tool for every project', () => {
    for (const { summary, intro, tools } of PROJECTS) {
      expect(summary).not.toBe('');
      expect(intro).not.toBe('');
      expect(tools.length).toBeGreaterThan(0);
    }
  });

  it('has 19 different skills, each with a logo file and two hex colours', () => {
    expect(SKILLS.length).toBe(19);
    expect(new Set(SKILLS.map(({ name }) => name)).size).toBe(19);
    for (const { logo, colour, accent } of SKILLS) {
      expect(logoExists(logo), logo).toBe(true);
      expect(colour).toMatch(/^#[0-9a-f]{6}$/);
      expect(accent).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('has a role and a logo file for every tool used in a project', () => {
    for (const tool of PROJECTS.flatMap(({ tools }) => tools)) {
      expect(TOOL_ROLES[tool], tool).toBeTruthy();
      expect(logoExists(logoForTool(tool)), tool).toBe(true);
    }
  });

  it('follows a request through Angular, Python and PostgreSQL', () => {
    const names = REQUEST_FLOW.skillIndexes.map((index) => SKILLS[index].name);
    expect(names).toEqual(['Angular', 'Python', 'PostgreSQL']);
    expect(REQUEST_FLOW.captions.length).toBe(5);
    const tools = REQUEST_FLOW.toolIndexes.map((group) => group.map((i) => SKILLS[i].name));
    expect(tools).toEqual([
      ['TypeScript', 'JavaScript', 'HTML', 'CSS', 'Vite', 'React', 'Bootstrap'],
      ['Java', 'Spring Boot'],
      ['Hibernate', 'MySQL'],
    ]);
  });

  it('opens only web links in a new tab', () => {
    expect(CONTACT_LINKS.length).toBe(4);
    for (const { href, external } of CONTACT_LINKS) {
      expect(href.startsWith('https://')).toBe(external);
    }
  });
});
