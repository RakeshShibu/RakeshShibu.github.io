import { RenderMode, ServerRoute } from '@angular/ssr';

/** Every address in app.routes.ts becomes a ready-made HTML file. */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
