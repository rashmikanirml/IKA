import DesignStudio from './DesignStudio';

export default function NewDesigns() {
  return (
    <div className="bg-gradient-to-b from-amber-50 via-white to-white">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="rounded-3xl border border-amber-200 bg-white/90 p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-700">New design flow</p>
          <h1 className="mt-2 text-4xl font-bold text-gray-900">Image Scan and Generate Designs</h1>
          <p className="mt-3 max-w-3xl text-gray-600">
            Upload an uncut stone image, scan it, and generate new design ideas from the same workflow.
            This page is the clearer entry point for the design-generation feature.
          </p>
        </div>
        <div className="mt-8">
          <DesignStudio />
        </div>
      </div>
    </div>
  );
}