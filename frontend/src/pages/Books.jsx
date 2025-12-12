import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Books() {
  const [books, setBooks] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/books/")
      .then(res => res.json())
      .then(data => setBooks(data));
  }, []);

  return (
    
    <div className="max-w-5xl mx-auto mt-10 px-4 bg-[#F8E9D2] rounded-lg py-6">
      <h2 className="text-3xl font-bold mb-6">Books</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {books.map((b) => (
          <Link
            key={b.id}
            to={`/books/${b.id}`}
            className="block bg-amber-150 shadow-md p-5 rounded-lg hover:shadow-xl transition"
          >
            <h3 className="text-xl font-semibold">{b.title}</h3>
            <p className="text-gray-600">by {b.author}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
