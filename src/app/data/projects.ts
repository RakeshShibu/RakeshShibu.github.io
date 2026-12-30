import { Project } from './models';

/** In the order of the wheel. The position also picks the particle picture (see scene/pictures). */
export const PROJECTS: readonly Project[] = [
  {
    slug: 'trip-management',
    name: 'Trip management',
    summary:
      'Takes an order from booking to delivery. Staff split it across trips, choose a vehicle and driver, follow the route, record expenses and design the invoice.',
    tools: ['TypeScript', 'Vite', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro:
      'A single trip touches a vehicle, a driver, a vendor and a client. This app keeps them together from the first order to the final invoice.',
    features: [
      'Create an order and split it across trips',
      'Choose a vehicle and driver for each trip',
      'Follow the route and store documents',
      'Record expenses and design the invoice',
    ],
  },
  {
    slug: 'vehicle-management',
    name: 'Vehicle management',
    summary:
      'Keeps the whole fleet in one place, as a table or cards. Each vehicle has its details, service history, payments, income and costs, with reports in PDF or Excel.',
    tools: ['TypeScript', 'Vite', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro:
      'Every vehicle has one record with its details, service history and money, so staff can see how it is doing.',
    features: [
      'Switch between a table and cards',
      'Track service, payments, income and costs',
      'Import many vehicles at once',
      'Export reports to PDF or Excel',
    ],
  },
  {
    slug: 'vendor-management',
    name: 'Vendor management',
    summary:
      "Holds each vendor's profile, bank accounts, opening balance, advances and payments. Bank changes go through a request, and reports can be previewed.",
    tools: ['TypeScript', 'Vite', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro:
      'Everything about a vendor sits on one profile, from the opening balance to the latest payment.',
    features: [
      'Record opening balances, advances and payments',
      'Keep several bank accounts for a vendor',
      'Send bank changes through a request',
      'Preview a report before printing or saving it',
    ],
  },
  {
    slug: 'client-management',
    name: 'Client management',
    summary:
      'Shows what each client owes, what they have paid and which trips a payment covered. It handles deductions and settlements, and logs every change.',
    tools: ['TypeScript', 'Vite', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro: 'Staff can see which trips a payment covered and what is still open for every client.',
    features: [
      'Match payments to trips',
      'Handle opening balances and deductions',
      'Settle what a client owes',
      'Read an activity log of every change',
    ],
  },
  {
    slug: 'driver-management',
    name: 'Driver management',
    summary:
      'Keeps driver profiles, documents, availability, trips, salary and settlements. A form adds one driver, an import adds many, and changes can wait for approval.',
    tools: ['TypeScript', 'Vite', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro: "A driver's documents, availability, trips and pay stay together on one profile.",
    features: [
      'Add one driver with a step-by-step form',
      'Import many drivers at once',
      'Track documents and availability',
      'Manage salary and settlements, with approval',
    ],
  },
  {
    slug: 'branch-management',
    name: 'Branch management',
    summary:
      'Records each branch with its address, map location, working hours, documents, bank details and assets. I built it together with teammates.',
    tools: ['TypeScript', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro: 'Each branch has its own record. I built this together with teammates.',
    features: [
      'Save the address and map location',
      'Set working hours',
      'Store documents and bank details',
      'List the assets at each branch',
    ],
  },
  {
    slug: 'app-builder',
    name: 'App Builder',
    summary:
      'Takes an app from idea to release. I built the Ideation step, where teams write topics, upload clickable prototypes and lock each stage before the next.',
    tools: ['Angular', 'TypeScript', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro:
      'App Builder guides a team through each stage of making an app. I built Ideation, the step where the idea takes shape.',
    features: [
      'Write the topics for a new app',
      'Upload clickable prototypes',
      'Lock each stage when it is agreed',
      'Open the next stage only after the lock',
    ],
  },
  {
    slug: 'user-management',
    name: 'User management',
    summary:
      'Adds staff with personal and work details, then sets what each role can see and do. An approver compares the change with the current access.',
    tools: ['Angular', 'TypeScript', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro:
      'Admins add staff and decide their access. Another person checks the change before it is accepted.',
    features: [
      'Add staff with personal and work details',
      'Choose what each role can see and do',
      'Compare a change with the current access',
      'Accept the request after checking it',
    ],
  },
  {
    slug: 'font-management',
    name: 'Font management',
    summary:
      "Adds, previews and manages the fonts used across the company's apps. One person requests a change, and another person approves it before it is used.",
    tools: ['Angular', 'TypeScript', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro: "The fonts used across the company's apps are managed from one screen.",
    features: [
      'Add a font and preview it',
      'Update fonts from one place',
      'Request a change',
      'Have another person approve it',
    ],
  },
  {
    slug: 'language-management',
    name: 'Language management',
    summary:
      'Adds and edits the languages the apps support. The team gets a dashboard, a full list of languages and change requests, all in one place.',
    tools: ['Angular', 'TypeScript', 'Python', 'PostgreSQL'],
    origin: 'Built at Muoooum Software',
    intro: 'The team controls which languages the apps offer without looking through each app.',
    features: [
      'See the languages on a dashboard',
      'Add or edit a language in the list',
      'Send a change request',
    ],
  },
  {
    slug: 'content-and-profiles',
    name: 'Content and profiles',
    summary:
      'Lets the team create content templates, keep existing content up to date and view business profiles. Every change goes through a request before it is used.',
    tools: ['Angular', 'TypeScript'],
    origin: 'Built at Muoooum Software',
    intro: 'The team prepares content once as a template and keeps it up to date.',
    features: [
      'Create content templates',
      'Update existing content',
      'View business profiles',
      'Send changes through requests',
    ],
  },
  {
    slug: 'shared-ui-toolkit',
    name: 'Shared UI toolkit',
    summary:
      "Ready-made parts used across the company's apps, such as fields, pickers, pop-ups and image editors. One shared colour change reaches every app.",
    tools: ['TypeScript', 'CSS'],
    origin: 'Built at Muoooum Software',
    intro: 'Fields, pickers and pop-ups come from one shared set, so the apps look and work alike.',
    features: [
      'Fields, pickers and pop-ups',
      'File upload and image editors',
      'A permission tree',
      'Shared colours that change every app at once',
    ],
  },
  {
    slug: 'core-app',
    name: 'Core app',
    summary:
      'The first screens people see: splash screen, sign-up, sign-in, code check and profile setup. It also holds settings, password and notification screens.',
    tools: ['Angular', 'TypeScript'],
    origin: 'Built at Muoooum Software',
    intro: 'The core app takes a person from the splash screen to a finished profile.',
    features: [
      'Sign up, sign in and enter a code',
      'Set up a profile',
      'Change settings, password and notifications',
      'Use layouts made for tablets',
    ],
  },
  {
    slug: 'dance-website',
    name: 'Dance website',
    summary:
      'A public website for a dance company, open to anyone online. The screens are built with React, with HTML and CSS for their structure and style.',
    tools: ['React'],
    origin: null,
    intro: 'A public website for a dance company, built with React.',
    features: [],
  },
  {
    slug: 'product-catalog',
    name: 'Product catalog',
    summary:
      'My own full stack project. Shoppers filter by category, search by keyword and sort by price. Java reads the products from MySQL, and React shows them.',
    tools: ['Java', 'Spring Boot', 'Hibernate', 'MySQL', 'React', 'Bootstrap'],
    origin: 'Personal project',
    intro: 'A Java service reads the products from MySQL, and React shows them to the shopper.',
    features: ['Filter products by category', 'Search by keyword', 'Sort by price'],
  },
];
