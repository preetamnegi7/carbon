"use client";

import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, signOutUser } from "@/lib/auth";

const DEFAULT_ADMIN_EMAIL = "preetamnegi.eu@gmail.com";
const ADMIN_EMAILS = (
  process.env.NEXT_PUBLIC_ADMIN_EMAILS || DEFAULT_ADMIN_EMAIL
)
  .split(",")
  .map((item) => item.trim().toLowerCase())
  .filter(Boolean);

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const isAdmin = useMemo(
    () => Boolean(user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase())),
    [user]
  );

  return {
    user,
    loading,
    isAdmin,
    signOut: signOutUser,
  };
};
