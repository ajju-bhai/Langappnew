import { Redirect } from 'expo-router';

/** The Grown-ups tab never shows this screen: its tab press opens the parent gate. Deep links land on the gate too. */
export default function GrownUpsTab() {
  return <Redirect href="/kids/parent/gate" />;
}
