import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { School } from '../types';
import { SchoolService } from '../services/schoolService';
import { useAuth } from './AuthContext';

interface SchoolContextType {
  schools: School[];
  activeSchool: School | null;
  loading: boolean;
  setActiveSchool: (school: School) => void;
  refreshSchools: () => Promise<void>;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export const SchoolProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [schools, setSchools] = useState<School[]>([]);
  const [activeSchool, setActiveSchoolState] = useState<School | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSchools = async () => {
    try {
      const list = await SchoolService.getSchools(currentUser);
      setSchools(list);

      if (currentUser?.schoolId) {
        const match = list.find((s) => s.id === currentUser.schoolId);
        setActiveSchoolState(match || list[0] || null);
      } else if (list.length > 0) {
        setActiveSchoolState(list[0]);
      }
    } catch (err) {
      console.error('Failed to load schools:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSchools();
  }, [currentUser]);

  const setActiveSchool = (school: School) => {
    setActiveSchoolState(school);
  };

  return (
    <SchoolContext.Provider value={{ schools, activeSchool, loading, setActiveSchool, refreshSchools }}>
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used within SchoolProvider');
  return ctx;
};
