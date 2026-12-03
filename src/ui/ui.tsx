import { Link, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, type TextInputProps } from 'react-native';

import { classes } from '@/src/ui/classes';
import { theme } from '@/src/ui/theme';

export function PhoneFrame({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <View className="flex-1 bg-olive/20">
      <View className="w-full max-w-[430px] flex-1 self-center overflow-hidden bg-linen">
        {children}
        {footer}
      </View>
    </View>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <PhoneFrame>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-16 pt-7"
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </PhoneFrame>
  );
}

export function Brand() {
  return (
    <View>
      <Text accessibilityRole="header" className="font-display text-3xl leading-9 text-leafInk">
        Communia
      </Text>
      <View className="mb-2 flex-row items-center gap-2">
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="h-3.5 w-3.5 rounded-full bg-goldenrod"
        />
        <Text className="font-sans text-lg leading-6 text-bark">Ca Bortolani · Valsamoggia</Text>
      </View>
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
    <Pressable
      accessibilityRole="button"
      testID={primary ? 'organic-button' : 'organic-button-outline'}
      onPress={onPress}
      className={`group mb-3 min-h-12 self-start justify-center rounded-full px-8 py-4 active:scale-[0.98] ${
        primary
          ? 'bg-forest shadow-lg shadow-forest/30 hover:bg-leafText active:bg-leafText'
          : 'border-2 border-leafText bg-transparent hover:bg-leafText active:bg-leafText'
      }`}
    >
      <Text
        testID="organic-button-label"
        className={`font-sans text-[19px] font-bold leading-6 ${
          primary ? 'text-white' : 'text-leafText group-hover:text-white group-active:text-white'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function TextLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href as Href} className={classes.textLink}>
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
      <Text className={classes.fieldLabel}>{label}</Text>
      {hint ? <Text className={classes.hint}>{hint}</Text> : null}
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
        placeholderTextColor={theme.bark}
        accessibilityLabel={label}
        textAlignVertical={multiline ? 'top' : 'center'}
        className={`${classes.input} ${multiline ? 'min-h-[120px]' : ''} ${focus ? 'border-leafInk' : ''}`}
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
      <Text className={classes.fieldLabel}>{label}</Text>
      <View className={classes.choiceRow}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(option.value)}
              className={`${classes.choice} ${selected ? classes.choiceOn : ''}`}
            >
              <Text className={`${classes.choiceText} ${selected ? classes.choiceTextOn : ''}`}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Note({ children }: { children: string }) {
  return <Text className="mb-3 rounded-2xl bg-note p-3 font-sans text-lg leading-6 text-leafInk">{children}</Text>;
}
