/**
 * TeachSphere AI -- Course & Student Knowledge Graph (CSKG)
 * Single in-memory source of truth shared across all agents.
 */

export const createInitialCSKG = () => ({
  /**
   * Populated by Study Planner on syllabus upload.
   * { subject, modules: [{title, topics}], weeklyPlan: [{week,title,desc}], uploadedAt }
   */
  syllabus: null,

  /**
   * Populated by Classroom Assistant on rubric/assignment generation,
   * or pre-seeded with Agent 4 subject rubrics.
   * { [assignmentId]: { id, title, subjectKey, criteria:[{name,maxMarks,description}], generatedAt } }
   */
  rubrics: {
    'rubric-computer': {
      id: 'rubric-computer',
      title: 'Computer Networks — Assignment',
      subjectKey: 'computer',
      criteria: [
        { name: 'OSI & TCP/IP Model Layers', maxMarks: 25, description: 'Clear understanding of network protocol layers and packet encapsulation.' },
        { name: 'Routing & Network Protocols', maxMarks: 25, description: 'Analysis of IP addressing, subnetting, and routing algorithms (OSPF/BGP).' },
        { name: 'Socket Programming & Data Flow', maxMarks: 25, description: 'Implementation of TCP/UDP client-server sockets and flow control.' },
        { name: 'Network Security & Performance', maxMarks: 25, description: 'Evaluation of throughput, latency, packet loss, and encryption (TLS/SSL).' }
      ],
      generatedAt: new Date().toISOString()
    },
    'rubric-fullstack': {
      id: 'rubric-fullstack',
      title: 'Full Stack Web Development — Project Evaluation',
      subjectKey: 'fullStack',
      criteria: [
        { name: 'Frontend UI & Layout Design', maxMarks: 25, description: 'Clean, responsive UI with sound UX principles.' },
        { name: 'Backend API & Route Implementation', maxMarks: 25, description: 'RESTful API structure, status codes, and error handling.' },
        { name: 'Database Schema & Integration', maxMarks: 25, description: 'Proper relational/document schema and query efficiency.' },
        { name: 'Code Architecture & Security', maxMarks: 25, description: 'Modular code separation and basic auth/security practices.' }
      ],
      generatedAt: new Date().toISOString()
    },
    'rubric-operatingsystems': {
      id: 'rubric-operatingsystems',
      title: 'Operating Systems — Lab & Scheduling Report',
      subjectKey: 'operatingSystems',
      criteria: [
        { name: 'OS Concepts & Theory', maxMarks: 25, description: 'Understanding of processes, threads, and CPU scheduling.' },
        { name: 'Memory & Concurrency Analysis', maxMarks: 25, description: 'Explains deadlock prevention, paging, and synchronization.' },
        { name: 'System Calls & Implementation', maxMarks: 25, description: 'Correct usage and description of OS primitives and system calls.' },
        { name: 'Performance Benchmarking', maxMarks: 25, description: 'Accurate execution metrics, Gantt charts, and conclusions.' }
      ],
      generatedAt: new Date().toISOString()
    },
    'rubric-probability': {
      id: 'rubric-probability',
      title: 'Probability & Statistics — Analytical Assessment',
      subjectKey: 'probabilityAndStatistics',
      criteria: [
        { name: 'Problem Formulation & Axioms', maxMarks: 25, description: 'Correct application of probability definitions and theorems.' },
        { name: 'Statistical Calculations & Proofs', maxMarks: 25, description: 'Step-by-step mathematical computations without errors.' },
        { name: 'Distribution & Variance Analysis', maxMarks: 25, description: 'Identification of discrete/continuous random variables.' },
        { name: 'Data Interpretation & Conclusions', maxMarks: 25, description: 'Clear insights derived from statistical models.' }
      ],
      generatedAt: new Date().toISOString()
    },
    'rubric-signals': {
      id: 'rubric-signals',
      title: 'Signals & Systems — Frequency & System Response',
      subjectKey: 'signalsAndSystems',
      criteria: [
        { name: 'Signal Analysis & Transforms', maxMarks: 25, description: 'Correct derivation of Fourier/Laplace/Z-transforms.' },
        { name: 'System Stability & LTI Analysis', maxMarks: 25, description: 'Accurate assessment of linear time-invariant systems.' },
        { name: 'Mathematical Modeling', maxMarks: 25, description: 'Clear differential/difference equation representations.' },
        { name: 'Simulation Plots & Results', maxMarks: 25, description: 'Accurate frequency response graphs and filter design.' }
      ],
      generatedAt: new Date().toISOString()
    }
  },

  /**
   * Written by Grading Engine; read by Attendance Advisor & Mentorship Agent.
   * { [studentRoll]: { [assignmentId]: { totalMarks, maxMarks, criteriaBreakdown, gradedAt } } }
   */
  grades: {},

  /** Pre-seeded full student roster from Attendance Advisor */
  students: [
    { roll: '24CC001', name: 'ADITHYAN R' },
    { roll: '24CC002', name: 'AISHWARYA A' },
    { roll: '24CC003', name: 'AISHWARYA S' },
    { roll: '24CC004', name: 'AKASH VIVIAN S' },
    { roll: '24CC005', name: 'ANGELIN SHARMELL E' },
    { roll: '24CC006', name: 'ASHWATHKRISHNAA P V' },
    { roll: '24CC007', name: 'BHARATH KUMAR K' },
    { roll: '24CC008', name: 'BOOPANA M' },
    { roll: '24CC009', name: 'DARSHAN A R' },
    { roll: '24CC010', name: 'DEEPIGA R S' },
    { roll: '24CC011', name: 'DEEPTHIKA B' },
    { roll: '24CC012', name: 'DHARSHINI K' },
    { roll: '24CC013', name: 'DHEEPAN CHAKRAVARTHI S' },
    { roll: '24CC014', name: 'DHEVAVARSHANA D K' },
    { roll: '24CC301', name: 'DHINESH KUMAR S' },
    { roll: '24CC015', name: 'DINESH S' },
    { roll: '24CC016', name: 'FESTO ERICK MAPUNDA' },
    { roll: '24CC019', name: 'HARINARAYAN S' },
    { roll: '24CC021', name: 'HARSHITHA V' },
    { roll: '24CC024', name: 'KABIL MUNISHWAR' },
    { roll: '24CC032', name: 'NEHA S' },
    { roll: '24CC033', name: 'NETHRA HARINI K' },
    { roll: '24CC039', name: 'PRATHEKSHA S' },
    { roll: '24CC040', name: 'PRIYADHARSHNI S' }
  ],

  /**
   * Rolls of students flagged as high-risk by Attendance Advisor.
   * [{ roll, name, reason, attendance, avgScore, flaggedAt }]
   */
  atRiskStudents: [],

  /**
   * Produced by Mentorship Agent.
   * { [studentRoll]: { studyPackage, feedbackLetter, generatedAt } }
   */
  interventions: {}
});
