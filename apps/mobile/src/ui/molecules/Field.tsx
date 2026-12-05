import { View, type TextInputProps } from 'react-native';

import { FieldBox } from '@/src/ui/atoms/FieldBox';
import { Label } from '@/src/ui/atoms/Label';
import { Meta } from '@/src/ui/atoms/Meta';
import { Note } from '@/src/ui/atoms/Note';

export function Field({
  label,
  hint,
  error,
  multiline,
  ...props
}: { label: string; hint?: string; error?: string } & Omit<TextInputProps, 'accessibilityLabel'>) {
  return (
    <View>
      <Label>{label}</Label>
      {hint ? <Meta>{hint}</Meta> : null}
      <FieldBox {...props} multiline={multiline} accessibilityLabel={label} />
      {error ? <Note>{error}</Note> : null}
    </View>
  );
}
