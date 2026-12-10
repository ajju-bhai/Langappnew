/**
 * v1 lesson ids -> v2 lesson ids, for the lessons that were carried over into the new level files.
 * Used by the state migration so existing learners keep their stars.
 */
export const LEGACY_LESSON_IDS: Readonly<Record<string, string>> = {
  'ek.u1.l1': 'en-kids.k1.u1.l1',
  'ek.u1.l2': 'en-kids.k1.u1.l2',
  'ek.u1.l3': 'en-kids.k1.u1.l3',
  'ek.u2.l1': 'en-kids.k2.u1.l1',
  'ek.u2.l2': 'en-kids.k2.u1.l2',
  'ek.u2.l3': 'en-kids.k2.u1.l3',
  'ek.u3.l1': 'en-kids.k3.u1.l1',
  'ek.u3.l2': 'en-kids.k3.u1.l2',
  'ek.u3.l3': 'en-kids.k3.u1.l3',
  'ek.u4.l1': 'en-kids.k4.u1.l1',
  'ek.u4.l2': 'en-kids.k4.u1.l2',
  'ea.u1.l1': 'en-adult.a1.u1.l1',
  'ea.u1.l2': 'en-adult.a1.u1.l2',
  'ea.u2.l1': 'en-adult.a1.u2.l1',
  'ea.u2.l2': 'en-adult.a1.u2.l2',
  'ea.u3.l1': 'en-adult.a1.u3.l1',
  'ea.u3.l2': 'en-adult.a1.u3.l2',
  'ea.u4.l1': 'en-adult.a2.u1.l1',
  'ea.u4.l2': 'en-adult.a2.u1.l2',
};

/** v1 course ids -> v2 course ids (teen learners used the adult course). */
export const LEGACY_COURSE_IDS: Readonly<Record<string, { adult?: string; teen?: string; kids?: string }>> = {
  'en-adult': { adult: 'en-adult', teen: 'en-teen' },
  'en-kids': { kids: 'en-kids' },
};
