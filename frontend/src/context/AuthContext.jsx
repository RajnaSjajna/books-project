import { createContext, useState, useEffect, useCallback } from "react";

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [access, setAccess] = useState(localStorage.getItem("access") || null);
  const [refresh, setRefresh] = useState(localStorage.getItem("refresh") || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) return null;
    try {
      return JSON.parse(savedUser);
    } catch (error) {
      console.warn("User data parse error, using fallback");
      return { username: savedUser };
    }
  });

  // Check if user is authenticated
  const isAuthenticated = !!access;

  // Fetch user profile with token
  const fetchUserProfile = useCallback(async (token) => {
    if (!token) return null;
    
    try {
      const res = await fetch("http://127.0.0.1:8000/api/profile/me/", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
        setError(null);
        return userData;
      } else if (res.status === 401) {
        // Token expired - try to refresh
        console.log("Token expired, attempting refresh...");
        await refreshToken();
      } else {
        console.error("Profile fetch failed:", res.status);
        setError(`Failed to load profile: ${res.status}`);
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      setError("Network error fetching profile");
    }
    return null;
  }, []);

  // Refresh access token using refresh token
  const refreshToken = useCallback(async () => {
    if (!refresh) {
      logout();
      return null;
    }
    
    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/refresh/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh })
      });

      if (res.ok) {
        const data = await res.json();
        setAccess(data.access);
        localStorage.setItem("access", data.access);
        setError(null);
        return data.access;
      } else {
        console.error("Token refresh failed:", res.status);
        logout(); // Refresh token expired
        return null;
      }
    } catch (error) {
      console.error("Refresh token error:", error);
      setError("Network error during token refresh");
      return null;
    }
  }, [refresh]);

  // Expose manual refresh function
  const refreshUser = useCallback(async () => {
    if (access) {
      return await fetchUserProfile(access);
    }
    return null;
  }, [access, fetchUserProfile]);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      
      // Check if we have a token on app startup
      if (access) {
        // Validate token by fetching user profile
        await fetchUserProfile(access);
      }
      
      setLoading(false);
    };
    
    initializeAuth();
  }, []); // Run only once on mount

  // Auto-refresh token before expiration
  useEffect(() => {
    if (!refresh) return;
    
    const refreshInterval = setInterval(async () => {
      console.log("Auto-refreshing token...");
      await refreshToken();
    }, 14 * 60 * 1000); // Refresh every 14 minutes (JWT typically expires in 15)
    
    return () => clearInterval(refreshInterval);
  }, [refresh, refreshToken]);

  // Sync state with localStorage
  useEffect(() => {
    if (access) {
      localStorage.setItem("access", access);
    } else {
      localStorage.removeItem("access");
    }
    
    if (refresh) {
      localStorage.setItem("refresh", refresh);
    } else {
      localStorage.removeItem("refresh");
    }
  }, [access, refresh]);

  const login = async (username, password) => {
    setError(null);
    setLoading(true);
    
    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);
      
      const res = await fetch("http://127.0.0.1:8000/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString()
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        setError(errorData.detail || "Login failed");
        setLoading(false);
        return false;
      }

      const data = await res.json();
      setAccess(data.access);
      setRefresh(data.refresh);
      
      // Fetch user profile with new token
      await fetchUserProfile(data.access);
      
      setLoading(false);
      return true;
    } catch (error) {
      console.error("Login error:", error);
      setError("Network error during login");
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    setAccess(null);
    setRefresh(null);
    setUser(null);
    setError(null);
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
  };

  const greeting = user?.greeting || 
                   (user?.first_name ? `Hi, ${user.first_name}` : 
                   (user?.username ? `Hi, ${user.username}` : 'Hello!'));

  // Register function if needed
  const register = async (username, email, password, password2) => {
    setError(null);
    setLoading(true);
    
    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, password2 })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        setError(errorData || "Registration failed");
        setLoading(false);
        return false;
      }

      // Auto-login after registration
      const success = await login(username, password);
      setLoading(false);
      return success;
    } catch (error) {
      console.error("Registration error:", error);
      setError("Network error during registration");
      setLoading(false);
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ 
      access, 
      refresh, 
      user, 
      login, 
      logout,
      register,
      greeting,
      refreshUser,
      refreshToken,
      isAuthenticated,
      loading,
      error,
      setError
    }}>
      {children}
    </AuthContext.Provider>
  );
}