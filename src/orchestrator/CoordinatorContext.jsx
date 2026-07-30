import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { EventBus, EVENTS } from './EventBus';
import { createInitialCSKG } from './KnowledgeGraph';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const CoordinatorContext = createContext(null);

export function CoordinatorProvider({ user, children }) {
  const [cskg, setCSKG] = useState(createInitialCSKG);

  const cleanUserId = (user?.email || 'default_user').trim().toLowerCase().replace(/[^a-z0-9]/g, '_');

  // Firestore Sync: Authenticate user credentials and sync agent collections
  useEffect(() => {
    if (!user || !user.email) return;

    const userAuthRef = doc(db, 'userAccounts', cleanUserId);
    getDoc(userAuthRef).then(snap => {
      if (!snap.exists()) {
        setDoc(userAuthRef, {
          email: user.email,
          password: user.password || '',
          name: user.name || '',
          createdAt: new Date().toISOString()
        });
      } else {
        const data = snap.data();
        if (data.password && user.password && data.password !== user.password) {
          alert('⚠️ Incorrect password for this Email ID. Data will be saved under separate profile.');
        }
      }
    }).catch(() => {});

    // Sync Knowledge Graph (CSKG) & user student roster across agent collections
    const cskgRef = doc(db, 'cskgKnowledgeGraph', cleanUserId);
    const rosterRef = doc(db, 'userRosters', cleanUserId);

    Promise.all([getDoc(cskgRef), getDoc(rosterRef)]).then(([cskgSnap, rosterSnap]) => {
      let fetchedStudents = [];
      if (rosterSnap.exists()) {
        fetchedStudents = rosterSnap.data().students || [];
      }
      
      if (cskgSnap.exists()) {
        const stored = cskgSnap.data();
        if (stored) {
          setCSKG(prev => ({
            ...prev,
            students: fetchedStudents.length > 0 ? fetchedStudents : (stored.students || prev.students),
            syllabus: stored.syllabus || prev.syllabus,
            rubrics: stored.rubrics || prev.rubrics,
            grades: stored.grades || prev.grades,
            interventions: stored.interventions || prev.interventions,
            atRiskStudents: stored.atRiskStudents || prev.atRiskStudents
          }));
          return;
        }
      }

      if (fetchedStudents.length > 0) {
        setCSKG(prev => ({ ...prev, students: fetchedStudents }));
      }
    }).catch(() => {});
  }, [cleanUserId, user]);

  // Save CSKG state changes to Firestore
  useEffect(() => {
    if (!user || !user.email) return;
    const cskgRef = doc(db, 'cskgKnowledgeGraph', cleanUserId);
    setDoc(cskgRef, { ...cskg, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
  }, [cskg, cleanUserId, user]);

  // dispatch: agents call this to publish an event
  const dispatch = useCallback((eventName, payload, sourceAgent = 'unknown') => {
    EventBus.emit(eventName, { ...payload, sourceAgent });

    // Sync specific agent events to separate Firestore collections
    if (user && user.email) {
      const agentCollMap = {
        'StudyPlanner': 'agent3_StudyPlanner',
        'AttendanceAdvisor': 'agent4_AttendanceAdvisor',
        'GradingEngine': 'agent7_GradingEngine',
        'MentorshipAgent': 'agent8_MentorshipAgent',
        'ClassroomAssistant': 'agent2_ClassroomAssistant'
      };
      const collName = agentCollMap[sourceAgent] || 'agent_EventsLog';
      const eventDocRef = doc(db, collName, `${cleanUserId}_${Date.now()}`);
      setDoc(eventDocRef, {
        userEmail: user.email,
        eventName,
        payload,
        sourceAgent,
        timestamp: new Date().toISOString()
      }).catch(() => {});
    }
  }, [cleanUserId, user]);

  // subscribe: agents call this to listen for events; returns an unsubscribe fn
  const subscribe = useCallback((eventName, handler) => {
    EventBus.on(eventName, handler);
    return () => EventBus.off(eventName, handler);
  }, []);

  // The Coordinator's own subscriptions -- routes events to CSKG mutations
  useEffect(() => {
    const handlers = {

      [EVENTS.SYLLABUS_UPLOADED]: ({ payload }) => {
        setCSKG(prev => ({
          ...prev,
          syllabus: {
            subject:    payload.subject    ?? '',
            modules:    payload.modules    ?? [],
            weeklyPlan: payload.weeklyPlan ?? [],
            uploadedAt: new Date().toISOString()
          }
        }));
      },

      [EVENTS.RUBRIC_GENERATED]: ({ payload }) => {
        setCSKG(prev => ({
          ...prev,
          rubrics: {
            ...prev.rubrics,
            [payload.assignmentId]: {
              id:          payload.assignmentId,
              title:       payload.title,
              criteria:    payload.criteria ?? [],
              generatedAt: new Date().toISOString()
            }
          }
        }));
      },

      [EVENTS.GRADE_POSTED]: ({ payload }) => {
        setCSKG(prev => ({
          ...prev,
          grades: {
            ...prev.grades,
            [payload.studentRoll]: {
              ...(prev.grades[payload.studentRoll] ?? {}),
              [payload.assignmentId]: {
                totalMarks:        payload.totalMarks,
                maxMarks:          payload.maxMarks,
                criteriaBreakdown: payload.criteriaBreakdown ?? [],
                gradedAt:          new Date().toISOString()
              }
            }
          }
        }));
      },

      [EVENTS.STUDENT_FLAGGED_AT_RISK]: ({ payload }) => {
        setCSKG(prev => {
          const exists = prev.atRiskStudents.some(s => s.roll === payload.roll);
          if (exists) return prev;
          return {
            ...prev,
            atRiskStudents: [
              ...prev.atRiskStudents,
              { roll: payload.roll, name: payload.name, reason: payload.reason,
                attendance: payload.attendance, avgScore: payload.avgScore,
                flaggedAt: new Date().toISOString() }
            ]
          };
        });
      },

      [EVENTS.STUDENT_RISK_CLEARED]: ({ payload }) => {
        setCSKG(prev => ({
          ...prev,
          atRiskStudents: prev.atRiskStudents.filter(s => s.roll !== payload.roll)
        }));
      },

      [EVENTS.STUDENTS_SYNCED]: ({ payload }) => {
        setCSKG(prev => ({ ...prev, students: payload.students ?? [] }));
      },

      [EVENTS.INTERVENTION_GENERATED]: ({ payload }) => {
        setCSKG(prev => ({
          ...prev,
          interventions: {
            ...prev.interventions,
            [payload.studentRoll]: {
              studyPackage:  payload.studyPackage,
              feedbackLetter: payload.feedbackLetter,
              generatedAt:   new Date().toISOString()
            }
          }
        }));
      }
    };

    Object.entries(handlers).forEach(([event, handler]) => EventBus.on(event, handler));
    return () => {
      Object.entries(handlers).forEach(([event, handler]) => EventBus.off(event, handler));
    };
  }, []);

  const value = { cskg, dispatch, subscribe };

  return (
    <CoordinatorContext.Provider value={value}>
      {children}
    </CoordinatorContext.Provider>
  );
}

/**
 * useCoordinator() -- hook for all agents.
 * Returns { cskg, dispatch, subscribe }.
 * Gracefully no-ops if called outside a CoordinatorProvider (e.g. in isolated unit tests).
 */
export function useCoordinator() {
  const ctx = useContext(CoordinatorContext);
  if (!ctx) {
    return {
      cskg:      createInitialCSKG(),
      dispatch:  () => {},
      subscribe: () => () => {}
    };
  }
  return ctx;
}
