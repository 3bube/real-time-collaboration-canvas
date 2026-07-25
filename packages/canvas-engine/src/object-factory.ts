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

function baseConfig(id: string, transform: Transform): Konva.NodeConfig {
  return {
    id,
    x: transform.x,
    y: transform.y,
    rotation: transform.rotation,
    scaleX: transform.scaleX,
    scaleY: transform.scaleY,
    width: transform.width,
    height: transform.height,
  };
}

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

export function shapeConfig(object: ShapeObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    kind: object.data.kind,
    fill: object.data.fill,
    stroke: object.data.stroke,
    strokeWidth: object.data.strokeWidth,
  };
}

export function stickyConfig(object: StickyObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    text: object.data.content,
    fill: object.data.color,
  };
}

export function imageConfig(object: ImageObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    assetUrl: object.data.assetUrl,
  };
}

export function audioConfig(object: AudioObject): Konva.NodeConfig {
  return {
    ...baseConfig(object.id, object.transform),
    assetUrl: object.data.assetUrl,
    durationMs: object.data.durationMs,
    waveformPeaks: object.data.waveformPeaks,
  };
}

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
