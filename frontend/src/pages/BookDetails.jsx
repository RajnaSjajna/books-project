import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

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

  const addComment = async () => {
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

  if (!book) return <p>Loading...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>{book.title}</h2>
      <p><b>Author:</b> {book.author}</p>
      <p><b>Description:</b> {book.description}</p>

      <h3>Comments</h3>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a comment..."
      />
      <button onClick={addComment}>Post</button>

      {comments.map((c) => (
        <div key={c.id} style={{ marginTop: 10 }}>
          <b>{c.user}</b>: {c.text}
        </div>
      ))}
    </div>
  );
}
