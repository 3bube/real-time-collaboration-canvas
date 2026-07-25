import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import { getObjectBounds, type Bounds } from './viewport';

type CellKey = string;

// Creates a unique string key for a cell coordinate.
function cellKey(cellX: number, cellY: number): CellKey {
  return `${cellX},${cellY}`;
}

// Finds the range of cells a bounding box spans.
function cellRange(bounds: Bounds, cellSize: number) {
  return {
    minCellX: Math.floor(bounds.minX / cellSize),
    minCellY: Math.floor(bounds.minY / cellSize),
    maxCellX: Math.floor(bounds.maxX / cellSize),
    maxCellY: Math.floor(bounds.maxY / cellSize),
  };
}

// Uniform grid spatial index for hit-testing. Divides world into square cells;
// objects can span multiple cells. Fast query(bounds) without re-measuring object positions.
export class SpatialGrid {
  private cellSize: number;
  private cells = new Map<CellKey, Set<string>>();
  private objectCells = new Map<string, CellKey[]>();

  constructor(cellSize: number) {
    this.cellSize = cellSize;
  }

  // Adds an object to all cells it overlaps. Objects can span multiple cells.
  insertObject(object: CanvasObject): void {
    const bounds = getObjectBounds(object.transform);
    const { minCellX, minCellY, maxCellX, maxCellY } = cellRange(bounds, this.cellSize);
    const keys: CellKey[] = [];

    for (let cellColumnIndex = minCellX; cellColumnIndex <= maxCellX; cellColumnIndex++) {
      for (let cellRowIndex = minCellY; cellRowIndex <= maxCellY; cellRowIndex++) {
        const key = cellKey(cellColumnIndex, cellRowIndex);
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

  // Removes an object from the index (typically after deletion or when moving out of view).
  removeObject(objectId: string): void {
    const keys = this.objectCells.get(objectId);
    if (!keys) return;

    for (const key of keys) {
      const cell = this.cells.get(key);
      cell?.delete(objectId);
      if (cell && cell.size === 0) {
        this.cells.delete(key);
      }
    }

    this.objectCells.delete(objectId);
  }

  // Returns all object ids overlapping the query bounds (e.g., selection rect or hit-test).
  // Fast: O(w*h) in cell count, not in total object count.
  queryObjectsInBounds(bounds: Bounds): string[] {
    const { minCellX, minCellY, maxCellX, maxCellY } = cellRange(bounds, this.cellSize);
    const found = new Set<string>();

    for (let cellColumnIndex = minCellX; cellColumnIndex <= maxCellX; cellColumnIndex++) {
      for (let cellRowIndex = minCellY; cellRowIndex <= maxCellY; cellRowIndex++) {
        const cell = this.cells.get(cellKey(cellColumnIndex, cellRowIndex));
        cell?.forEach((objectId) => found.add(objectId));
      }
    }

    return Array.from(found);
  }
}
