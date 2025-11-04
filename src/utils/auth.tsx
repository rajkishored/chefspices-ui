export const AuthUtils = {
  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    if (typeof window === "undefined") return false;
    return !!(
      localStorage.getItem("authToken") || sessionStorage.getItem("authToken")
    );
  },

  // Get auth token
  getAuthToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return (
      localStorage.getItem("authToken") || sessionStorage.getItem("authToken")
    );
  },

  // Get user data
  getUserData: () => {
    if (typeof window === "undefined") return null;
    try {
      const userData =
        localStorage.getItem("userData") || sessionStorage.getItem("userData");
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return null;
    }
  },

  // Logout user
  logout: () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");
    sessionStorage.removeItem("authToken");
    sessionStorage.removeUser("userData");
    window.location.href = "/login";
  },

  // Check if token is expired (if you have expiry in token)
  isTokenExpired: (): boolean => {
    const token = AuthUtils.getAuthToken();
    if (!token) return true;

    try {
      // If you're using JWT tokens, you can decode and check expiry
      // const payload = JSON.parse(atob(token.split('.')[1]));
      // return payload.exp < Date.now() / 1000;

      // For now, just return false (token is valid)
      return false;
    } catch (error) {
      return true;
    }
  },
};
