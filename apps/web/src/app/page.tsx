import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <div className="text-center">
          <h1 className="mb-4 text-6xl font-bold text-primary-600">
            Split Billing
          </h1>
          <p className="mb-8 text-xl text-gray-600">
            Instant receipt scanning and conversational split intelligence
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/capture"
              className="rounded-lg bg-primary-600 px-8 py-4 text-lg font-semibold text-white transition-colors hover:bg-primary-700"
            >
              Start Splitting
            </Link>
            <a
              href="/api/health"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-gray-300 px-8 py-4 text-lg font-semibold transition-colors hover:bg-gray-100"
            >
              Check Status
            </a>
          </div>

          <div className="mt-16 grid gap-8 text-left sm:grid-cols-3">
            <div className="rounded-lg border border-gray-200 p-6">
              <h3 className="mb-2 text-xl font-semibold">📸 Instant Capture</h3>
              <p className="text-gray-600">
                Snap a photo of your receipt and let AI parse the details instantly
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 p-6">
              <h3 className="mb-2 text-xl font-semibold">💬 Smart Splitting</h3>
              <p className="text-gray-600">
                Use natural language to adjust who owes what in seconds
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 p-6">
              <h3 className="mb-2 text-xl font-semibold">🔗 Easy Sharing</h3>
              <p className="text-gray-600">
                Share a link with friends to track who has paid
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-16 text-center text-sm text-gray-500">
        <p>Built with Next.js, Express, and Vertex AI</p>
      </footer>
    </main>
  );
}
