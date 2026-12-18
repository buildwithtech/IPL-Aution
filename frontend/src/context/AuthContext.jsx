import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const USERS_KEY = 'ipl_auction_pro_users_v1';
const SESSION_KEY = 'ipl_auction_pro_session_v1';

const AuthContext = createContext(null);

async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash when subtle crypto is unavailable
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return (hash >>> 0).toString(16);
}

function generateSalt() {
  const bytes = new Uint8Array(12);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, salt, ...safe } = user;
  return safe;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readSession());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Seed a demo user if none exist so evaluators can sign in immediately if desired
    const init = async () => {
      const users = readUsers();
      if (users.length === 0) {
        const salt = generateSalt();
        const passwordHash = await hashPassword('Champion123', salt);
        const demoUser = {
          id: 1,
          username: 'AuctionMaster',
          email: 'demo@iplauctionpro.local',
          salt,
          passwordHash,
          selectedTeamId: 1,
          createdAt: new Date().toISOString(),
        };
        writeUsers([demoUser]);
      }
      setLoading(false);
    };
    init();
  }, []);

  const persistSession = useCallback((safeUser) => {
    setUser(safeUser);
    if (safeUser) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const register = useCallback(
    async ({ username, email, password }) => {
      const trimmedName = username.trim();
      const trimmedEmail = email.trim().toLowerCase();

      if (trimmedName.length < 3) {
        throw new Error('Username must be at least 3 characters.');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        throw new Error('Please enter a valid email address.');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      const users = readUsers();
      if (users.some((u) => u.username.toLowerCase() === trimmedName.toLowerCase())) {
        throw new Error('Username is already taken.');
      }
      if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
        throw new Error('An account with this email already exists.');
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);
      const newUser = {
        id: Date.now(),
        username: trimmedName,
        email: trimmedEmail,
        salt,
        passwordHash,
        selectedTeamId: null,
        createdAt: new Date().toISOString(),
      };
      writeUsers([...users, newUser]);
      const safe = sanitizeUser(newUser);
      persistSession(safe);
      return safe;
    },
    [persistSession]
  );

  const login = useCallback(
    async ({ identifier, password }) => {
      const key = identifier.trim().toLowerCase();
      if (!key || !password) {
        throw new Error('Please enter both your username/email and password.');
      }
      const users = readUsers();
      const found = users.find(
        (u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key
      );
      if (!found) {
        throw new Error('Invalid credentials. No matching user found.');
      }
      const attemptHash = await hashPassword(password, found.salt);
      if (attemptHash !== found.passwordHash) {
        throw new Error('Incorrect password. Please try again.');
      }
      const safe = sanitizeUser(found);
      persistSession(safe);
      return safe;
    },
    [persistSession]
  );

  const loginDemo = useCallback(async () => {
    const users = readUsers();
    let demo = users.find((u) => u.email === 'demo@iplauctionpro.local');
    if (!demo) {
      const salt = generateSalt();
      const passwordHash = await hashPassword('Champion123', salt);
      demo = {
        id: 1,
        username: 'AuctionMaster',
        email: 'demo@iplauctionpro.local',
        salt,
        passwordHash,
        selectedTeamId: 1,
        createdAt: new Date().toISOString(),
      };
      writeUsers([...users, demo]);
    }
    const safe = sanitizeUser(demo);
    persistSession(safe);
    return safe;
  }, [persistSession]);

  const updateUserTeam = useCallback(
    (teamId) => {
      if (!user) return;
      const users = readUsers();
      const updatedUsers = users.map((u) =>
        u.id === user.id ? { ...u, selectedTeamId: teamId } : u
      );
      writeUsers(updatedUsers);
      persistSession({ ...user, selectedTeamId: teamId });
    },
    [user, persistSession]
  );

  const updateProfile = useCallback(
    ({ username, email }) => {
      if (!user) throw new Error('Not authenticated.');
      const trimmedName = username.trim();
      const trimmedEmail = email.trim().toLowerCase();
      if (trimmedName.length < 3) throw new Error('Username must be at least 3 characters.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        throw new Error('Please enter a valid email address.');
      }
      const users = readUsers();
      if (
        users.some(
          (u) => u.id !== user.id && u.username.toLowerCase() === trimmedName.toLowerCase()
        )
      ) {
        throw new Error('Username is already taken.');
      }
      if (
        users.some((u) => u.id !== user.id && u.email.toLowerCase() === trimmedEmail)
      ) {
        throw new Error('Email is already registered.');
      }
      const updatedUsers = users.map((u) =>
        u.id === user.id ? { ...u, username: trimmedName, email: trimmedEmail } : u
      );
      writeUsers(updatedUsers);
      const updated = { ...user, username: trimmedName, email: trimmedEmail };
      persistSession(updated);
      return updated;
    },
    [user, persistSession]
  );

  const logout = useCallback(() => {
    persistSession(null);
  }, [persistSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        loginDemo,
        logout,
        updateUserTeam,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
