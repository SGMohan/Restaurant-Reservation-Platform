import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import {
  api,
  dedupedGet,
  getFriendlyErrorMessage,
  readCache,
  writeCache,
} from "../utils/api";

const DININGS_CACHE_KEY = "dinearea_dinings_v1";
const DININGS_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Create App Context
const AppContext = createContext();

/**
 * Custom hook to access the App Context
 */
export const useApp = () => useContext(AppContext);

/**
 * AppProvider Component - Provides global state management for the application
 */
const AppProvider = ({ children }) => {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
  const CURRENCY = import.meta.env.VITE_CURRENCY;

  // Hydrate dinings immediately from cache for instant first paint
  const initialCache = useMemo(() => readCache(DININGS_CACHE_KEY, DININGS_CACHE_TTL), []);

  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );
  const [isLogin, setIsLogin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [searchRestaurants, setSearchRestaurants] = useState([]);
  const [dinings, setDinings] = useState(() =>
    Array.isArray(initialCache?.data) ? initialCache.data : []
  );
  const [loadingDinings, setLoadingDinings] = useState(
    () => !(Array.isArray(initialCache?.data) && initialCache.data.length > 0)
  );
  const [diningsError, setDiningsError] = useState(null);
  const [loadingUser, setLoadingUser] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  const diningsRequestRef = useRef(null);

  /**
   * Clears authentication data from state and localStorage
   */
  const clearAuth = useCallback(() => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
    setIsLogin(false);
    setIsOwner(false);
    setSearchRestaurants([]);
  }, []);

  /**
   * Fetches dining data from the backend with deduplication and caching
   */
  const fetchDinings = useCallback(
    async ({ force = false } = {}) => {
      if (diningsRequestRef.current && !force) {
        return diningsRequestRef.current;
      }

      const cached = !force ? readCache(DININGS_CACHE_KEY, DININGS_CACHE_TTL) : null;
      if (cached?.data && cached.isFresh && Array.isArray(cached.data)) {
        setDinings((prev) => (prev.length > 0 ? prev : cached.data));
        setLoadingDinings(false);
        setDiningsError(null);
        return cached.data;
      }

      if (!cached?.data?.length) {
        setLoadingDinings(true);
      }
      setDiningsError(null);

      const request = dedupedGet("/dinings")
        .then(({ data }) => {
          if (data.success && Array.isArray(data.dinings)) {
            setDinings(data.dinings);
            writeCache(DININGS_CACHE_KEY, data.dinings);
            setDiningsError(null);
            return data.dinings;
          }
          const msg = data.message || "Failed to load restaurants";
          setDiningsError(msg);
          return null;
        })
        .catch((error) => {
          const msg = getFriendlyErrorMessage(error, "Failed to load restaurants");
          setDiningsError(msg);
          // Preserve cached/previously loaded dinings silently when available
          if (!cached?.data?.length) {
            toast.error(msg);
          }
          return null;
        })
        .finally(() => {
          setLoadingDinings(false);
          diningsRequestRef.current = null;
        });

      diningsRequestRef.current = request;
      return request;
    },
    []
  );

  /**
   * Fetches user details using the provided token
   */
  const fetchUserDetails = useCallback(
    async (currentToken) => {
      try {
        const { data } = await dedupedGet("/auth/user/me", {
          headers: { Authorization: `Bearer ${currentToken}` },
        });

        if (data?.success && data?.data) {
          setUser((prevUser) => {
            const newUser = data.data;
            return JSON.stringify(prevUser) === JSON.stringify(newUser)
              ? prevUser
              : newUser;
          });
          setSearchRestaurants((prev) => {
            const newSearches = data.data.recentSearchRestaurants || [];
            return JSON.stringify(prev) === JSON.stringify(newSearches)
              ? prev
              : newSearches;
          });
          localStorage.setItem("user", JSON.stringify(data.data));
          setIsLogin(true);
          setIsOwner(data.data.role === "owner");
        } else {
          clearAuth();
        }
      } catch (error) {
        if (error.response?.status === 401) {
          clearAuth();
        }
      } finally {
        setLoadingUser(false);
      }
    },
    [clearAuth]
  );

  /**
   * Saves authentication data to state and localStorage
   */
  const saveAuth = useCallback(
    (userData, authToken) => {
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", authToken);
      setUser(userData);
      setToken(authToken);
      setIsLogin(true);
      setIsOwner(userData.role === "owner");
      setLoadingUser(false);
      fetchUserDetails(authToken);
    },
    [fetchUserDetails]
  );

  /**
   * Handles user logout
   */
  const logout = useCallback(async () => {
    try {
      if (token) {
        await api.post(
          "/auth/logout",
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      toast.success("Logout Successful");
    } catch (error) {
      console.error("Logout error:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      }
    } finally {
      clearAuth();
    }
  }, [token, clearAuth]);

  // Initialize authentication state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      const savedUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");

      if (savedToken) {
        setToken(savedToken);
        if (savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
            setIsLogin(true);
            setIsOwner(parsedUser.role === "owner");
            setSearchRestaurants(parsedUser.recentSearchRestaurants || []);
          } catch {
            clearAuth();
          }
        }
        await fetchUserDetails(savedToken);
      } else {
        setLoadingUser(false);
      }
    };

    initializeAuth();
  }, [fetchUserDetails, clearAuth]);

  // Fetch dinings once on mount (stale-while-revalidate when cached)
  useEffect(() => {
    if (initialCache?.isFresh) {
      return;
    }
    fetchDinings();
  }, [fetchDinings, initialCache]);

  // Memoized context value to prevent unnecessary re-renders
  const contextValue = useMemo(
    () => ({
      BACKEND_URL,
      CURRENCY,
      user,
      setUser,
      isLogin,
      setIsLogin,
      isOwner,
      setIsOwner,
      token,
      setToken,
      saveAuth,
      fetchUserDetails,
      logout,
      showRegister,
      setShowRegister,
      searchRestaurants,
      setSearchRestaurants,
      loadingUser,
      setLoadingUser,
      dinings,
      setDinings,
      loadingDinings,
      diningsError,
      fetchDinings,
    }),
    [
      BACKEND_URL,
      CURRENCY,
      user,
      isLogin,
      isOwner,
      token,
      saveAuth,
      fetchUserDetails,
      logout,
      showRegister,
      searchRestaurants,
      loadingUser,
      dinings,
      loadingDinings,
      diningsError,
      fetchDinings,
    ]
  );

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
};

AppProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default AppProvider;
