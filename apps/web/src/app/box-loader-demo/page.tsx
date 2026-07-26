import BoxLoaderDemo from "@/components/ui/box-loader-demo";

// Standalone viewing page for the box-loader component — not part of the
// product's own navigation, just a place to see it in isolation.
export default function BoxLoaderDemoPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <BoxLoaderDemo />
    </main>
  );
}
