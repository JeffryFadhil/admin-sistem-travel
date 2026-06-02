"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface UserContextType {
  userName: string | null;
  avatarUrl: string | null;
  setUserName: (name: string) => void;
  setAvatarUrl: (url: string) => void;
}

const UserContext = createContext<UserContextType>({
  userName: null,
  avatarUrl: null,
  setUserName: () => {},
  setAvatarUrl: () => {},
});

export function UserProvider({
  children,
  initialName,
  initialAvatar,
}: {
  children: ReactNode;
  initialName: string | null;
  initialAvatar: string | null;
}) {
  const [userName, setUserName] = useState<string | null>(initialName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatar);

  return (
    <UserContext.Provider value={{ userName, avatarUrl, setUserName, setAvatarUrl }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);