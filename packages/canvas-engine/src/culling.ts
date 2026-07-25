import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import { getObjectBounds, getVisibleBounds, isInView, type Viewport } from './viewport';

// Filters objects to only those visible in viewport; enables 100+ objects to render smoothly.
// Returns full objects (not just ids) so caller doesn't need second lookup.
export function cullObjects(objects: CanvasObject[], viewport: Viewport, margin = 0): CanvasObject[] {
  const visibleBounds = getVisibleBounds(viewport, margin);

  return objects.filter((object) => isInView(getObjectBounds(object.transform), visibleBounds));
}
