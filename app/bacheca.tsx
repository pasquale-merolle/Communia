import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance } from '@/src/domain/format';
import { categories, categoryLabel, kindLabel, kinds } from '@/src/domain/labels';
import type { Category, Kind } from '@/src/domain/types';
import { Shell } from '@/src/ui/Shell';
import { styles } from '@/src/ui/theme';
import { Button, TextLink } from '@/src/ui/ui';

export default function BachecaScreen() {
  return (
    <Shell>
      <Bacheca />
    </Shell>
  );
}

function Bacheca() {
  const { board, me } = useCommunity();
  const router = useRouter();
  const params = useLocalSearchParams<{ cerca?: string }>();
  const initial = typeof params.cerca === 'string' ? params.cerca : '';
  const [query, setQuery] = useState(initial);
  const [category, setCategory] = useState<Category | 'tutti'>('tutti');
  const [kind, setKind] = useState<Kind | 'tutti'>('tutti');

  const notices = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return board.notices
      .filter((notice) => (category === 'tutti' ? true : notice.category === category))
      .filter((notice) => (kind === 'tutti' ? true : notice.kind === kind))
      .filter((notice) => {
        if (!needle) return true;
        const author = board.people.find((person) => person.id === notice.authorId);
        const haystack = [notice.title, notice.body, author?.name, author?.place, categoryLabel[notice.category], kindLabel[notice.kind]]
          .join(' ')
          .toLowerCase();
        return haystack.includes(needle);
      })
      .sort((a, b) => (a.at < b.at ? 1 : -1));
  }, [board.notices, board.people, category, kind, query]);

  if (!me) return null;

  return (
    <View>
      <Text accessibilityRole="header" style={styles.h1}>
        Bacheca
      </Text>
      <Text style={styles.metric}>{notices.length}</Text>
      <Text style={styles.metricWord}>annunci, con i filtri di adesso</Text>
      <Text style={styles.lead}>
        Cibo, lavoro, competenze, passaggi, attrezzi, musica e compagnia. Ogni annuncio è un dono, uno scambio, un prestito o un’ora della banca del tempo.
      </Text>
      <TextLink href="/scambio-concluso">{`${board.exchanges.length} scambi conclusi nella comunità`}</TextLink>
      <Button label="Metti un annuncio" onPress={() => router.push('/nuovo')} />
      <Text style={styles.fieldLabel}>Cerca</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        accessibilityLabel="Cerca annuncio, nome o paese"
        placeholder="Annuncio, nome o paese"
        placeholderTextColor="#5C5346"
        style={styles.input}
      />
      <Filter
        label="Categoria"
        value={category}
        options={[{ value: 'tutti', label: 'Tutte' }, ...categories.map((item) => ({ value: item, label: categoryLabel[item] }))]}
        onChange={setCategory}
      />
      <Filter
        label="Tipo"
        value={kind}
        options={[{ value: 'tutti', label: 'Tutti i tipi' }, ...kinds.map((item) => ({ value: item, label: kindLabel[item] }))]}
        onChange={setKind}
      />
      {notices.length === 0 ? <Text style={styles.body}>Nessun annuncio con questi filtri.</Text> : null}
      {notices.map((notice) => {
        const author = board.people.find((person) => person.id === notice.authorId);
        const mine = asPoint(me);
        const theirs = author ? asPoint(author) : null;
        const distance = !author ? 'punto non messo' : author.id === me.id ? 'sei tu' : mine && theirs ? formatDistance(distanceKm(mine, theirs)) : 'punto non messo';
        return (
          <Pressable
            key={notice.id}
            accessibilityRole="link"
            onPress={() => router.push(`/annuncio/${notice.id}`)}
            style={styles.card}
          >
            <Text style={styles.meta}>
              {categoryLabel[notice.category]} · {kindLabel[notice.kind]} · {notice.intent === 'offro' ? 'Offro' : 'Cerco'}
            </Text>
            <Text style={styles.cardTitle}>{notice.title}</Text>
            <Text style={styles.body}>{notice.body}</Text>
            <Text style={styles.muted}>
              {author?.name ?? 'Qualcuno'} · {author?.place ?? ''} · {distance}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Filter<T extends string>({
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
