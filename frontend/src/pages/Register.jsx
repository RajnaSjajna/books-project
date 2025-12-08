import { useState } from "react";

export default function Register() {
  const [f, setF] = useState({ username: "", email: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    await fetch("http://127.0.0.1:8000/api/auth/register/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
    });
    alert("User registered!");
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white shadow-md p-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-center">Create an Account</h2>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <input
          className="border rounded px-3 py-2"
          placeholder="Username"
          value={f.username}
          onChange={(e) => setF({ ...f, username: e.target.value })}
        />

        <input
          className="border rounded px-3 py-2"
          placeholder="Email"
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
        />

        <input
          type="password"
          className="border rounded px-3 py-2"
          placeholder="Password"
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
        />

        <button className="bg-green-600 text-white py-2 rounded hover:bg-green-700">
          Register
        </button>
      </form>
    </div>
  );
}
