import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function EditProfile() {
  const { access, user, greeting, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    first_name: "",
    email: "",
    theme: "day",
    font_size: 16,
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (user) {
      console.log("Current user:", user);
      setFormData({
        first_name: user.first_name || user.user?.first_name || "",
        email: user.email || user.user?.email || "",
        theme: user.theme || "day",
        font_size: user.font_size || 16,
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "number" ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      console.log("Sending PATCH with data:", formData);
      
      // ⭐ VAŽNO: NE šaljite greeting polje!
      // Kreirajte payload BEZ greeting polja
      const payload = {
        first_name: formData.first_name,
        email: formData.email,
        theme: formData.theme,
        font_size: formData.font_size
      };
      
      // Ili ako Django očekuje drugačiju strukturu:
      // const payload = {
      //   theme: formData.theme,
      //   font_size: formData.font_size
      // };
      // Za first_name možda treba poseban endpoint
      
      console.log("Payload (without greeting):", payload);
      
      const response = await fetch("http://127.0.0.1:8000/api/profile/me/", {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${access}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("PATCH Response status:", response.status);
      
      if (response.ok) {
        const updatedData = await response.json();
        console.log("✅ Update successful:", updatedData);
        
        // Osveži user podatke
        if (refreshUser) {
          await refreshUser();
        }
        
        setMessage({ 
          type: "success", 
          text: "✅ Profile updated successfully!" 
        });
        
        // Sačekaj i vrati na profil
        setTimeout(() => {
          navigate("/profile");
        }, 1500);
      } else {
        const errorText = await response.text();
        console.error("❌ Update failed:", response.status, errorText);
        
        // Ako je 400, probajte bez first_name i email
        if (response.status === 400) {
          console.log("⚠️ Trying without first_name and email...");
          
          const simplePayload = {
            theme: formData.theme,
            font_size: formData.font_size
          };
          
          const retry = await fetch("http://127.0.0.1:8000/api/profile/me/", {
            method: "PATCH",
            headers: {
              "Authorization": `Bearer ${access}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(simplePayload),
          });
          
          if (retry.ok) {
            // Ako ovo radi, znači da first_name treba poseban endpoint
            setMessage({ 
              type: "info", 
              text: "✅ Preferences updated. First name may need separate update." 
            });
            
            if (refreshUser) {
              await refreshUser();
            }
            
            setTimeout(() => navigate("/profile"), 2000);
          } else {
            setMessage({ 
              type: "error", 
              text: `❌ Error: ${await retry.text()}` 
            });
          }
        } else {
          setMessage({ 
            type: "error", 
            text: `❌ Error ${response.status}: ${errorText.substring(0, 100)}...` 
          });
        }
      }
    } catch (error) {
      console.error("❌ Network error:", error);
      setMessage({ 
        type: "error", 
        text: "❌ Network error. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white shadow-lg p-8 rounded-xl">
      <h2 className="text-3xl font-bold mb-6 text-indigo-600">Edit Profile</h2>
      
      {/* Trenutni greeting */}
      <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
        <p className="text-lg font-semibold text-indigo-700">
          Current greeting: <span className="font-bold">{greeting}</span>
        </p>
        <p className="text-sm text-indigo-600 mt-1">
          To change greeting, update your first name below
        </p>
      </div>
      
      {message.text && (
        <div className={`p-4 mb-6 rounded-lg ${message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-yellow-50 text-yellow-700 border border-yellow-200"}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            First Name
          </label>
          <input
            type="text"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter your first name"
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">
            This may require separate update if current endpoint doesn't support it
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter your email"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Theme
          </label>
          <select
            name="theme"
            value={formData.theme}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            disabled={loading}
          >
            <option value="day">🌞 Day Mode</option>
            <option value="night">🌙 Night Mode</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Font Size: <span className="font-bold">{formData.font_size}px</span>
          </label>
          <input
            type="range"
            name="font_size"
            min="12"
            max="24"
            value={formData.font_size}
            onChange={handleChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            disabled={loading}
          />
          <div className="flex justify-between text-sm text-gray-500 mt-1">
            <span>Small (12px)</span>
            <span>Medium (18px)</span>
            <span>Large (24px)</span>
          </div>
        </div>

        <div className="flex gap-4 pt-6 border-t border-gray-200">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : "Save Changes"}
          </button>
          
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
      
      {/* Debug info */}
      <div className="mt-8 pt-6 border-t border-gray-200 text-xs text-gray-500">
        <p><strong>Note:</strong> Greeting is calculated automatically from first_name or username.</p>
        <p><strong>Debug:</strong> User data: {JSON.stringify(user).substring(0, 150)}...</p>
      </div>
    </div>
  );
}