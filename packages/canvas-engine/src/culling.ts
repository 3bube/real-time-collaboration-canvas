import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import { getObjectBounds, getVisibleBounds, isInView, type Viewport } from './viewport';

export function cullObjects(objects: CanvasObject[], viewport: Viewport, margin = 0): CanvasObject[] {
  const visibleBounds = getVisibleBounds(viewport, margin);

  return objects.filter((object) => isInView(getObjectBounds(object.transform), visibleBounds));
}
