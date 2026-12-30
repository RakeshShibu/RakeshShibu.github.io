import { Routes } from '@angular/router';
import { DESTINATIONS } from './navigation/addresses';

/**
 * Routes without components: all pages stay on screen and AddressSync tells the store which one
 * is current. Each project has a route of its own, so an unknown project is an unknown address.
 */
export const routes: Routes = [
  ...DESTINATIONS.map(({ path, title }) => ({
    path,
    title,
    pathMatch: 'full' as const,
    children: [],
  })),
  { path: '**', redirectTo: '' },
];
