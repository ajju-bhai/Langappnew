import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { hasParentAccess, revokeParentAccess } from './parentSession';

/**
 * Call at the top of every grown-up screen. If the gate was not passed in the last ten minutes the child is sent to the
 * gate. Returns false while the redirect happens, so the screen can render nothing.
 */
export function useRequireParent(): boolean {
  const router = useRouter();
  const open = hasParentAccess();
  useFocusEffect(
    useCallback(() => {
      if (!hasParentAccess()) router.replace('/kids/parent/gate');
    }, [router]),
  );
  return open;
}

/** Leave the grown-up area for the child's home and close the gate again. */
export function useLeaveParentArea(): () => void {
  const router = useRouter();
  return useCallback(() => {
    revokeParentAccess();
    router.replace('/kids');
  }, [router]);
}
