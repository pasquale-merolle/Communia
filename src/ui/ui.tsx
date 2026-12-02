import { Link, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, type TextInputProps } from 'react-native';

import { styles } from '@/src/ui/theme';

export function Page({ children }: { children: ReactNode }) {
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 64 }} keyboardShouldPersistTaps="handled">
        <View style={styles.page}>{children}</View>
      </ScrollView>
    </View>
  );
}

export function Brand() {
  return (
    <View>
      <Text accessibilityRole="header" style={styles.brand}>
        Communia
      </Text>
      <Text style={styles.place}>Ca Bortolani · Valsamoggia</Text>
    </View>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary';
}) {
  const primary = kind === 'primary';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={primary ? styles.primary : styles.secondary}>
      <Text style={primary ? styles.primaryText : styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

export function TextLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href as Href} style={styles.textLink}>
      {children}
    </Link>
  );
}

export function Field({
  label,
  hint,
  multiline,
  ...props
}: { label: string; hint?: string } & TextInputProps) {
  const [focus, setFocus] = useState(false);
  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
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
        placeholderTextColor="#5C5346"
        accessibilityLabel={label}
        style={[styles.input, multiline ? { minHeight: 120, textAlignVertical: 'top' } : null, focus ? styles.inputOn : null]}
      />
    </View>
  );
}

export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <View accessibilityRole="radiogroup">
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.choiceRow}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(option.value)}
              style={[styles.choice, selected ? styles.choiceOn : null]}
            >
              <Text style={[styles.choiceText, selected ? styles.choiceTextOn : null]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Note({ children }: { children: string }) {
  return <Text style={styles.error}>{children}</Text>;
}
