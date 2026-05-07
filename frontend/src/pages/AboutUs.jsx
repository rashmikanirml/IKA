export default function AboutUs() {
  return (
    <div className="bg-gradient-to-b from-amber-50 via-white to-white">
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-700">About IKA</p>
          <h1 className="mt-4 text-5xl font-bold tracking-tight text-gray-900">Jewelry and gemstones with a more personal marketplace.</h1>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            IKA connects buyers, sellers, and creators in one place. We make it easier to discover gems,
            compare designs, upload stones for design generation, and publish listings with confidence.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">Trusted discovery</h2>
            <p className="mt-3 text-gray-600">
              Explore curated gems with rich details, pricing, and images before you buy.
            </p>
          </div>
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">Seller tools</h2>
            <p className="mt-3 text-gray-600">
              Publish gems, scan stones, and generate new design ideas from the same workspace.
            </p>
          </div>
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">Better buying</h2>
            <p className="mt-3 text-gray-600">
              Wishlist, cart, checkout, and order history keep the shopping flow simple end to end.
            </p>
          </div>
        </div>

        <div className="mt-14 rounded-3xl bg-gray-900 p-8 text-white shadow-lg">
          <h2 className="text-2xl font-semibold">Our mission</h2>
          <p className="mt-4 max-w-3xl text-gray-300">
            Build a modern gem marketplace that helps people move from inspiration to purchase faster,
            while giving sellers practical tools to list and showcase their products.
          </p>
        </div>
      </section>
    </div>
  );
}