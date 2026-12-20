import { Link } from "react-router";

export default function NotFound() {
  // Keep unknown client-side routes useful instead of rendering a blank page.
  return (
    <main className="grid min-h-screen place-items-center bg-white p-6 text-center dark:bg-gray-950">
      <div>
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
          404
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-gray-950 dark:text-white">
          Page not found
        </h1>
        <p className="mt-3 text-gray-600 dark:text-gray-300">
          The page you requested does not exist.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-md border border-indigo-600 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-gray-800"
        >
          Go to home
        </Link>
      </div>
    </main>
  );
}
