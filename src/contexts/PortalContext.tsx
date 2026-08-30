import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  Student,
  ParentStudentLink,
  PortalNotification,
  SchoolNotice,
} from '../types';
import { useAuth } from './AuthContext';
import { useSchool } from './SchoolContext';
import { PortalService } from '../services/portalService';
import { MockDataStore } from '../services/mockDataStore';

interface PortalContextType {
  activeStudent: Student | null;
  linkedChildren: Array<{ student: Student; link: ParentStudentLink }>;
  selectedChildId: string | null;
  switchChild: (studentId: string) => void;
  isParent: boolean;
  isStudent: boolean;
  notifications: PortalNotification[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  notices: SchoolNotice[];
  loading: boolean;
  refreshPortalData: () => Promise<void>;
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

export const PortalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();

  const [loading, setLoading] = useState(true);
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [linkedChildren, setLinkedChildren] = useState<Array<{ student: Student; link: ParentStudentLink }>>([]);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<PortalNotification[]>([]);
  const [notices, setNotices] = useState<SchoolNotice[]>([]);

  const isParent = currentUser?.role === 'PARENT';
  const isStudent = currentUser?.role === 'STUDENT';
  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      if (isParent) {
        // Fetch verified linked children
        const childrenList = await PortalService.getLinkedChildren(schoolId, currentUser);
        setLinkedChildren(childrenList);

        const savedChildId = localStorage.getItem('edutenant_portal_active_child_id');
        const found = childrenList.find((c) => c.student.id === savedChildId);

        if (found) {
          setActiveStudent(found.student);
          setSelectedChildId(found.student.id);
        } else if (childrenList.length > 0) {
          setActiveStudent(childrenList[0].student);
          setSelectedChildId(childrenList[0].student.id);
          localStorage.setItem('edutenant_portal_active_child_id', childrenList[0].student.id);
        }
      } else {
        // Role is STUDENT or fallback
        const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
        const myStudent =
          students.find((s) => s.userId === currentUser.uid) ||
          students.find((s) => s.id === 'stu_greenwood_001') ||
          students[0];

        setActiveStudent(myStudent || null);
        setSelectedChildId(myStudent?.id || null);
        setLinkedChildren([]);
      }

      // Load portal notifications & notices
      const [notifs, allNotices] = await Promise.all([
        PortalService.getNotifications(schoolId, currentUser),
        PortalService.getNotices(schoolId, currentUser),
      ]);

      setNotifications(notifs);
      setNotices(allNotices);
    } catch (err) {
      console.error('Error initializing portal context:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser, isParent, schoolId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const switchChild = (studentId: string) => {
    const target = linkedChildren.find((c) => c.student.id === studentId);
    if (target) {
      setActiveStudent(target.student);
      setSelectedChildId(target.student.id);
      localStorage.setItem('edutenant_portal_active_child_id', target.student.id);
    }
  };

  const markNotificationRead = async (id: string) => {
    if (!currentUser) return;
    await PortalService.markNotificationRead(id, currentUser);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = async () => {
    if (!currentUser) return;
    await PortalService.markAllNotificationsRead(schoolId, currentUser);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  return (
    <PortalContext.Provider
      value={{
        activeStudent,
        linkedChildren,
        selectedChildId,
        switchChild,
        isParent,
        isStudent,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        markAllNotificationsRead,
        notices,
        loading,
        refreshPortalData: loadData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export const usePortal = () => {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
};
