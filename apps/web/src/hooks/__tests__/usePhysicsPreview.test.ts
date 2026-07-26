import { act, renderHook } from "@testing-library/react";
import { usePhysicsPreview } from "../usePhysicsPreview";

const mockBeginDrag = jest.fn();
const mockUpdateDragPosition = jest.fn();
const mockEndDrag = jest.fn();
const mockStartFieldMode = jest.fn();
const mockUpdateFieldOrigin = jest.fn();
const mockStopFieldMode = jest.fn();

// usePhysicsMode's own orchestration (start/stop lifecycle, drag springs,
// settle detection) is already covered by usePhysicsMode.test.ts against a
// mocked physics simulation. This test only covers usePhysicsPreview's own
// scripting — when it calls beginDrag/updateDragPosition/endDrag as Sarah's
// cursor travels — so it mocks usePhysicsMode entirely rather than
// re-testing it through a second fake-timers rAF loop.
jest.mock("../usePhysicsMode", () => ({
  usePhysicsMode: () => ({
    isSimulating: false,
    beginDrag: mockBeginDrag,
    updateDragPosition: mockUpdateDragPosition,
    endDrag: mockEndDrag,
    startFieldMode: mockStartFieldMode,
    updateFieldOrigin: mockUpdateFieldOrigin,
    stopFieldMode: mockStopFieldMode,
  }),
}));

beforeEach(() => {
  mockBeginDrag.mockClear();
  mockUpdateDragPosition.mockClear();
  mockEndDrag.mockClear();
  mockStartFieldMode.mockClear();
  mockUpdateFieldOrigin.mockClear();
  mockStopFieldMode.mockClear();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("usePhysicsPreview", () => {
  it("starts with no object being dragged", () => {
    const { result } = renderHook(() => usePhysicsPreview());

    expect(result.current.draggingObjectId).toBeNull();
    expect(mockBeginDrag).not.toHaveBeenCalled();
  });

  it("grabs the first scripted object once Sarah's cursor reaches it", () => {
    const { result } = renderHook(() => usePhysicsPreview());

    // Sarah starts at (10, 10); "preview-shape"'s center is ~244 logical
    // units away, covered in ~2.7s at SARAH_SPEED — 3s reaches it without
    // also covering the ~2.8s carry-to-drop-point leg that follows.
    act(() => jest.advanceTimersByTime(3000));

    expect(mockBeginDrag).toHaveBeenCalledWith("preview-shape", expect.any(Object));
    expect(result.current.draggingObjectId).toBe("preview-shape");
  });

  it("carries the grabbed object toward the drop point via updateDragPosition", () => {
    renderHook(() => usePhysicsPreview());

    act(() => jest.advanceTimersByTime(3000)); // long enough to grab, not to also release
    mockUpdateDragPosition.mockClear();
    act(() => jest.advanceTimersByTime(200)); // a few more frames, still carrying

    expect(mockUpdateDragPosition).toHaveBeenCalledWith("preview-shape", expect.any(Object));
  });

  it("updates the dragged object's own rendered position every frame while carrying, not just on release", () => {
    const { result } = renderHook(() => usePhysicsPreview());
    const originalX = result.current.objects.find((object) => object.id === "preview-shape")!.transform.x;

    act(() => jest.advanceTimersByTime(3000)); // long enough to grab
    act(() => jest.advanceTimersByTime(200)); // a few more frames, still carrying (not yet released)

    const carryingX = result.current.objects.find((object) => object.id === "preview-shape")!.transform.x;
    expect(carryingX).not.toBeCloseTo(originalX, 0);
  });

  it("releases the object once it reaches the drop point, then moves on to the next object", () => {
    const { result } = renderHook(() => usePhysicsPreview());

    // ~5.5s covers grabbing and carrying "preview-shape" to its drop point;
    // 8s gives margin without also completing the full 3-object loop back
    // around to "preview-shape" again (~15.6s), which would make the final
    // assertion ambiguous.
    act(() => jest.advanceTimersByTime(8000));

    expect(mockEndDrag).toHaveBeenCalledWith("preview-shape", expect.any(Object));
    expect(result.current.draggingObjectId).not.toBe("preview-shape");
  });

  describe("user field (visitor's hover-attract)", () => {
    it("starts attract field mode via startUserField", () => {
      const { result } = renderHook(() => usePhysicsPreview());

      act(() => result.current.startUserField());

      expect(mockStartFieldMode).toHaveBeenCalledWith("attract");
    });

    it("forwards the origin via updateUserFieldOrigin", () => {
      const { result } = renderHook(() => usePhysicsPreview());

      act(() => result.current.updateUserFieldOrigin({ x: 100, y: 50 }));

      expect(mockUpdateFieldOrigin).toHaveBeenCalledWith({ x: 100, y: 50 });
    });

    it("re-asserts attract field mode on every updateUserFieldOrigin call, not just on hover-enter", () => {
      // Guards against the shared simulation having been torn down (see
      // usePhysicsMode's idle-teardown, triggered by Sarah's own script)
      // between a single startUserField call and a later mouse move —
      // updateFieldOrigin alone is a no-op once that's happened.
      const { result } = renderHook(() => usePhysicsPreview());

      act(() => result.current.updateUserFieldOrigin({ x: 10, y: 10 }));
      act(() => result.current.updateUserFieldOrigin({ x: 20, y: 20 }));

      expect(mockStartFieldMode).toHaveBeenCalledTimes(2);
      expect(mockStartFieldMode).toHaveBeenCalledWith("attract");
    });

    it("stops field mode via stopUserField", () => {
      const { result } = renderHook(() => usePhysicsPreview());

      act(() => result.current.stopUserField());

      expect(mockStopFieldMode).toHaveBeenCalled();
    });
  });
});
