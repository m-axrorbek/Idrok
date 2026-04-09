import { createContext, useContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  getLocalizedMessage,
  initializeStorage,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from "@/utils/localStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    initializeStorage();
    setCurrentUser(getCurrentUser());
    setIsReady(true);
  }, []);

  const handleRegister = (payload) => {
    const user = registerUser(payload);
    setCurrentUser(user);
    return user;
  };

  const handleLogin = (payload) => {
    const user = loginUser(payload);
    setCurrentUser(user);
    return user;
  };

  const handleUpdateProfile = (payload) => {
    if (!currentUser) {
      throw new Error(getLocalizedMessage("errors.noActiveSession"));
    }

    const updatedUser = updateUserProfile(currentUser.id, payload);
    setCurrentUser(updatedUser);
    return updatedUser;
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isReady,
        login: handleLogin,
        register: handleRegister,
        updateProfile: handleUpdateProfile,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}
