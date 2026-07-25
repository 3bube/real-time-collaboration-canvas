import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import { getObjectBounds, type Bounds } from './viewport';

type CellKey = string;

function cellKey(cellX: number, cellY: number): CellKey {
  return `${cellX},${cellY}`;
}

function cellRange(bounds: Bounds, cellSize: number) {
  return {
    minCellX: Math.floor(bounds.minX / cellSize),
    minCellY: Math.floor(bounds.minY / cellSize),
    maxCellX: Math.floor(bounds.maxX / cellSize),
    maxCellY: Math.floor(bounds.maxY / cellSize),
  };
}

export class SpatialGrid {
  private cellSize: number;
  private cells = new Map<CellKey, Set<string>>();
  private objectCells = new Map<string, CellKey[]>();

  constructor(cellSize: number) {
    this.cellSize = cellSize;
  }

  insert(object: CanvasObject): void {
    const bounds = getObjectBounds(object.transform);
    const { minCellX, minCellY, maxCellX, maxCellY } = cellRange(bounds, this.cellSize);
    const keys: CellKey[] = [];

    for (let cx = minCellX; cx <= maxCellX; cx++) {
      for (let cy = minCellY; cy <= maxCellY; cy++) {
        const key = cellKey(cx, cy);
        keys.push(key);

        let cell = this.cells.get(key);
        if (!cell) {
          cell = new Set();
          this.cells.set(key, cell);
        }
        cell.add(object.id);
      }
    }

    this.objectCells.set(object.id, keys);
  }

  remove(id: string): void {
    const keys = this.objectCells.get(id);
    if (!keys) return;

    for (const key of keys) {
      const cell = this.cells.get(key);
      cell?.delete(id);
      if (cell && cell.size === 0) {
        this.cells.delete(key);
      }
    }

    this.objectCells.delete(id);
  }

  query(bounds: Bounds): string[] {
    const { minCellX, minCellY, maxCellX, maxCellY } = cellRange(bounds, this.cellSize);
    const found = new Set<string>();

    for (let cx = minCellX; cx <= maxCellX; cx++) {
      for (let cy = minCellY; cy <= maxCellY; cy++) {
        const cell = this.cells.get(cellKey(cx, cy));
        cell?.forEach((id) => found.add(id));
      }
    }

    return Array.from(found);
  }
}
