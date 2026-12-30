import { PROJECTS } from '../data/projects';
import { Page } from '../scene/scene-types';

/** One address of the site and what it shows. */
export interface Destination {
  /** Without a slash in front, the way the router writes it. */
  readonly path: string;
  readonly title: string;
  readonly page: Page;
  /** Only means something when `page` is 'details'. */
  readonly projectIndex: number;
}

const HOME: Destination = {
  path: '',
  title: 'Rakesh Shibu, full stack developer',
  page: 'home',
  projectIndex: 0,
};

export const DESTINATIONS: readonly Destination[] = [
  HOME,
  tab('experience', 'Experience'),
  tab('projects', 'Projects'),
  ...PROJECTS.map((project, index): Destination => ({
    path: `projects/${project.slug}`,
    title: `${project.name}, Rakesh Shibu`,
    page: 'details',
    projectIndex: index,
  })),
  tab('skills', 'Skills'),
  tab('contact', 'Contact'),
];

/** What an address shows. Unknown addresses show the homepage. */
export function destinationAt(url: string): Destination {
  const path = pathOf(url).replace(/^\/|\/$/g, '');
  return DESTINATIONS.find((destination) => destination.path === path) ?? HOME;
}

export function addressOf(page: Page, projectIndex: number): string {
  const destination = DESTINATIONS.find(
    (candidate) =>
      candidate.page === page && (page !== 'details' || candidate.projectIndex === projectIndex),
  );
  return `/${(destination ?? HOME).path}`;
}

/** The address without its query and fragment. */
export function pathOf(url: string): string {
  return url.split(/[?#]/, 1)[0];
}

function tab(page: 'experience' | 'projects' | 'skills' | 'contact', name: string): Destination {
  return { path: page, title: `${name}, Rakesh Shibu`, page, projectIndex: 0 };
}
