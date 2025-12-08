import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Profile() {
  const { access } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/profile/me/", {
      headers: { Authorization: `Bearer ${access}` },
    })
      .then((res) => res.json())
      .then(setProfile);
  }, [access]);

  if (!profile) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-md mx-auto mt-16 bg-white shadow-md p-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-4">My Profile</h2>

      <p><b>Name:</b> {profile.name}</p>
      <p className="mt-2"><b>Bio:</b> {profile.bio}</p>
    </div>
  );
}
