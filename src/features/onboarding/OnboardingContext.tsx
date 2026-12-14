import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { courseFor, type AgeTrack, type GoalTag, type Parental, type UserProfile } from '@/core';
import { ThemeProvider } from '@/design/theme';
import { useProfiles } from '@/state/hooks';
import { avatarChoices, cleanName, DEFAULT_MINUTES, onboardingParentalDefaults, WHO_OPTIONS, type LearnLang } from './logic/options';

export interface OnboardingDraft {
  track: AgeTrack | null;
  /** Language to learn. */
  lang: LearnLang;
  name: string;
  avatar: string;
  goal: GoalTag;
  minutes: number;
  parental: Parental;
}

interface OnboardingValue {
  draft: OnboardingDraft;
  set: (patch: Partial<OnboardingDraft>) => void;
  /** Id of the profile created by `commit` (null before the first commit). */
  profileId: string | null;
  /** Creates the profile (or updates it when the learner came back and changed something). */
  commit: () => UserProfile | null;
}

const Ctx = createContext<OnboardingValue | null>(null);

export function useOnboarding(): OnboardingValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return v;
}

const INITIAL: OnboardingDraft = { track: null, lang: 'en', name: '', avatar: '', goal: 'everyday', minutes: DEFAULT_MINUTES, parental: onboardingParentalDefaults() };

/** Holds the answers of the onboarding screens and themes them with the chosen learner's track. */
export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const { addProfile, updateProfile } = useProfiles();
  const [draft, setDraft] = useState<OnboardingDraft>(INITIAL);
  const [profileId, setProfileId] = useState<string | null>(null);

  const set = useCallback((patch: Partial<OnboardingDraft>) => {
    setDraft((d) => {
      const next = { ...d, ...patch };
      // Changing who is learning invalidates the avatar (the picture sets differ).
      if (patch.track && patch.track !== d.track) next.avatar = avatarChoices(patch.track)[0]?.glyph ?? '';
      return next;
    });
  }, []);

  const commit = useCallback((): UserProfile | null => {
    if (!draft.track) return null;
    const option = WHO_OPTIONS.find((o) => o.track === draft.track)!;
    const course = courseFor(draft.track, draft.lang);
    if (!course) return null;
    const kids = draft.track === 'kids';
    const fields = {
      name: cleanName(draft.name) || (kids ? 'Explorer' : 'Learner'),
      track: draft.track,
      ageBand: option.ageBand,
      courseId: course.id,
      goal: kids ? undefined : draft.goal,
      dailyMinutes: kids ? undefined : draft.minutes,
      avatar: draft.avatar || (avatarChoices(draft.track)[0]?.glyph ?? 'initial'),
      parental: kids ? draft.parental : undefined,
    };
    if (profileId) {
      updateProfile(profileId, fields);
      return null;
    }
    const created = addProfile(fields, true);
    setProfileId(created.id);
    return created;
  }, [addProfile, draft, profileId, updateProfile]);

  const value = useMemo(() => ({ draft, set, profileId, commit }), [draft, set, profileId, commit]);
  return (
    <Ctx.Provider value={value}>
      <ThemeProvider track={draft.track ?? 'adult'} lang={draft.lang}>{children}</ThemeProvider>
    </Ctx.Provider>
  );
}
