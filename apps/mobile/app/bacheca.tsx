import { normalizzaStatoAnnuncio, normalizzaStatoScambio } from '@communia/domain';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance } from '@/src/domain/format';
import { categories, categoryLabel, kindLabel, kinds } from '@/src/domain/labels';
import type { Category, Kind, Notice } from '@/src/domain/types';
import { Body, Button, Title } from '@/src/ui/atoms';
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

function filterNotices(
  notices: Notice[],
  people: { id: string; name: string; place: string }[],
  category: Category | 'tutti',
  kind: Kind | 'tutti',
  query: string,
) {
  const needle = query.trim().toLowerCase();
  return notices
    .filter((notice) => (category === 'tutti' ? true : notice.category === category))
    .filter((notice) => (kind === 'tutti' ? true : notice.kind === kind))
    .filter((notice) => {
      if (!needle) return true;
      const author = people.find((person) => person.id === notice.authorId);
      const haystack = [
        notice.title,
        notice.body,
        author?.name,
        author?.place,
        categoryLabel[notice.category],
        kindLabel[notice.kind],
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    })
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}

function Bacheca() {
  const { board, me } = useCommunity();
  const router = useRouter();
  const params = useLocalSearchParams<{ cerca?: string }>();
  const initial = typeof params.cerca === 'string' ? params.cerca : '';
  const [query, setQuery] = useState(initial);
  const [category, setCategory] = useState<Category | 'tutti'>('tutti');
  const [kind, setKind] = useState<Kind | 'tutti'>('tutti');

  const filtered = useMemo(
    () => filterNotices(board.notices, board.people, category, kind, query),
    [board.notices, board.people, category, kind, query],
  );

  const openNotices = useMemo(
    () => filtered.filter((notice) => normalizzaStatoAnnuncio(notice.status) === 'aperto'),
    [filtered],
  );
  const closedNotices = useMemo(
    () => filtered.filter((notice) => normalizzaStatoAnnuncio(notice.status) === 'chiuso'),
    [filtered],
  );

  const confirmedCount = useMemo(
    () => board.exchanges.filter((exchange) => normalizzaStatoScambio(exchange.status) === 'confermato').length,
    [board.exchanges],
  );

  const filtersOn = category !== 'tutti' || kind !== 'tutti' || query.trim() !== '';
  const countLabel = openNotices.length === 1 ? '1 annuncio' : `${openNotices.length} annunci`;

  function renderNotice(viewer: NonNullable<typeof me>, notice: Notice, closedSummary?: string) {
    const author = board.people.find((person) => person.id === notice.authorId);
    const viewerPoint = asPoint(viewer);
    const theirs = author ? asPoint(author) : null;
    const distance = !author
      ? 'posizione non messa'
      : author.id === viewer.id
        ? 'sei tu'
        : viewerPoint && theirs
          ? formatDistance(distanceKm(viewerPoint, theirs))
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
          closedSummary={closedSummary}
          onPress={() => router.push(`/annuncio/${notice.id}`)}
        />
      </View>
    );
  }

  function summaryForNotice(noticeId: string) {
    const exchange = board.exchanges.find(
      (item) =>
        item.noticeId === noticeId && normalizzaStatoScambio(item.status) === 'confermato',
    );
    return exchange?.summary;
  }

  if (!me) return null;

  return (
    <View>
      <CompletedExchangesRow count={confirmedCount} />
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
      {board.notices.length === 0 ? (
        <Body>La bacheca è vuota. Metti il primo annuncio.</Body>
      ) : null}
      {board.notices.length > 0 && openNotices.length === 0 && !filtersOn && closedNotices.length > 0 ? (
        <Body>Nessun annuncio aperto. I cerchi chiusi sono qui sotto.</Body>
      ) : null}
      {filtersOn && board.notices.length > 0 && openNotices.length === 0 && closedNotices.length === 0 ? (
        <View>
          <Body>Nessun annuncio con questi filtri.</Body>
          <Button
            label="Togli i filtri"
            kind="ghost"
            onPress={() => {
              setQuery('');
              setCategory('tutti');
              setKind('tutti');
            }}
          />
        </View>
      ) : null}
      <View className="lg:flex-row lg:flex-wrap lg:gap-3">
        {openNotices.map((notice) => renderNotice(me, notice))}
      </View>
      {closedNotices.length > 0 ? (
        <View className="mt-4">
          <Title>Cerchi chiusi</Title>
          <View className="lg:flex-row lg:flex-wrap lg:gap-3">
            {closedNotices.map((notice) => renderNotice(me, notice, summaryForNotice(notice.id)))}
          </View>
        </View>
      ) : null}
    </View>
  );
}