import React, { createContext, useContext, useState, useCallback } from 'react';
import { getResumes, createResume, updateResume, deleteResume } from '../api';
import toast from 'react-hot-toast';

const ResumeContext = createContext(null);

const EMPTY_RESUME = {
  name: 'My Resume',
  template: 'custom',
  full_name: '',
  email: '',
  phone: '',
  location: '',
  linkedin_url: '',
  github_url: '',
  portfolio_url: '',
  summary: '',
  education: [],
  experience: [],
  projects: [],
  certifications: [],
  technical_skills: [],
  soft_skills: [],
  languages: [],
  awards: [],
};

export function ResumeProvider({ children }) {
  const [resumes, setResumes] = useState([]);
  const [activeResume, setActiveResume] = useState(EMPTY_RESUME);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchResumes = useCallback(async () => {
    setLoadingResumes(true);
    try {
      const res = await getResumes();
      setResumes(res.data.results || res.data);
      if (res.data.results?.length || res.data?.length) {
        const list = res.data.results || res.data;
        const primary = list.find((r) => r.is_primary) || list[0];
        if (primary) setActiveResume(primary);
      }
    } catch (e) {
      console.error('Failed to fetch resumes:', e);
    } finally {
      setLoadingResumes(false);
    }
  }, []);

  const saveResume = useCallback(async (data) => {
    setSaving(true);
    try {
      let res;
      if (data.id) {
        res = await updateResume(data.id, data);
      } else {
        res = await createResume(data);
      }
      const saved = res.data;
      setActiveResume(saved);
      setResumes((prev) => {
        const idx = prev.findIndex((r) => r.id === saved.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = saved;
          return next;
        }
        return [saved, ...prev];
      });
      toast.success('Resume saved!');
      return saved;
    } catch (e) {
      toast.error('Save failed: ' + e.message);
      throw e;
    } finally {
      setSaving(false);
    }
  }, []);

  const removeResume = useCallback(async (id) => {
    try {
      await deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
      toast.success('Resume deleted');
    } catch (e) {
      toast.error('Delete failed: ' + e.message);
    }
  }, []);

  const updateActive = useCallback((patch) => {
    setActiveResume((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <ResumeContext.Provider
      value={{
        resumes,
        activeResume,
        setActiveResume,
        updateActive,
        loadingResumes,
        saving,
        fetchResumes,
        saveResume,
        removeResume,
        EMPTY_RESUME,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
}

export const useResume = () => {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error('useResume must be used inside ResumeProvider');
  return ctx;
};
