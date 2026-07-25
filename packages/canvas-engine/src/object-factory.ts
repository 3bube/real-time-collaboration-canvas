import type {
  AudioObject,
  CanvasObject,
  ImageObject,
  ShapeObject,
  StickyObject,
  TextObject,
  Transform,
} from '@real-time-collab-canvas/shared-types';
import type Konva from 'konva';

// Extracts common transform/positioning fields; each type-specific builder extends this.
function baseConfig(objectId: string, transform: Transform): Konva.NodeConfig {
  return {
    id: objectId,
    x: transform.x,
    y: transform.y,
    rotation: transform.rotation,
    scaleX: transform.scaleX,
    scaleY: transform.scaleY,
    width: transform.width,
    height: transform.height,
  };
}

// Maps TextObject domain fields to Konva Text node config.
export function textConfig(object: TextObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    text: object.data.content,
    fontSize: object.data.fontSize,
    fontFamily: object.data.fontFamily,
    fill: object.data.color,
    align: object.data.align,
  };
}

// Maps ShapeObject (rect/ellipse/line/arrow) to Konva config; kind drives shape rendering.
export function shapeConfig(object: ShapeObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    kind: object.data.kind,
    fill: object.data.fill,
    stroke: object.data.stroke,
    strokeWidth: object.data.strokeWidth,
  };
}

// Maps StickyObject (colored note) to Konva config (text + background fill).
export function stickyConfig(object: StickyObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    text: object.data.content,
    fill: object.data.color,
  };
}

// Maps ImageObject to Konva config; app loads image from assetUrl and renders it.
export function imageConfig(object: ImageObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    assetUrl: object.data.assetUrl,
  };
}

// Maps AudioObject to Konva config; app renders waveform/controls and handles playback.
export function audioConfig(object: AudioObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    assetUrl: object.data.assetUrl,
    durationMs: object.data.durationMs,
    waveformPeaks: object.data.waveformPeaks,
  };
}

// Dispatcher: translates any CanvasObject type to Konva config (single translation point).
// React components call this to hydrate Konva Stage with the right node config per type.
export function toKonvaConfig(object: CanvasObject): Konva.NodeConfig {
  switch (object.type) {
    case 'text':
      return textConfig(object);
    case 'shape':
      return shapeConfig(object);
    case 'sticky':
      return stickyConfig(object);
    case 'image':
      return imageConfig(object);
    case 'audio':
      return audioConfig(object);
  }
}
