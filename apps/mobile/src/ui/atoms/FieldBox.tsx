import { useState } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

export function FieldBox({
  multiline,
  accessibilityLabel,
  ...props
}: TextInputProps & { accessibilityLabel: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput
      {...props}
      multiline={multiline}
      onFocus={(event) => {
        setFocus(true);
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocus(false);
        props.onBlur?.(event);
      }}
      placeholderTextColor="#8B4513"
      accessibilityLabel={accessibilityLabel}
      textAlignVertical={multiline ? 'top' : 'center'}
      className={`mb-3 min-h-12 rounded-2xl border bg-linen px-3.5 py-2.5 font-sans text-base leading-6 text-leafInk ${
        focus ? 'border-leafInk' : 'border-mist'
      } ${multiline ? 'min-h-[120px]' : ''}`}
    />
  );
}
