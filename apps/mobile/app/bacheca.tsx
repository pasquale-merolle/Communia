import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance } from '@/src/domain/format';
import { categories, categoryLabel, kindLabel, kinds } from '@/src/domain/labels';
import type { Category, Kind } from '@/src/domain/types';
import { Body, Button } from '@/src/ui/atoms';
import { ChoiceGroup, CompletedExchangesRow, Field } from '@/src/ui/molecules';
import { NoticeCard } from '@/src/ui/organisms';
import { AppTemplate } from '@/src/ui/templates';

export default function BachecaScreen() {
  return (
    <AppTemplate content="feed">
      <Bacheca />
    </AppTemplate>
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

  const filtersOn = category !== 'tutti' || kind !== 'tutti' || query.trim() !== '';
  const countLabel = notices.length === 1 ? '1 annuncio' : `${notices.length} annunci`;

  return (
    <View>
      <CompletedExchangesRow count={board.exchanges.length} />
      <View className="mb-3 flex-row flex-wrap items-center justify-between gap-3">
        <Text className="font-sans text-base font-semibold text-leafInk">{countLabel}</Text>
        <Button label="Inserisci un annuncio" onPress={() => router.push('/nuovo')} />
      </View>
      <Field
        label="Cerca"
        value={query}
        onChangeText={setQuery}
        placeholder="Annuncio, nome o paese"
      />
      <ChoiceGroup
        label="Categoria"
        value={category}
        options={[{ value: 'tutti', label: 'Tutte' }, ...categories.map((item) => ({ value: item, label: categoryLabel[item] }))]}
        onChange={setCategory}
      />
      <ChoiceGroup
        label="Tipo"
        value={kind}
        options={[{ value: 'tutti', label: 'Tutti i tipi' }, ...kinds.map((item) => ({ value: item, label: kindLabel[item] }))]}
        onChange={setKind}
      />
      {notices.length === 0 && board.notices.length === 0 ? (
        <Body>La bacheca è vuota. Metti il primo annuncio.</Body>
      ) : null}
      {notices.length === 0 && board.notices.length > 0 ? (
        <View>
          <Body>Nessun annuncio con questi filtri.</Body>
          {filtersOn ? (
            <Button
              label="Togli i filtri"
              kind="ghost"
              onPress={() => {
                setQuery('');
                setCategory('tutti');
                setKind('tutti');
              }}
            />
          ) : null}
        </View>
      ) : null}
      <View className="lg:flex-row lg:flex-wrap lg:gap-3">
        {notices.map((notice) => {
          const author = board.people.find((person) => person.id === notice.authorId);
          const mine = asPoint(me);
          const theirs = author ? asPoint(author) : null;
          const distance = !author
            ? 'posizione non messa'
            : author.id === me.id
              ? 'sei tu'
              : mine && theirs
                ? formatDistance(distanceKm(mine, theirs))
                : 'posizione non messa';
          return (
            <View key={notice.id} className="lg:w-[48%]">
              <NoticeCard
                category={categoryLabel[notice.category]}
                kind={kindLabel[notice.kind]}
                intent={notice.intent === 'offro' ? 'Offro' : 'Cerco'}
                title={notice.title}
                body={notice.body}
                author={author?.name ?? 'Qualcuno'}
                place={author?.place ?? ''}
                distance={distance}
                hasPlace={author?.lat != null && author?.lng != null}
                onPress={() => router.push(`/annuncio/${notice.id}`)}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}
