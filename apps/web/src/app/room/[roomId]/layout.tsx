// Shared chrome for the room page and its guest-username screen.
// h-full/overflow-hidden/select-none match the Stitch export's body-level
// chrome — scoped here, not the global <body>, since the marketing routes
// (landing, boards) should scroll and allow selection. No background here:
// the real room paints its own dotted canvas grid (CanvasStage.tsx, and the
// box-loader fallback while it loads), so this stays plain for the guest
// screen, which isn't meant to look like a canvas.
export default function RoomLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-full overflow-hidden select-none">{children}</div>;
}
