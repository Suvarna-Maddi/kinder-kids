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
  const [role, setRole] = useState<"preschool" | "school" | "college" | "organization">("preschool");
  const [seatCount, setSeatCount] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.emailVerified) {
        setIsAuthenticated(true);
        setUserId(user.uid);
        setEmail(user.email || null);

        let hasAdminClaim = false;
        let idToken: string | null = null;
        try {
          const tokenResult = await user.getIdTokenResult();
          hasAdminClaim = tokenResult.claims?.admin === true;
          idToken = tokenResult.token;
        } catch (tokenErr) {
          console.error("Failed to read ID token claims:", tokenErr);
        }
        setIsAdmin(hasAdminClaim);

        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUsername(data.name);
            setGender(data.gender || null);
            setRole((data.role as "preschool" | "school" | "college" | "organization") || "preschool");
            setSeatCount(Number(data.seatCount) || 1);
          } else {
            setUsername(user.displayName || "Champion");
            setGender(null);
          }

          // Make a background call to check subscription status (auto-revokes if expired)
          if (!hasAdminClaim && idToken) {
            fetch("/api/check-subscription", {
              method: "GET",
              headers: {
                Authorization: `Bearer ${idToken}`,
              },
            }).catch((err) => {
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
        setRole("preschool");
        setSeatCount(1);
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

  return { isAuthenticated, userId, email, isAdmin, username, gender, role, seatCount, isLoading, login, logout };
}
