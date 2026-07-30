/**
 * TeachSphere AI -- Central Event Bus
 * Lightweight pub/sub singleton.
 * Agents publish events here; the Coordinator subscribes and routes them.
 * No direct agent-to-agent imports ever.
 */

const listeners = {};
const anyListeners = [];
const eventHistory = [];

export const EventBus = {
  on(event, cb) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(cb);
  },

  off(event, cb) {
    if (listeners[event]) {
      listeners[event] = listeners[event].filter(l => l !== cb);
    }
  },

  onAny(cb) {
    anyListeners.push(cb);
  },

  offAny(cb) {
    const idx = anyListeners.indexOf(cb);
    if (idx !== -1) anyListeners.splice(idx, 1);
  },

  getHistory() {
    return eventHistory;
  },

  emit(event, payload) {
    const envelope = { type: event, payload, timestamp: new Date().toISOString() };
    eventHistory.unshift(envelope);
    if (eventHistory.length > 200) eventHistory.pop();

    console.log('[TeachSphere EventBus] 📡 ' + event, payload);
    const subs = listeners[event] || [];
    subs.forEach(l => {
      try { l(envelope); }
      catch (err) { console.error('[EventBus] Error in handler for "' + event + '":', err); }
    });

    anyListeners.forEach(l => {
      try { l(envelope); }
      catch (err) { console.error('[EventBus] Error in wildcard handler:', err); }
    });
  }
};

/** Event name constants -- single source of truth */
export const EVENTS = {
  SYLLABUS_UPLOADED:        'SYLLABUS_UPLOADED',
  RUBRIC_GENERATED:         'RUBRIC_GENERATED',
  GRADE_POSTED:             'GRADE_POSTED',
  STUDENT_FLAGGED_AT_RISK:  'STUDENT_FLAGGED_AT_RISK',
  STUDENT_RISK_CLEARED:     'STUDENT_RISK_CLEARED',
  STUDENTS_SYNCED:          'STUDENTS_SYNCED',
  INTERVENTION_GENERATED:   'INTERVENTION_GENERATED',
};
