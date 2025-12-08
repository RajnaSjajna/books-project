import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import StarRating from "../components/StarRating";

export default function BookDetails() {
  const { id } = useParams();
  const { access } = useContext(AuthContext);

  const [book, setBook] = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/books/${id}/`)
      .then((res) => res.json())
      .then((data) => setBook(data));

    fetch(`http://127.0.0.1:8000/api/books/${id}/comments/`)
      .then((res) => res.json())
      .then((data) => setComments(data));
  }, [id]);

  const postComment = async () => {
    if (!text.trim()) return;

    const res = await fetch(
      `http://127.0.0.1:8000/api/books/${id}/comments/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${access}`,
        },
        body: JSON.stringify({ text }),
      }
    );

    if (res.ok) {
      const newComment = await res.json();
      setComments([newComment, ...comments]);
      setText("");
    }
  };

  if (!book) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white shadow-md p-6 rounded-lg">
      <h2 className="text-3xl font-bold">{book.title}</h2>
      <p className="text-gray-600 mb-2">by {book.author}</p>

      <p className="my-4">{book.description}</p>

      <div className="my-6">
        <h3 className="text-xl font-semibold">Rating</h3>

        <StarRating
          bookId={id}
          access={access}
          onRated={(data) => {
            setBook({
              ...book,
              average_rating: data.average_rating,
              ratings_count: data.ratings_count,
            });
          }}
        />

        <p className="mt-2 text-gray-700">
          ⭐ Average rating: {book.average_rating} ({book.ratings_count} votes)
        </p>
      </div>

      <h3 className="text-xl font-semibold mt-8 mb-4">Comments</h3>

      <div className="flex gap-3 mb-4">
        <input
          className="flex-1 border rounded px-3 py-2"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          onClick={postComment}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Post
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {comments.map((c) => (
          <div key={c.id} className="bg-gray-100 p-3 rounded">
            <p className="font-semibold">{c.user}</p>
            <p>{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
