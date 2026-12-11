/** Remembers that the "Who's learning?" picker was already offered during this app launch. */
let offered = false;

/** True once per app launch when more than one learner shares the phone. */
export function takeLaunchPicker(learnerCount: number): boolean {
  if (offered || learnerCount < 2) return false;
  offered = true;
  return true;
}

/** Call when a learner is chosen from anywhere, so '/' goes straight in afterwards. */
export function markPickerHandled(): void {
  offered = true;
}
