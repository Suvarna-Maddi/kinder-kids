import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [username, setUsername] = useState<string | null>(null);
  const [gender, setGender] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const isAdminEmail = user?.email?.toLowerCase() === "kinderkidsspace@gmail.com";
      if (user && (user.emailVerified || isAdminEmail)) {
        setIsAuthenticated(true);
        setUserId(user.uid);
        setEmail(user.email || null);
        setIsAdmin(isAdminEmail);

        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUsername(data.name);
            setGender(data.gender || null);
            if (data.role === "admin") setIsAdmin(true);
          } else {
            setUsername(user.displayName || "Champion");
            setGender(null);
          }

          // Make a background call to check subscription status (auto-revokes if expired)
          if (!isAdminEmail) {
            fetch(`/api/check-subscription?userId=${user.uid}`).catch((err) => {
              console.error("Failed to check subscription status", err);
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUsername(user.displayName || "Champion");
        }
      } else {
        if (user && !user.emailVerified) {
          // Keep signed in Firebase so verification resend works without re-entering password
        }
        setIsAuthenticated(false);
        setUserId(null);
        setEmail(null);
        setIsAdmin(false);
        setUsername(null);
        setGender(null);
      }
      setIsLoading(false);
    });


    return () => unsubscribe();
  }, []);

  const login = (id: string, name: string) => {
    // Kept for backward compatibility with existing UI calling login()
    // Firebase handles the actual session state automatically via onAuthStateChanged
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return { isAuthenticated, userId, email, isAdmin, username, gender, isLoading, login, logout };
}
