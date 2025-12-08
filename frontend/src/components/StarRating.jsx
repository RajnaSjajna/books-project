import { useState } from "react";

export default function StarRating({ bookId, access, onRated }) {
  const [hover, setHover] = useState(0);

  const submitRating = async (rating) => {
    const res = await fetch(`http://127.0.0.1:8000/api/books/${bookId}/rate/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${access}`,
      },
      body: JSON.stringify({ rating }),
    });

    if (res.ok) {
      const data = await res.json();
      onRated(data);
    }
  };

  return (
    <div className="flex gap-1 mt-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => submitRating(star)}
          className={`cursor-pointer text-3xl 
          ${hover >= star ? "text-yellow-400" : "text-gray-400"}`
          }
        >
          ★
        </span>
      ))}
    </div>
  );
}
