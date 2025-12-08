export default function Home() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">

      <section className="text-center mb-14">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to <span className="text-indigo-600">BookShelf</span>
        </h1>

        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Explore books, track your favorites, and rate what you read.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div 
            key={i} 
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition"
          >
            <div className="h-40 bg-gray-200 rounded-lg mb-4"></div>
            <h3 className="text-lg font-semibold">Book Title {i+1}</h3>
            <p className="text-gray-500 text-sm">Short book description...</p>
          </div>
        ))}
      </section>

    </div>
  );
}
