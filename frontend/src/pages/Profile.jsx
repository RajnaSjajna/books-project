import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Profile() {
  const { access, greeting,user } = useContext(AuthContext);
  console.log(greeting)

  console.log(user)
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!access) {
      setError("No access token. Please login.");
      setLoading(false);
      return;
    }
    
    fetch("http://127.0.0.1:8000/api/profile/me/", {
      headers: { 
        Authorization: `Bearer ${access}`,
        "Content-Type": "application/json"
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        console.log("Profile data:", data);
        setProfile(data);
        setError(null);
      })
      .catch(err => {
        console.error("Error fetching profile:", err);
        setError("Failed to load profile");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [access]);

  if (loading) {
    return (
        
      <div className="max-w-md mx-auto mt-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-16 bg-red-50 border border-red-200 p-6 rounded-xl">
        <p className="text-red-600 font-medium">Error: {error}</p>
        <Link to="/login" className="inline-block mt-4 text-indigo-600 hover:text-indigo-800">
          Go to Login
        </Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-md mx-auto mt-16 text-center">
        <p className="text-gray-600">No profile data found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-16 bg-white shadow-lg p-8 rounded-xl">
      <h2 className="text-3xl font-bold mb-6 text-indigo-600">My Profile</h2>
      
      {/* Greeting banner */}
      <div className="mb-8 p-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg">
        <p className="text-xl font-bold">{greeting}</p>
        <p className="text-indigo-100 text-sm mt-1">
          Welcome to your BookShelf profile
        </p>
      </div>

      {/* Profile details */}
      <div className="space-y-5">
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500">Username</p>
              <p className="font-medium text-gray-900">
                {profile.username || profile.user?.username || "N/A"}
              </p>
            </div>
            <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded">
              Unique ID
            </span>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-500">First Name</p>
          <p className="font-medium text-gray-900">
            {profile.first_name || profile.user?.first_name || "Not set"}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-500">Email Address</p>
          <p className="font-medium text-gray-900">
            {profile.email || profile.user?.email || "Not set"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Theme</p>
            <p className="font-medium text-gray-900 capitalize">
              {profile.theme || "day"}
              <span className="ml-2">
                {profile.theme === "night" ? "🌙" : "🌞"}
              </span>
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Font Size</p>
            <p className="font-medium text-gray-900">
              {profile.font_size || "16"}px
            </p>
          </div>
        </div>
      </div>
      
      {/* Edit Profile Button */}
      <div className="mt-10 pt-6 border-t border-gray-200">
        <Link 
          to="/profile/edit"
          className="inline-flex items-center justify-center w-full px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 transition shadow-md hover:shadow-lg"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
          </svg>
          Edit Profile
        </Link>
        
        <p className="text-center text-gray-500 text-sm mt-3">
          Update your personal information and preferences
        </p>
      </div>
    </div>
  );
}