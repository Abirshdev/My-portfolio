import React, { createContext, useContext, useEffect, useState } from 'react';
import { getApiUrl } from '../utils/api';

const defaults = {
  name: 'Abirham Demilew',
  title: 'Full Stack Developer',
  focus: 'I build full-stack web apps with React and Node.js, from real-time hospital queues to campus access systems.',
  bio: 'I specialize in the MERN stack and love solving real-world problems through technology.',
  email: 'abirhamdemilew@gmail.com',
  location: 'Bahir Dar, Ethiopia',
  telegram: '@Abi2013',
  telegram_url: 'https://t.me/Abi2013',
  github_url: 'https://github.com/Abirshdev',
  linkedin_url: 'https://www.linkedin.com/in/abirham-demilew-68b690388',
};

const Profile = createContext(defaults);

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(defaults);
  useEffect(() => {
    const controller = new AbortController();
    fetch(getApiUrl('/api/settings'), { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!data?.general || controller.signal.aborted) return;
        const next = { ...defaults };
        for (const key of Object.keys(defaults)) {
          const value = data.general[key];
          if (typeof value !== 'string' || !value.trim()) continue;
          if (key.endsWith('_url') && !/^https:\/\/[^\s]+$/i.test(value)) continue;
          if (key === 'email' && !/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(value)) continue;
          next[key] = value.trim();
        }
        setProfile(next);
      })
      .catch(() => { /* The bundled public profile also works offline. */ });
    return () => controller.abort();
  }, []);

  return <Profile.Provider value={profile}>{children}</Profile.Provider>;
}

export const useProfile = () => useContext(Profile);
