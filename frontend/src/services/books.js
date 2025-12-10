const BASE_URL = 'http://localhost:8000/api'

export const getBooks = async (search = "", author = "") => {
  let query = [];
  if (search) query.push(`search=${encodeURIComponent(search)}`);
  if (author) query.push(`author=${encodeURIComponent(author)}`);
  const qs = query.length ? `?${query.join("&")}` : "";
  return await fetch(`${BASE_URL}/books/${qs}`)
    .then((res) => res.json());
};