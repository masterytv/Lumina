import { UserProfile } from '../types';

const STORAGE_KEY = 'lumina_user_v1';

export const getCurrentUser = (): UserProfile | null => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const createUser = (name: string, archetype: string, bio: string): UserProfile => {
  const newUser: UserProfile = {
    id: crypto.randomUUID(),
    name,
    archetype,
    bio,
    joinedDate: new Date().toISOString(),
    connections: []
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
  return newUser;
};

export const addConnection = (spiritId: string): UserProfile | null => {
  const user = getCurrentUser();
  if (!user) return null;
  
  if (!user.connections.includes(spiritId)) {
    user.connections.push(spiritId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }
  return user;
};

export const removeConnection = (spiritId: string): UserProfile | null => {
  const user = getCurrentUser();
  if (!user) return null;
  
  user.connections = user.connections.filter(id => id !== spiritId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
};