import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState({ username: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    const ok = await login(data.username, data.password);
    if (ok) navigate("/profile");
  };

  return (
    <div className="flex justify-center mt-20 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">
          Welcome Back
        </h2>

        <form onSubmit={submit} className="flex flex-col gap-5">
          
          <input
            className="border border-gray-300 rounded-lg px-4 py-2.5 
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 
                       transition outline-none"
            placeholder="Username"
            value={data.username}
            onChange={(e) => setData({ ...data, username: e.target.value })}
          />

          <input
            type="password"
            className="border border-gray-300 rounded-lg px-4 py-2.5 
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 
                       transition outline-none"
            placeholder="Password"
            value={data.password}
            onChange={(e) => setData({ ...data, password: e.target.value })}
          />

          <button
            className="bg-indigo-600 text-white py-3 rounded-lg font-medium 
                       hover:bg-indigo-500 transition shadow"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
