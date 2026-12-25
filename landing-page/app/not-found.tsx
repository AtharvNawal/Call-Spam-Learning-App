export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-6 px-6">
      <h1 className="text-4xl font-semibold">This page does not exist</h1>
      <p className="text-lg text-mist">Check the link, or go back to the start.</p>
      <a
        href="/"
        className="flex min-h-12 items-center rounded-full bg-coral px-7 text-lg font-semibold"
      >
        Go to the home page
      </a>
    </main>
  );
}
