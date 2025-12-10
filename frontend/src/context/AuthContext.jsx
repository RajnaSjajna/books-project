import { createContext, useState, useEffect, useCallback } from "react";

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [access, setAccess] = useState(localStorage.getItem("access") || null);
  const [refresh, setRefresh] = useState(localStorage.getItem("refresh") || null);
  
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) return null;
    try {
      return JSON.parse(savedUser);
    } catch (error) {
      console.log("User is not JSON, it's a string:", savedUser);
      return { username: savedUser };
    }
  });

  // ⭐ DODAJTE OVO: Funkcija za osvježavanje user podataka
  const fetchUserProfile = useCallback(async (token) => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/profile/me/", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (res.ok) {
        const userData = await res.json();
        console.log("✅ User profile data fetched:", userData);
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
        return userData;
      } else {
        console.error("❌ Profile fetch failed:", res.status);
      }
    } catch (error) {
      console.error("❌ Error fetching user profile:", error);
    }
    return null;
  }, []);

  // ⭐ DODAJTE OVO: Eksportirajte funkciju za ručno osvježavanje
  const refreshUser = useCallback(async () => {
    if (access) {
      return await fetchUserProfile(access);
    }
    return null;
  }, [access, fetchUserProfile]);

  useEffect(() => {
    if (access) {
      localStorage.setItem("access", access);
      fetchUserProfile(access);
    } else {
      localStorage.removeItem("access");
    }
    
    if (refresh) {
      localStorage.setItem("refresh", refresh);
    } else {
      localStorage.removeItem("refresh");
    }
  }, [access, refresh, fetchUserProfile]);

  const login = async (username, password) => {
    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);
      
      const res = await fetch("http://127.0.0.1:8000/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString()
      });

      if (!res.ok) return false;

      const data = await res.json();
      setAccess(data.access);
      setRefresh(data.refresh);
      
      const userObj = { 
        username: username,
        greeting: `Hi, ${username}`
      };
      setUser(userObj);
      
      // Dohvati detalje profila
      await fetchUserProfile(data.access);
      
      return true;
    } catch (e) {
      return false;
    }
  };

  const logout = () => {
    setAccess(null);
    setRefresh(null);
    setUser(null);
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
  };

  const greeting = user?.greeting || (user?.username ? `Hi, ${user.username}` : 'Hi, User');

  return (
    <AuthContext.Provider value={{ 
      access, 
      refresh, 
      user, 
      login, 
      logout,
      greeting,
      refreshUser // ⭐ DODAJTE OVO
    }}>
      {children}
    </AuthContext.Provider>
  );
}