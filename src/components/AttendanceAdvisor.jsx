import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  UserX, 
  Percent, 
  TrendingUp, 
  AlertTriangle,
  Search,
  Filter,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  RefreshCw,
  X,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Calendar,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  Award
} from 'lucide-react';
import { useCoordinator } from '../orchestrator/CoordinatorContext';
import { EVENTS } from '../orchestrator/EventBus';

import { db } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

export default function AttendanceAdvisor({ teacherName, userEmail, onBackToDashboard, onLogout }) {
  const { cskg, dispatch, subscribe } = useCoordinator();
  const [activeTab, setActiveTab] = useState('attendance-dashboard'); 
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [attendanceToast, setAttendanceToast] = useState(''); // inline success toast
  const [editError, setEditError] = useState(''); // inline edit validation error

  const isKabilUser = (userEmail || '').trim().toLowerCase() === 'kabilmunishwar160607@gmail.com';

  const defaultKabilStudents = [
    { id: 1, roll: '24CC001', name: 'ADITHYAN R', attendance: 88.89, presentDays: 24.0, absentDays: 3.0, todayStatus: 'Present', scores: { computer: 56, fullStack: 57, operatingSystems: 58, probabilityAndStatistics: 63, signalsAndSystems: 48 } },
    { id: 2, roll: '24CC002', name: 'AISHWARYA A', attendance: 85.19, presentDays: 23.0, absentDays: 4.0, todayStatus: 'Present', scores: { computer: 66, fullStack: 59, operatingSystems: 60, probabilityAndStatistics: 71, signalsAndSystems: 76 } },
    { id: 3, roll: '24CC003', name: 'AISHWARYA S', attendance: 92.59, presentDays: 25.0, absentDays: 2.0, todayStatus: 'Present', scores: { computer: 77, fullStack: 67, operatingSystems: 61, probabilityAndStatistics: 65, signalsAndSystems: 65 } },
    { id: 4, roll: '24CC004', name: 'AKASH VIVIAN S', attendance: 88.89, presentDays: 24.0, absentDays: 3.0, todayStatus: 'Present', scores: { computer: 57, fullStack: 45, operatingSystems: 52, probabilityAndStatistics: 50, signalsAndSystems: 64 } },
    { id: 5, roll: '24CC005', name: 'ANGELIN SHARMELL E', attendance: 90.74, presentDays: 24.5, absentDays: 2.5, todayStatus: 'Present', scores: { computer: 72, fullStack: 52, operatingSystems: 64, probabilityAndStatistics: 56, signalsAndSystems: 57 } },
    { id: 6, roll: '24CC006', name: 'ASHWATHKRISHNAA P V', attendance: 77.78, presentDays: 21.0, absentDays: 6.0, todayStatus: 'Absent', scores: { computer: 59, fullStack: 54, operatingSystems: 56, probabilityAndStatistics: 44, signalsAndSystems: 55 } },
    { id: 7, roll: '24CC007', name: 'BHARATH KUMAR K', attendance: 92.59, presentDays: 25.0, absentDays: 2.0, todayStatus: 'Present', scores: { computer: 55, fullStack: 50, operatingSystems: 60, probabilityAndStatistics: 45, signalsAndSystems: 66 } },
    { id: 8, roll: '24CC008', name: 'BOOPANA M', attendance: 90.74, presentDays: 24.5, absentDays: 2.5, todayStatus: 'Present', scores: { computer: 70, fullStack: 65, operatingSystems: 67, probabilityAndStatistics: 60, signalsAndSystems: 71 } },
    { id: 9, roll: '24CC009', name: 'DARSHAN A R', attendance: 92.59, presentDays: 25.0, absentDays: 2.0, todayStatus: 'Present', scores: { computer: 66, fullStack: 60, operatingSystems: 61, probabilityAndStatistics: 62, signalsAndSystems: 58 } },
    { id: 10, roll: '24CC010', name: 'DEEPIGA R S', attendance: 92.59, presentDays: 25.0, absentDays: 2.0, todayStatus: 'Present', scores: { computer: 69, fullStack: 59, operatingSystems: 63, probabilityAndStatistics: 80, signalsAndSystems: 72 } },
    { id: 11, roll: '24CC011', name: 'DEEPTHIKA B', attendance: 85.19, presentDays: 23.0, absentDays: 4.0, todayStatus: 'Present', scores: { computer: 41, fullStack: 50, operatingSystems: 45, probabilityAndStatistics: 43, signalsAndSystems: 56 } },
    { id: 12, roll: '24CC012', name: 'DHARSHINI K', attendance: 96.30, presentDays: 26.0, absentDays: 1.0, todayStatus: 'Present', scores: { computer: 71, fullStack: 57, operatingSystems: 47, probabilityAndStatistics: 49, signalsAndSystems: 71 } },
    { id: 13, roll: '24CC013', name: 'DHEEPAN CHAKRAVARTHI S', attendance: 96.30, presentDays: 26.0, absentDays: 1.0, todayStatus: 'Present', scores: { computer: 43, fullStack: 50, operatingSystems: 45, probabilityAndStatistics: 37, signalsAndSystems: 63 } },
    { id: 14, roll: '24CC014', name: 'DHEVAVARSHANA D K', attendance: 81.48, presentDays: 22.0, absentDays: 5.0, todayStatus: 'Present', scores: { computer: 40, fullStack: 50, operatingSystems: 64, probabilityAndStatistics: 40, signalsAndSystems: 34 } },
    { id: 15, roll: '24CC301', name: 'DHINESH KUMAR S', attendance: 100.00, presentDays: 27.0, absentDays: 0.0, todayStatus: 'Present', scores: { computer: 36, fullStack: 44, operatingSystems: 42, probabilityAndStatistics: 51, signalsAndSystems: 36 } },
    { id: 16, roll: '24CC015', name: 'DINESH S', attendance: 96.30, presentDays: 26.0, absentDays: 1.0, todayStatus: 'Present', scores: { computer: 54, fullStack: 57, operatingSystems: 60, probabilityAndStatistics: 52, signalsAndSystems: 59 } },
    { id: 17, roll: '24CC016', name: 'FESTO ERICK MAPUNDA', attendance: 96.30, presentDays: 26.0, absentDays: 1.0, todayStatus: 'Present', scores: { computer: 70, fullStack: 60, operatingSystems: 61, probabilityAndStatistics: 69, signalsAndSystems: 75 } },
    { id: 18, roll: '24CC019', name: 'HARINARAYAN S', attendance: 94.44, presentDays: 25.5, absentDays: 1.5, todayStatus: 'Present', scores: { computer: 69, fullStack: 56, operatingSystems: 62, probabilityAndStatistics: 58, signalsAndSystems: 63 } },
    { id: 19, roll: '24CC021', name: 'HARSHITHA V', attendance: 88.89, presentDays: 24.0, absentDays: 3.0, todayStatus: 'Present', scores: { computer: 50, fullStack: 63, operatingSystems: 63, probabilityAndStatistics: 41, signalsAndSystems: 32 } },
    { id: 20, roll: '24CC024', name: 'KABIL MUNISHWAR', attendance: 100.00, presentDays: 27.0, absentDays: 0.0, todayStatus: 'Present', scores: { computer: 49, fullStack: 45, operatingSystems: 57, probabilityAndStatistics: 45, signalsAndSystems: 67 } },
    { id: 21, roll: '24CC032', name: 'NEHA S', attendance: 96.30, presentDays: 26.0, absentDays: 1.0, todayStatus: 'Present', scores: { computer: 66, fullStack: 63, operatingSystems: 62, probabilityAndStatistics: 62, signalsAndSystems: 78 } },
    { id: 22, roll: '24CC033', name: 'NETHRA HARINI K', attendance: 94.44, presentDays: 25.5, absentDays: 1.5, todayStatus: 'Present', scores: { computer: 65, fullStack: 61, operatingSystems: 62, probabilityAndStatistics: 79, signalsAndSystems: 75 } },
    { id: 23, roll: '24CC039', name: 'PRATHEKSHA S', attendance: 75.93, presentDays: 20.5, absentDays: 6.5, todayStatus: 'Absent', scores: { computer: 72, fullStack: 65, operatingSystems: 68, probabilityAndStatistics: 70, signalsAndSystems: 74 } },
    { id: 24, roll: '24CC040', name: 'PRIYADHARSHNI S', attendance: 96.30, presentDays: 26.0, absentDays: 1.0, todayStatus: 'Absent', scores: { computer: 66, fullStack: 50, operatingSystems: 46, probabilityAndStatistics: 0, signalsAndSystems: 0 } }
  ];

  const [students, setStudents] = useState(isKabilUser ? defaultKabilStudents : []);

  // Firebase Firestore Integration
  useEffect(() => {
    if (!userEmail) return;
    const cleanId = userEmail.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
    const docRef = doc(db, 'userRosters', cleanId);

    const loadData = async () => {
      try {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setStudents(snap.data().students || []);
        } else {
          // If new user ID, seed default or empty dataset and save to Firestore
          const initialData = isKabilUser ? defaultKabilStudents : [];
          setStudents(initialData);
          await setDoc(docRef, { userEmail, students: initialData, updatedAt: new Date().toISOString() });
        }
      } catch (err) {
        console.warn('Firestore load warning:', err);
      }
    };

    loadData();
  }, [userEmail]);

  // Sync state changes to Firestore & CSKG Global Knowledge Graph
  const updateStudentsAndSync = (newStudents) => {
    setStudents(newStudents);
    dispatch(EVENTS.STUDENTS_SYNCED, { students: newStudents }, 'AttendanceAdvisor');
    if (userEmail) {
      const cleanId = userEmail.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
      const docRef = doc(db, 'userRosters', cleanId);
      setDoc(docRef, { userEmail, students: newStudents, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
    }
  };

  // Sidebar Menu Items config
  const menuItems = [
    { id: 'attendance-dashboard', label: 'Attendance Dashboard', icon: Users },
    { id: 'performance', label: 'Student Performance', icon: Award },
    { id: 'risk-analysis', label: 'Risk Analysis', icon: AlertTriangle },
    { id: 'ai-recommendations', label: 'AI Recommendations', icon: Sparkles },
    { id: 'class-analytics', label: 'Class Analytics', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [monthFilter, setMonthFilter] = useState('All');

  // Selected Student drawer details
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Edit Form Fields
  const [editAttendance, setEditAttendance] = useState('');
  const [editComputer, setEditComputer] = useState('');
  const [editFullStack, setEditFullStack] = useState('');
  const [editOperatingSystems, setEditOperatingSystems] = useState('');
  const [editProbability, setEditProbability] = useState('');
  const [editSignals, setEditSignals] = useState('');
  const [editStatus, setEditStatus] = useState('Present');
  const [editSuggestions, setEditSuggestions] = useState('');
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);

  // Evaluation Split Settings & Risk Thresholds State
  const [theoryMaxMarks, setTheoryMaxMarks] = useState(80);
  const [internalsMaxMarks, setInternalsMaxMarks] = useState(20);
  const [theoryPassMarkThreshold, setTheoryPassMarkThreshold] = useState(40); // Minimum 40/80 required in Theory exam
  const [criticalAttendanceThreshold, setCriticalAttendanceThreshold] = useState(75);
  const [warningAttendanceThreshold, setWarningAttendanceThreshold] = useState(85);
  const [passMarkThreshold, setPassMarkThreshold] = useState(50); // Total End Sem pass threshold (50/100)
  const [mediumRiskThreshold, setMediumRiskThreshold] = useState(60);

  // Class AI analysis overview
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisLog, setAnalysisLog] = useState('');
  const [aiAnalysisResult, setAiAnalysisResult] = useState('');

  // Helper function to calculate average score
  const getAverageScore = (scores) => {
    const total = Number(scores.computer) + Number(scores.fullStack) + Number(scores.operatingSystems) + Number(scores.probabilityAndStatistics) + Number(scores.signalsAndSystems);
    return Number((total / 5).toFixed(1));
  };

  // Helper to check if a subject failed (either overall total < passMarkThreshold OR theory < theoryPassMarkThreshold)
  const isSubjectFailed = (totalScore, theoryScore, studentRoll, subjectKey) => {
    if (Number(totalScore) < passMarkThreshold) return true;
    let agent7Score20 = 0;
    const studentGrades = (cskg?.grades && cskg.grades[studentRoll]) || {};
    Object.entries(studentGrades).forEach(([asgId, gData]) => {
      const rubric = (cskg?.rubrics || {})[asgId];
      const title = (rubric?.title || gData?.title || asgId).toLowerCase();
      let tKey = rubric?.subjectKey || gData?.subjectKey || null;
      if (!tKey) {
        if (title.includes('operating') || title.includes('os')) tKey = 'operatingSystems';
        else if (title.includes('fullstack') || title.includes('web') || title.includes('dev')) tKey = 'fullStack';
        else if (title.includes('statistic') || title.includes('math') || title.includes('probability')) tKey = 'probabilityAndStatistics';
        else if (title.includes('signal') || title.includes('circuit')) tKey = 'signalsAndSystems';
        else if (title.includes('network') || title.includes('data') || title.includes('computer')) tKey = 'computer';
      }
      if (tKey === subjectKey && gData?.maxMarks) {
        agent7Score20 = Math.min(internalsMaxMarks, Math.round((gData.totalMarks / gData.maxMarks) * internalsMaxMarks));
      }
    });
    const baseTheory = Math.max(0, Number(totalScore) - agent7Score20);
    return baseTheory < theoryPassMarkThreshold;
  };

  // Helper to count failed subjects based on dynamic passMarkThreshold & theoryPassMarkThreshold
  const getFailCount = (scores, studentRoll = '') => {
    return Object.entries(scores).filter(([key, score]) => isSubjectFailed(score, score, studentRoll, key)).length;
  };

  // Helper to determine risk dynamically based on configured settings thresholds
  const getRiskLevel = (attendance, avgScore, failCount) => {
    if (attendance < criticalAttendanceThreshold || avgScore < passMarkThreshold || failCount >= 2) return 'High';
    if (attendance < warningAttendanceThreshold || avgScore < mediumRiskThreshold || failCount === 1) return 'Medium';
    return 'Low';
  };

  // Helper to compute AI confidence
  const getRiskConfidence = (attendance, avgScore, failCount) => {
    if (attendance < criticalAttendanceThreshold || avgScore < passMarkThreshold || failCount >= 2) {
      return Math.min(98, Math.max(80, Math.round(85 + (criticalAttendanceThreshold - attendance) * 1.5 + (passMarkThreshold - avgScore) * 0.8)));
    }
    if (attendance < warningAttendanceThreshold || avgScore < mediumRiskThreshold || failCount === 1) {
      return Math.min(95, Math.max(70, Math.round(72 + (warningAttendanceThreshold - attendance) * 1.2 + (mediumRiskThreshold - avgScore) * 0.5)));
    }
    return Math.min(99, Math.max(85, Math.round(88 + (attendance - warningAttendanceThreshold) * 0.4 + (avgScore - mediumRiskThreshold) * 0.1)));
  };

  // Calculated Stats from dynamic state
  const totalStudents = students.length;
  const presentToday = students.filter(s => s.todayStatus === 'Present' || s.todayStatus === 'Late').length;
  const absentToday = totalStudents - presentToday;
  
  const avgAttendance = Number(
    (students.reduce((acc, curr) => acc + curr.attendance, 0) / totalStudents).toFixed(1)
  );
  
  const avgScore = Number(
    (students.reduce((acc, curr) => acc + getAverageScore(curr.scores), 0) / totalStudents).toFixed(1)
  );

  const studentsAtRisk = students.filter(s => {
    const avg = getAverageScore(s.scores);
    const fails = getFailCount(s.scores);
    return getRiskLevel(s.attendance, avg, fails) === 'High';
  }).length;

  // Filtered Students list
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.roll.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Dynamic recommendations computed from students state
  const aiRecommendationsList = students
    .map(s => {
      const avg = getAverageScore(s.scores);
      const fails = getFailCount(s.scores);
      const risk = getRiskLevel(s.attendance, avg, fails);
      
      let problem = '';
      let rec = '';
      
      if (risk === 'High') {
        if (fails >= 2) {
          problem = `Fails in ${fails} subjects (Average CIA score: ${avg}%)`;
          rec = `Schedule intensive 1-on-1 counseling session, enroll in remedial labs, and assign targeted revision worksheets.`;
        } else if (s.attendance < 75) {
          problem = `Attendance critically low at ${s.attendance}%`;
          rec = `Contact parent immediately to schedule a meeting, and issue an official attendance warning letter.`;
        } else {
          problem = `Severe performance decline in subject exams`;
          rec = `Assign dedicated peer tutor, recommend daily doubt-clearing sessions, and monitor progress weekly.`;
        }
      } else if (risk === 'Medium') {
        if (fails === 1) {
          const weakSub = Object.entries(s.scores).find(([_, v]) => v < 50)?.[0] || 'subjects';
          problem = `Failed in ${weakSub.toUpperCase()} exam (CIA mark: ${s.scores[weakSub]})`;
          rec = `Assign revision workbook for ${weakSub.toUpperCase()} and recommend attending weekend problem-solving sessions.`;
        } else if (s.attendance < 85) {
          problem = `Attendance dropped below 85% threshold (${s.attendance}%)`;
          rec = `Schedule standard academic advising counselor talk to check reason for absenteeism.`;
        } else {
          problem = `Marginal marks on internal quizzes`;
          rec = `Provide online quiz study cards and conduct mini-assessment next week.`;
        }
      }

      return {
        id: s.id,
        roll: s.roll,
        name: s.name,
        risk,
        attendance: s.attendance,
        avgMarks: avg,
        problem,
        recommendation: rec,
        completed: false
      };
    })
    .filter(r => r.risk !== 'Low');

  const [completedInterventions, setCompletedInterventions] = useState({});

  // ── CSKG: Sync persistent grades from global Knowledge Graph (survives page navigation) ──
  useEffect(() => {
    if (!cskg || !cskg.grades) return;
    setStudents(prev => prev.map(s => {
      const studentGrades = cskg.grades[s.roll];
      if (!studentGrades) return s;

      const scores = { ...s.scores };
      Object.entries(studentGrades).forEach(([asgId, gradeData]) => {
        const pct = Math.round((gradeData.totalMarks / gradeData.maxMarks) * 100);
        const rubric = (cskg.rubrics || {})[asgId];
        const asgTitle = (rubric?.title || gradeData.title || asgId).toLowerCase();
        let targetKey = rubric?.subjectKey || gradeData.subjectKey || null;

        if (!targetKey) {
          if (asgTitle.includes('operating') || asgTitle.includes('os')) {
            targetKey = 'operatingSystems';
          } else if (asgTitle.includes('fullstack') || asgTitle.includes('web') || asgTitle.includes('dev')) {
            targetKey = 'fullStack';
          } else if (asgTitle.includes('statistic') || asgTitle.includes('math') || asgTitle.includes('probability')) {
            targetKey = 'probabilityAndStatistics';
          } else if (asgTitle.includes('signal') || asgTitle.includes('circuit')) {
            targetKey = 'signalsAndSystems';
          } else if (asgTitle.includes('network') || asgTitle.includes('data') || asgTitle.includes('computer') || asgTitle.includes('algo') || asgTitle.includes('code')) {
            targetKey = 'computer';
          }
        }

        if (!targetKey || !(targetKey in scores)) {
          const subjectKeys = Object.keys(scores);
          targetKey = subjectKeys.reduce((worst, k) => scores[k] < scores[worst] ? k : worst, subjectKeys[0]);
        }

        // Convert Agent 7 score to out of 20 marks (strictly capped at 20 max) and add to existing Agent 4 score
        const agent7MarksOutOf20 = Math.min(20, Math.round((gradeData.totalMarks / gradeData.maxMarks) * 20));
        scores[targetKey] = Math.min(100, Math.round(s.scores[targetKey] + agent7MarksOutOf20));
      });

      return { ...s, scores };
    }));
  }, [cskg?.grades, cskg?.rubrics]);

  // Keep selectedStudent drawer updated when student scores change
  useEffect(() => {
    if (selectedStudent) {
      const updated = students.find(s => s.roll === selectedStudent.roll);
      if (updated && (updated.scores !== selectedStudent.scores)) {
        setSelectedStudent(updated);
      }
    }
  }, [students]);

  // ── CSKG: Subscribe to GRADE_POSTED from Grading Engine ───────────────────────────
  useEffect(() => {
    return subscribe(EVENTS.GRADE_POSTED, ({ payload }) => {
      // Live-update student scores when a grade is posted via Grading Engine
      setStudents(prev => prev.map(s => {
        if (s.roll !== payload.studentRoll) return s;
        const scores = { ...s.scores };

        // Smart Subject Matching: Use explicit subjectKey if present, or match title keywords
        const asgTitle = (payload.title || payload.assignmentId || '').toLowerCase();
        let targetKey = payload.subjectKey || null;

        if (!targetKey) {
          if (asgTitle.includes('operating') || asgTitle.includes('os')) {
            targetKey = 'operatingSystems';
          } else if (asgTitle.includes('fullstack') || asgTitle.includes('web') || asgTitle.includes('dev')) {
            targetKey = 'fullStack';
          } else if (asgTitle.includes('statistic') || asgTitle.includes('math') || asgTitle.includes('probability')) {
            targetKey = 'probabilityAndStatistics';
          } else if (asgTitle.includes('signal') || asgTitle.includes('circuit')) {
            targetKey = 'signalsAndSystems';
          } else if (asgTitle.includes('network') || asgTitle.includes('data') || asgTitle.includes('computer') || asgTitle.includes('algo') || asgTitle.includes('code')) {
            targetKey = 'computer';
          }
        }

        // Fallback: If no keyword match found, update student's worst-performing subject score
        if (!targetKey || !(targetKey in scores)) {
          const subjectKeys = Object.keys(scores);
          targetKey = subjectKeys.reduce((worst, k) => scores[k] < scores[worst] ? k : worst, subjectKeys[0]);
        }

        // Convert Agent 7 score to out of 20 marks (strictly capped at 20 max) and add to existing Agent 4 score
        const agent7MarksOutOf20 = Math.min(20, Math.round((payload.totalMarks / payload.maxMarks) * 20));
        scores[targetKey] = Math.min(100, Math.round(s.scores[targetKey] + agent7MarksOutOf20));
        return { ...s, scores };
      }));
    });
  }, [subscribe]);

  // ── CSKG: Broadcast high-risk students whenever student list changes ──────────
  useEffect(() => {
    students.forEach(s => {
      const avg   = getAverageScore(s.scores);
      const fails = getFailCount(s.scores);
      if (getRiskLevel(s.attendance, avg, fails) === 'High') {
        dispatch(EVENTS.STUDENT_FLAGGED_AT_RISK, {
          roll:       s.roll,
          name:       s.name,
          reason:     s.attendance < 75
            ? `Attendance critically low at ${s.attendance}%`
            : `Fails in ${fails} subject${fails>1?'s':''} (Average CIA score: ${avg}%)`,
          attendance: s.attendance,
          avgScore:   avg
        }, 'AttendanceAdvisor');
      }
    });
  }, [students, dispatch]);
  // ────────────────────────────────────────────────────────────────────────────────

  // Dynamic Alerts list
  const recentAlertsList = students
    .map(s => {
      const avg = getAverageScore(s.scores);
      if (s.attendance < 75) {
        return { type: 'danger', title: 'Critical Attendance Drop', text: `${s.name} (${s.roll}) attendance has dropped below 75% threshold (${s.attendance}%).` };
      }
      if (s.todayStatus === 'Absent' && s.attendance < 80) {
        return { type: 'warning', title: 'Consecutive Absence Warning', text: `${s.name} is absent today and has a low cumulative record.` };
      }
      const fails = getFailCount(s.scores);
      if (fails >= 2) {
        return { type: 'danger', title: 'Multiple Fails Warning', text: `${s.name} failed in ${fails} subjects in CIA-3 examinations.` };
      }
      if (avg < 55) {
        return { type: 'warning', title: 'Low Performance Alert', text: `${s.name} average internal score is low (${avg}%).` };
      }
      return null;
    })
    .filter(Boolean)
    .slice(0, 5);

  const handleMenuClick = (item) => {
    if (item.action) {
      item.action();
    } else {
      setActiveTab(item.id);
    }
  };

  // Today's Attendance Roster States
  const [isTakingAttendance, setIsTakingAttendance] = useState(false);
  const [rosterStatus, setRosterStatus] = useState({}); // roll -> status

  const handleStartAttendance = () => {
    const initialRoster = {};
    students.forEach(s => {
      initialRoster[s.roll] = s.todayStatus;
    });
    setRosterStatus(initialRoster);
    setIsTakingAttendance(true);
  };

  const handleUpdateRoster = (roll, status) => {
    setRosterStatus(prev => ({
      ...prev,
      [roll]: status
    }));
  };

  const handleSubmitAttendance = (e) => {
    e.preventDefault();
    const updatedStudents = students.map(s => {
      const today = rosterStatus[s.roll] || 'Present';
      const isPresent = today === 'Present' || today === 'Late';
      
      const newPresentDays = s.presentDays + (isPresent ? 1.0 : 0.0);
      const newAbsentDays = s.absentDays + (!isPresent ? 1.0 : 0.0);
      const newTotal = newPresentDays + newAbsentDays;
      const newAttPct = Number(((newPresentDays / newTotal) * 100).toFixed(2));
      
      return {
        ...s,
        presentDays: newPresentDays,
        absentDays: newAbsentDays,
        attendance: newAttPct,
        todayStatus: today
      };
    });
    
    updateStudentsAndSync(updatedStudents);
    setIsTakingAttendance(false);
    setAttendanceToast("Today's attendance registered successfully!");
    setTimeout(() => setAttendanceToast(''), 3500);
  };

  const handleOpenAddStudent = () => {
    setSelectedStudent({
      isNew: true,
      name: '',
      roll: `24CC0${students.length + 1}`,
      attendance: 90.0,
      presentDays: 27.0,
      absentDays: 3.0,
      todayStatus: 'Present',
      scores: {
        computer: 75,
        fullStack: 75,
        operatingSystems: 75,
        probabilityAndStatistics: 75,
        signalsAndSystems: 75
      }
    });
    setEditAttendance('90.0');
    setEditComputer('75');
    setEditFullStack('75');
    setEditOperatingSystems('75');
    setEditProbability('75');
    setEditSignals('75');
    setEditStatus('Present');
    setEditSuggestions('');
    setIsEditing(true);
  };

  // Toggle edit state in drawer
  const handleStartEdit = (student) => {
    setEditAttendance(student.attendance);
    setEditComputer(student.scores.computer);
    setEditFullStack(student.scores.fullStack);
    setEditOperatingSystems(student.scores.operatingSystems);
    setEditProbability(student.scores.probabilityAndStatistics);
    setEditSignals(student.scores.signalsAndSystems);
    setEditStatus(student.todayStatus);
    setEditSuggestions(student.suggestions || '');
    setIsEditing(true);
  };

  // Save manually edited values or add new student
  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!selectedStudent) return;

    const parsedAtt = parseFloat(editAttendance);
    if (isNaN(parsedAtt) || parsedAtt < 0 || parsedAtt > 100) {
      setEditError('Please enter a valid attendance percentage between 0 and 100.');
      return;
    }

    if (selectedStudent.isNew) {
      const exists = students.some(s => s.roll.toLowerCase() === selectedStudent.roll.toLowerCase());
      if (exists) {
        setEditError(`Student with Roll Number ${selectedStudent.roll} already exists.`);
        return;
      }

      const newStudent = {
        id: students.length + 1,
        roll: selectedStudent.roll,
        name: selectedStudent.name || 'New Student',
        attendance: parsedAtt,
        presentDays: Math.round(parsedAtt * 0.27),
        absentDays: Math.round((100 - parsedAtt) * 0.27),
        todayStatus: editStatus,
        suggestions: editSuggestions,
        scores: {
          computer: Math.min(100, Math.max(0, parseInt(editComputer) || 0)),
          fullStack: Math.min(100, Math.max(0, parseInt(editFullStack) || 0)),
          operatingSystems: Math.min(100, Math.max(0, parseInt(editOperatingSystems) || 0)),
          probabilityAndStatistics: Math.min(100, Math.max(0, parseInt(editProbability) || 0)),
          signalsAndSystems: Math.min(100, Math.max(0, parseInt(editSignals) || 0))
        }
      };

      updateStudentsAndSync([...students, newStudent]);
      setSelectedStudent(null);
      setIsEditing(false);
      setAttendanceToast('New student added successfully!');
      setTimeout(() => setAttendanceToast(''), 3000);
    } else {
      const updatedStudents = students.map(s => {
        if (s.id === selectedStudent.id) {
          return {
            ...s,
            attendance: parsedAtt,
            todayStatus: editStatus,
            suggestions: editSuggestions,
            scores: {
              computer: Math.min(100, Math.max(0, parseInt(editComputer) || 0)),
              fullStack: Math.min(100, Math.max(0, parseInt(editFullStack) || 0)),
              operatingSystems: Math.min(100, Math.max(0, parseInt(editOperatingSystems) || 0)),
              probabilityAndStatistics: Math.min(100, Math.max(0, parseInt(editProbability) || 0)),
              signalsAndSystems: Math.min(100, Math.max(0, parseInt(editSignals) || 0))
            }
          };
        }
        return s;
      });

      updateStudentsAndSync(updatedStudents);
      const reCalculated = updatedStudents.find(s => s.id === selectedStudent.id);
      setSelectedStudent(reCalculated);
      setIsEditing(false);
    }
  };

  // Generate Personalized AI Suggestions for Student
  const handleGenerateSuggestions = async (student) => {
    if (!student) return;
    setIsGeneratingSuggestions(true);
    
    const avg = getAverageScore(student.scores);
    const fails = getFailCount(student.scores);
    const risk = getRiskLevel(student.attendance, avg, fails);
    
    try {
      const prompt = `Analyze student ${student.name} (Roll: ${student.roll}) with ${student.attendance}% attendance, risk level: ${risk}, and exam scores: Computer Networks: ${student.scores.computer}, Full Stack: ${student.scores.fullStack}, OS: ${student.scores.operatingSystems}, Probability: ${student.scores.probabilityAndStatistics}, Signals: ${student.scores.signalsAndSystems}. Provide exactly 3 short, actionable, personalized tips/suggestions (max 15 words each) to help this student improve. Format as a clean, bulleted list.`;
      
      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: 'You are an academic advisor. Write short, bulleted tips for a student based on their grades and attendance. Be highly specific and direct.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7
        })
      });

      if (response.ok) {
        const data = await response.json();
        const generatedText = data.choices[0].message.content;
        
        const updatedStudents = students.map(s => {
          if (s.id === student.id) {
            return {
              ...s,
              aiSuggestions: generatedText
            };
          }
          return s;
        });
        setStudents(updatedStudents);
        setSelectedStudent(prev => ({
          ...prev,
          aiSuggestions: generatedText
        }));
      } else {
        setEditSuggestions('Unable to generate AI suggestions at this time. Please type suggestions manually.');
      }
    } catch (e) {
      setEditSuggestions('Suggestion engine unavailable. Please type suggestions manually.');
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  // Run AI classroom executive review
  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisProgress(10);
    setAnalysisLog('AI: Opening database buffers...');
    
    setTimeout(() => {
      setAnalysisProgress(40);
      setAnalysisLog('AI: Aggregating quiz averages and attendance ratios...');
    }, 600);

    setTimeout(() => {
      setAnalysisProgress(75);
      setAnalysisLog('AI: Running predictive dropout algorithm...');
    }, 1200);

    // Call completions endpoint for real classroom executive advice
    try {
      setTimeout(async () => {
        const atRiskList = students
          .map(s => ({
            name: s.name,
            att: s.attendance,
            avg: getAverageScore(s.scores),
            fails: getFailCount(s.scores)
          }))
          .filter(x => getRiskLevel(x.att, x.avg, x.fails) === 'High');

        const reportSummary = `Class Average Attendance: ${avgAttendance}%, Class Average Quiz Score: ${avgScore}%. There are ${studentsAtRisk} students flagged at High Risk. ${atRiskList.map(x => `${x.name} (${x.att}% Att, ${x.avg}% Avg)`).join(', ')}`;
        
        try {
          const response = await fetch('/api/grok/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: [
                {
                  role: 'system',
                  content: 'You are an AI Academic Performance Advisor. Based on the aggregate classroom statistics provided, write a short, professional classroom analysis report (2-3 paragraphs). Highlight key performance trends, risk statistics, and outline three practical recommendations for the department to implement. Keep output clean in HTML/markdown format.'
                },
                {
                  role: 'user',
                  content: `Here are the classroom stats: ${reportSummary}`
                }
              ],
              temperature: 0.7
            })
          });

          if (response.ok) {
            const data = await response.json();
            setAiAnalysisResult(data.choices[0].message.content);
          } else {
            setAiAnalysisResult('Failed to load dynamic advice. Fallback: Department should conduct remedial classes for students with low quiz scores and issue attendance warning alerts.');
          }
        } catch (e) {
          setAiAnalysisResult('Failed to reach LLM. Fallback: Recommend launching peer mentoring workshops and scheduling attendance counseling sessions.');
        }
        
        setAnalysisProgress(100);
        setAnalysisLog('Classroom advice generated successfully!');
        setTimeout(() => {
          setIsAnalyzing(false);
        }, 500);
      }, 1800);
    } catch (e) {
      setIsAnalyzing(false);
    }
  };

  const excellentCount = students.filter(s => getAverageScore(s.scores) >= 90).length;
  const goodCount = students.filter(s => { const a = getAverageScore(s.scores); return a >= 80 && a < 90; }).length;
  const averageCount = students.filter(s => { const a = getAverageScore(s.scores); return a >= 60 && a < 80; }).length;
  const passingCount = students.filter(s => { const a = getAverageScore(s.scores); return a >= 50 && a < 60; }).length;
  const failingCount = students.filter(s => getAverageScore(s.scores) < 50).length;
  const maxChartCount = Math.max(excellentCount, goodCount, averageCount, passingCount, failingCount, 1);

  return (
    <div className="classroom-assistant-layout">
      {/* Sidebar Navigation */}
      <aside className={`assistant-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!sidebarCollapsed && (
            <div className="sidebar-brand animate-fade" style={{ color: '#0d9488' }}>
              <Sparkles size={16} className="animate-pulse" />
              <h3>TeachSphere AI</h3>
            </div>
          )}
          <button 
            type="button" 
            className="sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <div className="sidebar-teacher-badge">
          <div className="badge-avatar" style={{ backgroundColor: '#0d9488' }}>{teacherName.charAt(0)}</div>
          {!sidebarCollapsed && (
            <div className="badge-details animate-fade">
              <span className="badge-name">{teacherName}</span>
              <span className="badge-status">Academic Advisor</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav-links">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isTabActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isTabActive ? 'active' : ''} ${item.id === 'logout' ? 'logout-item' : ''}`}
                onClick={() => handleMenuClick(item)}
                title={item.label}
              >
                <Icon size={18} className="sidebar-item-icon" />
                {!sidebarCollapsed && <span className="sidebar-item-label">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Workspace Frame */}
      <div className="assistant-main-workspace">
        <header className="workspace-header animate-slide">
          <div className="workspace-title-row">
            <h1>AI Attendance &amp; Performance Advisor</h1>
            <div className="active-syllabus-tag animate-fade" style={{ backgroundColor: 'rgba(13, 148, 136, 0.1)', borderColor: 'rgba(13, 148, 136, 0.2)' }}>
              <span className="dot" style={{ backgroundColor: '#0d9488' }}></span>
              <span style={{ color: '#0f766e' }}>Class: II year / IV Sem II B.E. CCE</span>
            </div>
          </div>
          <div className="header-actions" style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={handleRunAnalysis}>
              <RefreshCw size={14} className={isAnalyzing ? 'animate-spin' : ''} />
              <span>Refresh Analysis</span>
            </button>
          </div>
        </header>

        <div className="workspace-content-body">
          {isAnalyzing && (
            <div className="generation-loading-state animate-fade" style={{ marginBottom: '24px' }}>
              <div className="radial-loader" style={{ borderColor: '#0d9488 transparent #0d9488 transparent' }}></div>
              <h4>Analyzing Student Profiles</h4>
              <p className="generation-log">{analysisLog}</p>
              <div className="generation-progress-track">
                <div className="generation-progress-fill" style={{ width: `${analysisProgress}%`, backgroundColor: '#0d9488' }}></div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: ATTENDANCE DASHBOARD */}
          {activeTab === 'attendance-dashboard' && (
            <div className="tab-pane animate-fade">
              {/* Section 1: Summary Cards */}
              <div className="upload-container-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <div className="upload-card" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ padding: '10px', borderRadius: '50%', backgroundColor: 'rgba(37, 99, 235, 0.1)', color: '#2563eb' }}><Users size={20} /></div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 800 }}>{totalStudents}</h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Total Students</p>
                  </div>
                </div>
                <div className="upload-card" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ padding: '10px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><UserCheck size={20} /></div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 800 }}>{presentToday}</h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Present Today</p>
                  </div>
                </div>
                <div className="upload-card" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ padding: '10px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}><UserX size={20} /></div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 800 }}>{absentToday}</h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Absent Today</p>
                  </div>
                </div>
                <div className="upload-card" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ padding: '10px', borderRadius: '50%', backgroundColor: 'rgba(13, 148, 136, 0.1)', color: '#0d9488' }}><Percent size={20} /></div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 800 }}>{avgAttendance}%</h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Avg Attendance</p>
                  </div>
                </div>
                <div className="upload-card" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ padding: '10px', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><TrendingUp size={20} /></div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 800 }}>{avgScore}%</h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Average Score</p>
                  </div>
                </div>
                <div className="upload-card" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ padding: '10px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}><AlertTriangle size={20} /></div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 800, color: studentsAtRisk > 0 ? '#ef4444' : 'inherit' }}>{studentsAtRisk}</h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Students At Risk</p>
                  </div>
                </div>
              </div>

              {/* Section 7: Alerts List */}
              {recentAlertsList.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>⚠️ Performance & Attendance Alerts</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                    {recentAlertsList.map((alert, idx) => (
                      <div key={idx} className="upload-card animate-fade" style={{
                        padding: '14px',
                        borderLeft: `4px solid ${alert.type === 'danger' ? '#ef4444' : '#f59e0b'}`,
                        backgroundColor: alert.type === 'danger' ? '#fef2f2' : '#fffbeb'
                      }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                          <AlertCircle size={16} style={{ color: alert.type === 'danger' ? '#ef4444' : '#f59e0b', marginTop: '2px', flexShrink: 0 }} />
                          <div>
                            <strong style={{ fontSize: '13px', color: alert.type === 'danger' ? '#991b1b' : '#92400e', display: 'block' }}>{alert.title}</strong>
                            <p style={{ fontSize: '11px', color: alert.type === 'danger' ? '#b91c1c' : '#b45309', marginTop: '2px' }}>{alert.text}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isTakingAttendance ? (
                /* Attendance Putter */
                <div className="upload-card animate-fade">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Take Today's Attendance</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Mark daily attendance status for the class roster. Saving will increment total class days by 1 and update students' cumulative percentages.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="button" className="btn btn-outline" onClick={() => setIsTakingAttendance(false)}>
                        Cancel
                      </button>
                      <button type="button" className="btn btn-primary" style={{ backgroundColor: '#0d9488' }} onClick={handleSubmitAttendance}>
                        Submit Today's Attendance
                      </button>
                    </div>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table className="downloads-table">
                      <thead>
                        <tr>
                          <th>Roll Number</th>
                          <th>Student Name</th>
                          <th>Current Att %</th>
                          <th style={{ textAlign: 'center' }}>Mark Today's Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((s) => {
                          const currentStatus = rosterStatus[s.roll] || 'Present';
                          return (
                            <tr key={s.id}>
                              <td style={{ fontWeight: 600 }}>{s.roll}</td>
                              <td>{s.name}</td>
                              <td>{s.attendance}%</td>
                              <td>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                  {['Present', 'Absent', 'Late'].map((status) => {
                                    const isActive = currentStatus === status;
                                    let btnColor = 'var(--text-muted)';
                                    let bg = 'var(--bg-color)';
                                    
                                    if (isActive) {
                                      if (status === 'Present') { btnColor = 'white'; bg = '#10b981'; }
                                      if (status === 'Absent') { btnColor = 'white'; bg = '#ef4444'; }
                                      if (status === 'Late') { btnColor = 'white'; bg = '#f59e0b'; }
                                    }
                                    
                                    return (
                                      <button
                                        key={status}
                                        type="button"
                                        className="btn"
                                        style={{
                                          padding: '5px 12px',
                                          fontSize: '11px',
                                          backgroundColor: bg,
                                          color: btnColor,
                                          border: isActive ? 'none' : '1px solid var(--border-color)',
                                          borderRadius: '12px',
                                          fontWeight: 600
                                        }}
                                        onClick={() => handleUpdateRoster(s.roll, status)}
                                      >
                                        {status}
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                /* Section 2: Student Table */
                <div className="upload-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Student Records Portal</h3>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Class database and CIA assessment roster.</p>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="button" className="btn btn-outline" style={{ height: '38px', fontSize: '13px', display: 'flex', gap: '6px', alignItems: 'center' }} onClick={handleStartAttendance}>
                        <span>📝 Take Attendance</span>
                      </button>
                      <button type="button" className="btn btn-primary" style={{ backgroundColor: '#0d9488', height: '38px', fontSize: '13px', display: 'flex', gap: '6px', alignItems: 'center' }} onClick={handleOpenAddStudent}>
                        <span>+ Add Student</span>
                      </button>
                    </div>
                  </div>

                  {/* Filters Action Bar */}
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                      <input 
                        type="text" 
                        placeholder="Search student name or roll..." 
                        className="form-control"
                        style={{ paddingLeft: '36px', height: '38px', fontSize: '13px', width: '100%', marginBottom: 0 }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                      <Search size={14} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }} />
                    </div>
                    <select className="form-control" style={{ height: '38px', fontSize: '13px', width: '130px', marginBottom: 0 }} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                      <option value="All">All Depts</option>
                      <option value="CCE">CCE Dept</option>
                    </select>
                    <select className="form-control" style={{ height: '38px', fontSize: '13px', width: '110px', marginBottom: 0 }} value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)}>
                      <option value="All">All Sections</option>
                      <option value="Sec A">Section A</option>
                    </select>
                    <select className="form-control" style={{ height: '38px', fontSize: '13px', width: '110px', marginBottom: 0 }} value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
                      <option value="All">All Months</option>
                      <option value="Jan">January</option>
                      <option value="Feb">February</option>
                    </select>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table className="downloads-table">
                      <thead>
                        <tr>
                          <th>Student Name</th>
                          <th>Roll Number</th>
                          <th>Attendance %</th>
                          <th>Today's Status</th>
                          <th>Average Marks</th>
                          <th>Fails</th>
                          <th>Risk Level</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStudents.map((s) => {
                          const avg = getAverageScore(s.scores);
                          const fails = getFailCount(s.scores);
                          const risk = getRiskLevel(s.attendance, avg, fails);
                          const isSelected = selectedStudent?.id === s.id;
                          
                          return (
                            <React.Fragment key={s.id}>
                              <tr 
                                onClick={() => setSelectedStudent(isSelected ? null : s)} 
                                style={{ 
                                  cursor: 'pointer', 
                                  backgroundColor: isSelected ? 'var(--brand-blue-light)' : 'transparent',
                                  transition: 'background-color 0.15s ease'
                                }}
                              >
                                <td style={{ fontWeight: 600 }}>{s.name}</td>
                                <td style={{ color: 'var(--text-muted)' }}>{s.roll}</td>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ width: '55px', flexShrink: 0 }}>{s.attendance}%</span>
                                    <div style={{ flex: 1, height: '4px', width: '60px', backgroundColor: 'var(--border-color)', borderRadius: '2px' }}>
                                      <div style={{
                                        height: '100%',
                                        backgroundColor: s.attendance < 75 ? '#ef4444' : s.attendance < 85 ? '#f59e0b' : '#10b981',
                                        width: `${s.attendance}%`,
                                        borderRadius: '2px'
                                      }}></div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span style={{
                                    padding: '4px 8px',
                                    borderRadius: '10px',
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    backgroundColor: s.todayStatus === 'Present' ? 'var(--success-light)' : s.todayStatus === 'Absent' ? 'var(--danger-light)' : 'var(--warning-light)',
                                    color: s.todayStatus === 'Present' ? 'var(--success-color)' : s.todayStatus === 'Absent' ? 'var(--danger-color)' : 'var(--warning-color)'
                                  }}>{s.todayStatus}</span>
                                </td>
                                <td style={{ fontWeight: 600 }}>{avg}%</td>
                                <td>
                                  <span style={{ color: fails > 0 ? '#ef4444' : 'inherit' }}>{fails}</span>
                                </td>
                                <td>
                                  <span style={{
                                    padding: '4px 10px',
                                    borderRadius: '12px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    backgroundColor: risk === 'High' ? 'var(--danger-light)' : risk === 'Medium' ? '#fff7ed' : 'var(--success-light)',
                                    color: risk === 'High' ? 'var(--danger-color)' : risk === 'Medium' ? '#ea580c' : 'var(--success-color)'
                                  }}>{risk} Risk</span>
                                </td>
                                <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                                  <button 
                                    type="button" 
                                    className="btn btn-outline" 
                                    style={{ padding: '4px 10px', fontSize: '11px', backgroundColor: isSelected ? 'var(--brand-blue)' : undefined, color: isSelected ? '#fff' : undefined }} 
                                    onClick={() => setSelectedStudent(isSelected ? null : s)}
                                  >
                                    <span>{isSelected ? 'Close' : 'Details'}</span>
                                    <ArrowRight size={10} style={{ transform: isSelected ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s ease' }} />
                                  </button>
                                </td>
                              </tr>

                              {isSelected && (
                                <tr key={`details-${s.id}`} style={{ backgroundColor: '#f8fafc' }}>
                                  <td colSpan={8} style={{ padding: '20px', borderBottom: '2px solid var(--border-default)' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-default)', boxShadow: '0 4px 16px rgba(0,0,0,0.04)' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                                        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                                          <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'var(--brand-blue-light)', color: 'var(--brand-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '16px' }}>
                                            {s.name.charAt(0)}
                                          </div>
                                          <div>
                                            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>Student Profile Details — {s.name}</h3>
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Roll Number: {s.roll} | Dept: CCE</span>
                                          </div>
                                        </div>
                                        <button type="button" className="btn btn-outline" style={{ padding: '4px 12px', fontSize: '12px' }} onClick={() => setSelectedStudent(null)}>
                                          <X size={14} /> Close In-Place View
                                        </button>
                                      </div>

                                      {/* Quick Stats Grid */}
                                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', background: 'var(--bg-app)', padding: '14px', borderRadius: '8px' }}>
                                        <div>
                                          <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Attendance</span>
                                          <strong style={{ fontSize: '15px', color: s.attendance < 75 ? '#ef4444' : '#10b981' }}>{s.attendance}%</strong>
                                        </div>
                                        <div>
                                          <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>End Sem Marks Average</span>
                                          <strong style={{ fontSize: '15px' }}>{avg}%</strong>
                                        </div>
                                        <div>
                                          <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Fails Count</span>
                                          <strong style={{ fontSize: '15px', color: fails > 0 ? '#ef4444' : 'inherit' }}>{fails}</strong>
                                        </div>
                                        <div>
                                          <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Risk Assessment</span>
                                          <strong style={{ fontSize: '14px', color: risk === 'High' ? '#ef4444' : risk === 'Medium' ? '#ea580c' : '#10b981' }}>{risk} Risk</strong>
                                        </div>
                                      </div>

                                      {/* Subjects Breakdown */}
                                      <div>
                                        <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 700 }}>Subject Marks (End Sem Breakdown)</h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                                          {[
                                            { key: 'computer', label: 'Computer Networks' },
                                            { key: 'fullStack', label: 'Full Stack Development' },
                                            { key: 'operatingSystems', label: 'Operating Systems' },
                                            { key: 'probabilityAndStatistics', label: 'Probability & Statistics' },
                                            { key: 'signalsAndSystems', label: 'Signals & Systems' }
                                          ].map((sub) => {
                                            const theoryVal = s.scores[sub.key];
                                            const studentGrades = (cskg?.grades && cskg.grades[s.roll]) || {};
                                            let agent7Score20 = 0;
                                            Object.entries(studentGrades).forEach(([asgId, gData]) => {
                                              const rubric = (cskg?.rubrics || {})[asgId];
                                              const title = (rubric?.title || gData?.title || asgId).toLowerCase();
                                              let tKey = rubric?.subjectKey || gData?.subjectKey || null;
                                              if (!tKey) {
                                                if (title.includes('operating') || title.includes('os')) tKey = 'operatingSystems';
                                                else if (title.includes('fullstack') || title.includes('web') || title.includes('dev')) tKey = 'fullStack';
                                                else if (title.includes('statistic') || title.includes('math') || title.includes('probability')) tKey = 'probabilityAndStatistics';
                                                else if (title.includes('signal') || title.includes('circuit')) tKey = 'signalsAndSystems';
                                                else if (title.includes('network') || title.includes('data') || title.includes('computer')) tKey = 'computer';
                                              }
                                              if (tKey === sub.key && gData?.score) {
                                                const totalM = gData?.totalMarks || 100;
                                                const scaled20 = Math.round((gData.score / totalM) * internalsMaxMarks);
                                                if (scaled20 > agent7Score20) agent7Score20 = scaled20;
                                              }
                                            });
                                            const grandTotal = theoryVal + agent7Score20;
                                            return (
                                              <div key={sub.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-app)', borderRadius: '6px', fontSize: '12px' }}>
                                                <span style={{ fontWeight: 600 }}>{sub.label}</span>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                  <span>Theory: {theoryVal}/{theoryMaxMarks}</span>
                                                  <span style={{ color: 'var(--brand-blue)' }}>Int: {agent7Score20}/{internalsMaxMarks}</span>
                                                  <strong>Total: {grandTotal}/100</strong>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>

                                      {/* AI Summary */}
                                      <div style={{ backgroundColor: 'var(--brand-blue-light)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--brand-blue-muted)' }}>
                                        <strong style={{ fontSize: '12px', color: 'var(--brand-blue-dark)', display: 'block' }}>💡 AI Roster Summary</strong>
                                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', margin: 0, lineHeight: 1.4 }}>
                                          {risk === 'High' 
                                            ? `Student exhibits high risk of dropout due to academic and attendance failure. Immediate remedial action is recommended.`
                                            : risk === 'Medium'
                                            ? `Student has mild risk parameters. Recommending regular quiz tutoring sessions.`
                                            : `Student registers consistent progress with no warning signs detected. Keep monitoring.`
                                          }
                                        </p>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: PERFORMANCE OVERVIEW */}
          {activeTab === 'performance' && (
            <div className="tab-pane animate-fade">
              {/* Section 3: Performance Cards */}
              <div className="upload-container-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '28px' }}>
                <div className="upload-card">
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Average Quiz Score</span>
                  <h2 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--primary-color)', margin: '8px 0 4px' }}>78.4%</h2>
                  <p style={{ fontSize: '11px', color: 'var(--text-light)' }}>Based on last 5 modules assessments</p>
                </div>
                <div className="upload-card">
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Assignment Completion</span>
                  <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#10b981', margin: '8px 0 4px' }}>92.1%</h2>
                  <p style={{ fontSize: '11px', color: 'var(--text-light)' }}>Total of 8 submitted assignments</p>
                </div>
                <div className="upload-card">
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Internal Marks average</span>
                  <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#f59e0b', margin: '8px 0 4px' }}>22.5 / 30</h2>
                  <p style={{ fontSize: '11px', color: 'var(--text-light)' }}>Passing CIA threshold: 15 marks</p>
                </div>
              </div>

              {/* Section 3: SVG Charts */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                <div className="upload-card">
                  <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '20px' }}>Attendance Trend (Jan - Jun)</h3>
                  <div style={{ height: '180px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '10px 0' }}>
                    {[
                      { m: 'Jan', val: 89 },
                      { m: 'Feb', val: 90 },
                      { m: 'Mar', val: 91 },
                      { m: 'Apr', val: 93 },
                      { m: 'May', val: 92 },
                      { m: 'Jun', val: avgAttendance }
                    ].map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>{item.val}%</div>
                        <div style={{
                          width: '28px',
                          height: `${item.val * 1.3}px`,
                          backgroundColor: '#0d9488',
                          borderRadius: '4px 4px 0 0',
                          opacity: idx === 5 ? 1 : 0.7
                        }}></div>
                        <div style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '8px' }}>{item.m}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="upload-card">
                  <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '20px' }}>Performance Trend (Quiz 1 - 5)</h3>
                  <div style={{ height: '180px', position: 'relative', display: 'flex', alignItems: 'flex-end' }}>
                    <svg viewBox="0 0 100 50" style={{ width: '100%', height: '150px', overflow: 'visible' }}>
                      <path
                        d="M 10 35 L 30 30 L 50 25 L 70 20 L 90 15"
                        fill="none"
                        stroke="var(--primary-color)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="10" cy="35" r="3" fill="var(--primary-color)" />
                      <circle cx="30" cy="30" r="3" fill="var(--primary-color)" />
                      <circle cx="50" cy="25" r="3" fill="var(--primary-color)" />
                      <circle cx="70" cy="20" r="3" fill="var(--primary-color)" />
                      <circle cx="90" cy="15" r="3" fill="var(--primary-color)" />
                      
                      <text x="10" y="45" fontSize="3" fill="var(--text-light)" textAnchor="middle">Q1 (65)</text>
                      <text x="30" y="40" fontSize="3" fill="var(--text-light)" textAnchor="middle">Q2 (68)</text>
                      <text x="50" y="35" fontSize="3" fill="var(--text-light)" textAnchor="middle">Q3 (72)</text>
                      <text x="70" y="30" fontSize="3" fill="var(--text-light)" textAnchor="middle">Q4 (75)</text>
                      <text x="90" y="25" fontSize="3" fill="var(--text-light)" textAnchor="middle">Q5 (78)</text>
                    </svg>
                  </div>
                </div>

                <div className="upload-card">
                  <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '20px' }}>Subject-wise Pass % (CIA-3)</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {[
                      { sub: 'FSD (Full Stack)', val: 96.97, color: '#3b82f6' },
                      { sub: 'OS (Operating Systems)', val: 98.48, color: '#10b981' },
                      { sub: 'SLS (Signals & Systems)', val: 92.31, color: '#f59e0b' },
                      { sub: 'P&S (Prob & Stats)', val: 95.38, color: '#8b5cf6' },
                      { sub: 'CN (Comp Networks)', val: 96.97, color: '#ec4899' }
                    ].map((item, idx) => (
                      <div key={idx}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 500, marginBottom: '2px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>{item.sub}</span>
                          <strong>{item.val}% Pass</strong>
                        </div>
                        <div style={{ height: '6px', backgroundColor: 'var(--border-color)', borderRadius: '3px' }}>
                          <div style={{ height: '100%', width: `${item.val}%`, backgroundColor: item.color, borderRadius: '3px' }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: AI RISK ANALYSIS */}
          {activeTab === 'risk-analysis' && (
            <div className="tab-pane animate-fade">
              <div style={{
                background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
                border: '1px solid #fecdd3',
                borderLeft: '4px solid #dc2626',
                borderRadius: '14px',
                padding: '20px 24px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#dc2626,#b91c1c)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}>
                  <AlertTriangle size={22} color="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#ffe4e6', color: '#991b1b', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>🧠 AI RISK CLASSIFICATION ENGINE</div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#7f1d1d', margin: '0 0 2px 0' }}>AI Student Risk Analysis</h2>
                  <p style={{ color: '#dc2626', fontSize: '12px', margin: 0 }}>Machine learning classification filters to track student dropout markers and intervention priorities.</p>
                </div>
              </div>

              {/* Section 4: Risk Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                {students.map((s) => {
                  const avg = getAverageScore(s.scores);
                  const fails = getFailCount(s.scores);
                  const risk = getRiskLevel(s.attendance, avg, fails);
                  const confidence = getRiskConfidence(s.attendance, avg, fails);
                  const riskColor = risk === 'High' ? '#dc2626' : risk === 'Medium' ? '#d97706' : '#059669';
                  const riskBg = risk === 'High' ? '#fee2e2' : risk === 'Medium' ? '#ffedd5' : '#d1fae5';

                  return (
                    <div
                      key={s.id}
                      className="upload-card animate-fade"
                      style={{
                        padding: '18px',
                        borderTop: `4px solid ${riskColor}`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '14px',
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'box-shadow 0.2s ease',
                        margin: 0,
                      }}
                      onClick={() => { setSelectedStudent(s); }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: riskBg, color: riskColor,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-heading)'
                          }}>
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{s.name}</h4>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Roll: {s.roll}</span>
                          </div>
                        </div>
                        <span className="badge" style={{ background: riskBg, color: riskColor, border: 'none', fontWeight: 700, fontSize: 10 }}>
                          {risk === 'High' && <span className="event-dot" style={{ background: '#dc2626', width: 6, height: 6, marginRight: 4 }} />}
                          {risk} Risk
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'var(--bg-app)', padding: '10px 12px', borderRadius: 8 }}>
                        <div>
                          <div style={{ fontSize: '10px', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 2 }}>Attendance</div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: s.attendance < 75 ? '#dc2626' : 'var(--text-primary)' }}>{s.attendance}%</div>
                          <div className="progress-bar-wrap" style={{ height: 4, marginTop: 4 }}>
                            <div className="progress-bar-fill" style={{ width: `${s.attendance}%`, background: s.attendance < 75 ? '#dc2626' : '#2563eb' }} />
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '10px', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 2 }}>Avg Marks</div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: avg < 60 ? '#dc2626' : 'var(--text-primary)' }}>{avg}%</div>
                          <div className="progress-bar-wrap" style={{ height: 4, marginTop: 4 }}>
                            <div className="progress-bar-fill" style={{ width: `${avg}%`, background: avg < 60 ? '#dc2626' : '#059669' }} />
                          </div>
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', marginBottom: 4 }}>
                          <span style={{ color: 'var(--text-muted)' }}>AI Confidence:</span>
                          <span style={{ fontWeight: 700, color: 'var(--brand-violet)' }}>{confidence}%</span>
                        </div>
                        <div className="progress-bar-wrap" style={{ height: 4 }}>
                          <div className="progress-bar-fill" style={{ width: `${confidence}%`, background: 'var(--brand-gradient)' }} />
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStudent(s);
                        }}
                      >
                        View Profile Details →
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB CONTENT: AI RECOMMENDATIONS */}
          {activeTab === 'ai-recommendations' && (
            <div className="tab-pane animate-fade">
              <div style={{
                background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                border: '1px solid #bbf7d0',
                borderLeft: '4px solid #059669',
                borderRadius: '14px',
                padding: '20px 24px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#059669,#047857)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(5,150,105,0.3)' }}>
                  <Sparkles size={22} color="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dcfce7', color: '#065f46', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>✨ AI INTERVENTION ADVISOR</div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#14532d', margin: '0 0 2px 0' }}>AI Recommendations</h2>
                  <p style={{ color: '#059669', fontSize: '12px', margin: 0 }}>Triggered recommendations based on live student performance metrics and risk classification.</p>
                </div>
              </div>

              {/* Section 5: Recommendations Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                {aiRecommendationsList.map((rec) => {
                  const isDone = completedInterventions[rec.roll];
                  return (
                    <div key={rec.id} className="upload-card animate-fade" style={{
                      opacity: isDone ? 0.65 : 1,
                      borderLeft: `4px solid ${rec.risk === 'High' ? '#ef4444' : '#f59e0b'}`
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div>
                          <h4 style={{ fontSize: '14px', fontWeight: 700 }}>{rec.name}</h4>
                          <span style={{ fontSize: '11px', color: 'var(--text-light)' }}>Roll: {rec.roll}</span>
                        </div>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '10px',
                          fontSize: '10px',
                          fontWeight: 600,
                          backgroundColor: rec.risk === 'High' ? 'var(--danger-light)' : '#fff7ed',
                          color: rec.risk === 'High' ? 'var(--danger-color)' : '#ea580c'
                        }}>{rec.risk} Risk</span>
                      </div>

                      <div style={{ marginBottom: '14px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block', textTransform: 'uppercase' }}>Problem Identified</span>
                        <p style={{ fontSize: '13px', color: '#b91c1c', fontWeight: 500, marginTop: '2px' }}>{rec.problem}</p>
                      </div>

                      <div style={{ marginBottom: '18px', backgroundColor: 'var(--bg-color)', padding: '10px 14px', borderRadius: '8px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>💡 Recommended Action</span>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.4 }}>{rec.recommendation}</p>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button type="button" className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => {
                          const original = students.find(s => s.roll === rec.roll || s.id === rec.id) || rec;
                          setSelectedStudent(original);
                        }}>
                          <span>View Details</span>
                        </button>
                        <button
                          type="button" 
                          className="btn" 
                          style={{
                            padding: '6px 12px',
                            fontSize: '12px',
                            backgroundColor: isDone ? 'var(--border-default)' : '#0d9488',
                            color: isDone ? 'var(--text-primary)' : 'white'
                          }}
                          onClick={() => setCompletedInterventions(prev => ({ ...prev, [rec.roll]: !prev[rec.roll] }))}
                        >
                          <span>{isDone ? 'Mark Incomplete' : 'Mark Completed'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB CONTENT: CLASS ANALYTICS */}
          {activeTab === 'class-analytics' && (
            <div className="tab-pane animate-fade">
              <div className="section-title">
                <h2>Classroom Insights & Executive Summary</h2>
                <p>AI generated overview of classroom indicators and risks.</p>
              </div>

              {/* Section 8: Analytics Overview */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div className="upload-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 700, margin: 0 }}>Performance Indicators Distribution</h3>
                    
                    <div style={{ position: 'relative', height: '160px', paddingBottom: '20px', marginTop: '10px' }}>
                      {/* Background Grid Lines */}
                      <div style={{ position: 'absolute', top: '10px', bottom: '30px', left: 0, right: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none', zIndex: 0 }}>
                        {[1, 2, 3, 4].map(line => (
                          <div key={line} style={{ borderTop: '1px dashed var(--border-color)', width: '100%', opacity: 0.5 }} />
                        ))}
                      </div>

                      {/* Bars Container */}
                      <div style={{ position: 'relative', display: 'flex', gap: '12px', height: '100%', alignItems: 'flex-end', justifyContent: 'space-around', zIndex: 1 }}>
                        {[
                          { label: '90%+ (Excellent)', count: excellentCount, color: '#10b981' },
                          { label: '80%-89% (Good)', count: goodCount, color: '#3b82f6' },
                          { label: '60%-79% (Average)', count: averageCount, color: '#f59e0b' },
                          { label: '50%-59% (Passing)', count: passingCount, color: '#a855f7' },
                          { label: '<50% (Failing)', count: failingCount, color: '#ef4444' }
                        ].map((item, idx) => {
                          const barHeight = Math.max(6, (item.count / maxChartCount) * 90);
                          const isHovered = hoveredBar === idx;

                          return (
                            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                              <span style={{ fontSize: '11px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)', transition: 'transform 0.2s ease', transform: isHovered ? 'scale(1.1)' : 'none' }}>
                                {item.count}
                              </span>
                              <div 
                                style={{
                                  width: '36px',
                                  height: `${barHeight}px`,
                                  background: `linear-gradient(to top, ${item.color}dd, ${item.color})`,
                                  borderRadius: '6px 6px 0 0',
                                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                  transform: isHovered ? 'scaleX(1.05)' : 'none',
                                  boxShadow: isHovered ? `0 6px 16px ${item.color}44` : `0 2px 6px ${item.color}11`,
                                  opacity: hoveredBar !== null && !isHovered ? 0.6 : 1,
                                  cursor: 'pointer'
                                }}
                                onMouseEnter={() => setHoveredBar(idx)}
                                onMouseLeave={() => setHoveredBar(null)}
                              ></div>
                              <span style={{ fontSize: '10px', color: 'var(--text-light)', marginTop: '8px', textAlign: 'center', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                {item.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                <div className="upload-card">
                  <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px' }}>Students Flagged For Attention</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {students
                        .filter(s => {
                          const avg = getAverageScore(s.scores);
                          const fails = getFailCount(s.scores);
                          return getRiskLevel(s.attendance, avg, fails) === 'High' || s.attendance < 78;
                        })
                        .map(s => (
                          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: 'var(--bg-color)', borderRadius: '6px', fontSize: '12px' }}>
                            <strong style={{ color: '#ef4444' }}>{s.name} ({s.roll})</strong>
                            <span>Att: {s.attendance}% | CIA Avg: {getAverageScore(s.scores)}%</span>
                          </div>
                        ))
                      }
                    </div>
                  </div>
                </div>

                <div className="upload-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                    <Sparkles size={18} style={{ color: '#0d9488' }} />
                    <h3 style={{ fontSize: '15px', fontWeight: 700 }}>AI Executive Brief</h3>
                  </div>
                  {aiAnalysisResult ? (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                      {aiAnalysisResult}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-light)' }}>
                      <HelpCircle size={32} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                      <p style={{ fontSize: '12px' }}>No analysis brief compiled yet. Click <strong>Refresh Analysis</strong> in the header to synthesize live class stats.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}


          {/* TAB CONTENT: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="tab-pane animate-fade">
              <div className="section-title">
                <h2>Advisor Parameter Configuration</h2>
                <p>Adjust thresholds and evaluation weightages used by the AI risk classification models.</p>
              </div>

              <div className="upload-container-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                <div className="upload-card">
                  <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px' }}>Evaluation Split Settings</h3>
                  <div className="form-group">
                    <label className="form-label">Theory Exam Max Cap (/80)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={theoryMaxMarks} 
                      onChange={(e) => setTheoryMaxMarks(Number(e.target.value) || 80)} 
                    />
                    <small style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px', display: 'block' }}>
                      Base theory score maximum limit.
                    </small>
                  </div>
                  <div className="form-group" style={{ marginTop: '12px' }}>
                    <label className="form-label">Internals Weightage Cap (/20)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={internalsMaxMarks} 
                      onChange={(e) => setInternalsMaxMarks(Number(e.target.value) || 20)} 
                    />
                    <small style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px', display: 'block' }}>
                      Assessment / assignment marks conversion limit.
                    </small>
                  </div>
                </div>

                <div className="upload-card">
                  <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px' }}>Attendance Warning Thresholds</h3>
                  <div className="form-group">
                    <label className="form-label">Critical Attendance Level (%)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={criticalAttendanceThreshold} 
                      onChange={(e) => setCriticalAttendanceThreshold(Number(e.target.value) || 75)} 
                    />
                  </div>
                  <div className="form-group" style={{ marginTop: '12px' }}>
                    <label className="form-label">Warning Threshold (%)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={warningAttendanceThreshold} 
                      onChange={(e) => setWarningAttendanceThreshold(Number(e.target.value) || 85)} 
                    />
                  </div>
                </div>

                <div className="upload-card">
                  <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px' }}>Performance Fail Levels</h3>
                  <div className="form-group">
                    <label className="form-label">End Sem Theory Pass Mark Threshold (/80)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={theoryPassMarkThreshold} 
                      onChange={(e) => setTheoryPassMarkThreshold(Number(e.target.value) || 40)} 
                    />
                    <small style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px', display: 'block' }}>
                      Minimum required theory score out of 80 to pass.
                    </small>
                  </div>
                  <div className="form-group" style={{ marginTop: '12px' }}>
                    <label className="form-label">Overall Pass Mark Threshold (/100)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={passMarkThreshold} 
                      onChange={(e) => setPassMarkThreshold(Number(e.target.value) || 50)} 
                    />
                  </div>
                  <div className="form-group" style={{ marginTop: '12px' }}>
                    <label className="form-label">Medium Risk Marks Threshold (%)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={mediumRiskThreshold} 
                      onChange={(e) => setMediumRiskThreshold(Number(e.target.value) || 60)} 
                    />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button 
                  className="btn btn-primary" 
                  onClick={() => { setAttendanceToast('Advisor thresholds updated! Student risk classifications recalculated.'); setTimeout(() => setAttendanceToast(''), 4000); }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
                >
                  <Sparkles size={16} /> Save Configuration &amp; Recalculate Risks
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Student Profile Details Side Drawer */}
      {selectedStudent && (
        <>
          <div className="panel-overlay" onClick={() => { setSelectedStudent(null); setIsEditing(false); }} />
          <div
            className="animate-fade"
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              width: '420px',
              height: '100vh',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              borderLeft: '1px solid var(--border-default)',
              boxShadow: '-6px 0 24px rgba(0,0,0,0.18)',
              zIndex: 100,
              padding: '24px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Student Profile Details</h3>
              <button type="button" style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => { setSelectedStudent(null); setIsEditing(false); }}>
                <X size={20} />
              </button>
            </div>

          {!isEditing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#f1f5f9', color: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '18px' }}>
                  {selectedStudent.name.charAt(0)}
                </div>
                <div>
                  <h4 style={{ fontSize: '15px', fontWeight: 700 }}>{selectedStudent.name}</h4>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Roll: {selectedStudent.roll}</span>
                </div>
              </div>

              {/* Stats Card */}
              <div className="upload-card" style={{ padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Attendance</span>
                  <strong style={{ fontSize: '15px' }}>{selectedStudent.attendance}%</strong>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>End Sem Marks Average</span>
                  <strong style={{ fontSize: '15px' }}>{getAverageScore(selectedStudent.scores)}%</strong>
                </div>
              </div>

              {/* Intervention Status Action */}
              <div style={{ padding: '12px 14px', borderRadius: '8px', background: '#f8fafc', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Intervention Status</div>
                  <div style={{ fontSize: '12px', color: completedInterventions[selectedStudent.roll] ? '#059669' : '#dc2626', fontWeight: 600, marginTop: '2px' }}>
                    {completedInterventions[selectedStudent.roll] ? '✓ Action Plan Completed' : '⚡ Intervention Pending'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '5px 10px',
                    backgroundColor: completedInterventions[selectedStudent.roll] ? '#e2e8f0' : '#0d9488',
                    color: completedInterventions[selectedStudent.roll] ? '#334155' : '#ffffff'
                  }}
                  onClick={() => setCompletedInterventions(prev => ({ ...prev, [selectedStudent.roll]: !prev[selectedStudent.roll] }))}
                >
                  {completedInterventions[selectedStudent.roll] ? 'Mark Incomplete' : 'Mark Completed'}
                </button>
              </div>

              {/* Subjects breakdown */}
              <div>
                <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>Subject Marks (End Sem Breakdown)</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    { key: 'computer', label: 'Computer Networks' },
                    { key: 'fullStack', label: 'Full Stack Development' },
                    { key: 'operatingSystems', label: 'Operating Systems' },
                    { key: 'probabilityAndStatistics', label: 'Probability & Statistics' },
                    { key: 'signalsAndSystems', label: 'Signals & Systems' }
                  ].map((sub, idx) => {
                    const theoryVal = selectedStudent.scores[sub.key];
                    const studentGrades = (cskg?.grades && cskg.grades[selectedStudent.roll]) || {};
                    let agent7Score20 = 0;
                    Object.entries(studentGrades).forEach(([asgId, gData]) => {
                      const rubric = (cskg?.rubrics || {})[asgId];
                      const title = (rubric?.title || gData?.title || asgId).toLowerCase();
                      let tKey = rubric?.subjectKey || gData?.subjectKey || null;
                      if (!tKey) {
                        if (title.includes('operating') || title.includes('os')) tKey = 'operatingSystems';
                        else if (title.includes('fullstack') || title.includes('web') || title.includes('dev')) tKey = 'fullStack';
                        else if (title.includes('statistic') || title.includes('math') || title.includes('probability')) tKey = 'probabilityAndStatistics';
                        else if (title.includes('signal') || title.includes('circuit')) tKey = 'signalsAndSystems';
                        else if (title.includes('network') || title.includes('data') || title.includes('computer')) tKey = 'computer';
                      }
                      if (tKey === sub.key && gData?.maxMarks) {
                        agent7Score20 = Math.min(internalsMaxMarks, Math.round((gData.totalMarks / gData.maxMarks) * internalsMaxMarks));
                      }
                    });
                    const totalVal = Math.min(100, theoryVal + agent7Score20);
                    // Pass Criteria: Theory must be >= theoryPassMarkThreshold (40/80) AND Total must be >= passMarkThreshold (50/100)
                    const isFailed = theoryVal < theoryPassMarkThreshold || totalVal < passMarkThreshold;

                    return (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{sub.label}</span>
                          <strong style={{ color: isFailed ? '#ef4444' : 'inherit' }}>{totalVal}/100 {isFailed && '(Fail)'}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-light)', paddingLeft: '8px' }}>
                          <span style={{ color: theoryVal < theoryPassMarkThreshold ? '#ef4444' : 'inherit' }}>
                            Theory: <strong>{theoryVal}/{theoryMaxMarks}</strong> {theoryVal < theoryPassMarkThreshold && '(Below 40)'}
                          </span>
                          <span>+ Internals: <strong style={{ color: 'var(--primary-color)' }}>{agent7Score20}/{internalsMaxMarks}</strong></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Strong & Weak Subjects */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Strong Subjects</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--success-color)' }}>
                    {Object.entries(selectedStudent.scores).filter(([_, v]) => v >= 80).map(([k]) => k.toUpperCase().slice(0, 4)).join(', ') || 'None'}
                  </span>
                </div>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-light)', display: 'block' }}>Weak Subjects</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--danger-color)' }}>
                    {Object.entries(selectedStudent.scores).filter(([_, v]) => v < 50).map(([k]) => k.toUpperCase().slice(0, 4)).join(', ') || 'None'}
                  </span>
                </div>
              </div>

              {/* Recent Activity */}
              <div>
                <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>Recent Activity Log</h4>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px', background: '#f8fafc', padding: '10px', borderRadius: '6px' }}>
                  <span>- Marked {selectedStudent.todayStatus} in attendance roster today.</span>
                  <span>- Registered average grades of {getAverageScore(selectedStudent.scores)}% in End Sem examinations.</span>
                </div>
              </div>

              {/* AI Summary */}
              <div style={{ backgroundColor: 'var(--primary-light)', padding: '14px', borderRadius: '8px', border: '1px solid var(--primary-border)', marginBottom: '8px' }}>
                <strong style={{ fontSize: '12px', color: 'var(--primary-color)', display: 'block' }}>💡 AI Roster Summary</strong>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.4, marginBottom: 0 }}>
                  {getRiskLevel(selectedStudent.attendance, getAverageScore(selectedStudent.scores), getFailCount(selectedStudent.scores)) === 'High' 
                    ? `Student exhibits high risk of dropout due to academic and attendance failure. Immediate remedial action is recommended.`
                    : getRiskLevel(selectedStudent.attendance, getAverageScore(selectedStudent.scores), getFailCount(selectedStudent.scores)) === 'Medium'
                    ? `Student has mild risk parameters. Recommending regular quiz tutoring sessions.`
                    : `Student registers consistent progress with no warning signs detected. Keep monitoring.`
                  }
                </p>
              </div>

              {/* Advisor & AI Suggestions Section */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', margin: 0 }}>Advisor Suggestions</h4>
                  {!selectedStudent.aiSuggestions && !isGeneratingSuggestions && (
                    <button
                      type="button"
                      className="btn"
                      style={{ fontSize: '10px', padding: '3px 8px', color: '#0d9488', border: '1px solid #ccfbf1', backgroundColor: '#f0fdfa', borderRadius: '4px', cursor: 'pointer' }}
                      onClick={() => handleGenerateSuggestions(selectedStudent)}
                    >
                      🪄 Generate AI Suggestions
                    </button>
                  )}
                </div>

                {/* Manual suggestions */}
                {selectedStudent.suggestions ? (
                  <div style={{ padding: '10px', backgroundColor: '#fffbeb', borderRadius: '6px', border: '1px solid #fef3c7', fontSize: '11px', color: 'var(--text-main)' }}>
                    <strong>✍️ Advisor Note:</strong>
                    <p style={{ marginTop: '2px', lineHeight: 1.4, marginBottom: 0 }}>{selectedStudent.suggestions}</p>
                  </div>
                ) : (
                  <p style={{ fontSize: '11px', color: 'var(--text-light)', fontStyle: 'italic', margin: 0 }}>No manual advisor comments entered.</p>
                )}

                {/* AI Suggestions display */}
                {isGeneratingSuggestions ? (
                  <div style={{ padding: '10px', backgroundColor: '#f0fdfa', borderRadius: '6px', border: '1px solid #ccfbf1', fontSize: '11px', color: '#0d9488' }}>
                    <span className="animate-pulse">Generating personalized advice...</span>
                  </div>
                ) : selectedStudent.aiSuggestions ? (
                  <div style={{ padding: '10px', backgroundColor: '#f0fdfa', borderRadius: '6px', border: '1px solid #ccfbf1', fontSize: '11px', color: 'var(--text-main)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <strong style={{ color: '#0d9488' }}>✨ AI-Generated Tips:</strong>
                      <button
                        type="button"
                        style={{ border: 'none', background: 'transparent', color: '#0d9488', fontSize: '9px', cursor: 'pointer', padding: 0 }}
                        onClick={() => handleGenerateSuggestions(selectedStudent)}
                      >
                        Regenerate
                      </button>
                    </div>
                    <div style={{ lineHeight: 1.4 }} dangerouslySetInnerHTML={{ __html: selectedStudent.aiSuggestions.replace(/\n/g, '<br/>') }} />
                  </div>
                ) : null}
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => handleStartEdit(selectedStudent)}>
                  <span>Edit Record</span>
                </button>
                <button type="button" className="btn btn-primary" style={{ flex: 1, backgroundColor: '#0d9488' }} onClick={() => setSelectedStudent(null)}>
                  <span>Close Drawer</span>
                </button>
              </div>
            </div>
          ) : (
            /* MANUAL EDITING FORM */
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
              <div style={{ padding: '12px', backgroundColor: '#f0fdfa', borderRadius: '8px', border: '1px solid #ccfbf1', fontSize: '11px', color: '#0d9488', marginBottom: '6px' }}>
                <strong>✏️ {selectedStudent.isNew ? 'Add New Student' : 'Editing Mode'}</strong>
                <p>{selectedStudent.isNew ? 'Configure new student details and CIA scores.' : 'Modify scores and attendance. The AI risk predictor and suggestions will update immediately upon saving.'}</p>
              </div>

              {selectedStudent.isNew && (
                <>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={selectedStudent.name} 
                      onChange={(e) => setSelectedStudent(prev => ({ ...prev, name: e.target.value }))} 
                      placeholder="e.g. DINESH S"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Roll Number</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={selectedStudent.roll} 
                      onChange={(e) => setSelectedStudent(prev => ({ ...prev, roll: e.target.value }))} 
                      placeholder="e.g. 24CC015"
                      required
                    />
                  </div>
                </>
              )}
              
              <div className="form-group">
                <label className="form-label">Attendance (%)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-control" 
                  value={editAttendance} 
                  onChange={(e) => setEditAttendance(e.target.value)} 
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Today's Attendance Status</label>
                <select className="form-control" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Advisor Suggestions / Notes</label>
                <textarea
                  className="form-control"
                  style={{ height: '70px', fontSize: '12px', resize: 'none', padding: '10px' }}
                  placeholder="Enter manual comments, counseling suggestions, or intervention notes..."
                  value={editSuggestions}
                  onChange={(e) => setEditSuggestions(e.target.value)}
                />
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>Subject CIA-3 Scores</h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Computer Networks:</span>
                    <input type="number" className="form-control" style={{ width: '80px', height: '32px' }} value={editComputer} onChange={(e) => setEditComputer(e.target.value)} min="0" max="100" />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Full Stack:</span>
                    <input type="number" className="form-control" style={{ width: '80px', height: '32px' }} value={editFullStack} onChange={(e) => setEditFullStack(e.target.value)} min="0" max="100" />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Operating Systems:</span>
                    <input type="number" className="form-control" style={{ width: '80px', height: '32px' }} value={editOperatingSystems} onChange={(e) => setEditOperatingSystems(e.target.value)} min="0" max="100" />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Probability & Stats:</span>
                    <input type="number" className="form-control" style={{ width: '80px', height: '32px' }} value={editProbability} onChange={(e) => setEditProbability(e.target.value)} min="0" max="100" />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Signals & Systems:</span>
                    <input type="number" className="form-control" style={{ width: '80px', height: '32px' }} value={editSignals} onChange={(e) => setEditSignals(e.target.value)} min="0" max="100" />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setIsEditing(false)}>
                  <span>Cancel</span>
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, backgroundColor: '#0d9488' }}>
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          )}
        </div>
        </>
      )}
    </div>
  );
}
