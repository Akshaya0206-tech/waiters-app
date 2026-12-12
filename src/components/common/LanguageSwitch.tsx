import { languages } from '@/i18n';
import { usePreferencesStore } from '@/stores/preferencesStore';
import { SegmentedControl } from './SegmentedControl';

/** Each language is written in its own script, so anyone can find theirs. */
const options = languages.map(({ id, name }) => ({ id, label: name, language: id }));

export function LanguageSwitch() {
  const language = usePreferencesStore((state) => state.language);
  const setPreference = usePreferencesStore((state) => state.setPreference);
  return <SegmentedControl options={options} value={language} onChange={(next) => setPreference('language', next)} />;
}
