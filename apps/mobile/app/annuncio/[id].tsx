import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance, formatHours, formatScore } from '@/src/domain/format';
import { categoryLabel, kindLabel } from '@/src/domain/labels';
import { Body, Button, Meta, TextLink, Title } from '@/src/ui/atoms';
import { PlaceDisc } from '@/src/ui/atoms/PlaceDisc';
import { AppTemplate } from '@/src/ui/templates';

export default function AnnuncioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { board } = useCommunity();
  const notice = board.notices.find((item) => item.id === id);
  return (
    <AppTemplate title={notice?.title ?? 'Annuncio'}>
      <Annuncio />
    </AppTemplate>
  );
}

function Annuncio() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { board, me, openThread } = useCommunity();
  const router = useRouter();
  const notice = board.notices.find((item) => item.id === id);
  if (!me) return null;
  if (!notice) {
    return (
      <View>
        <Title>Questo annuncio non c’è più</Title>
        <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      </View>
    );
  }
  const author = board.people.find((person) => person.id === notice.authorId);
  const mine = author?.id === me.id;
  const here = asPoint(me);
  const there = author ? asPoint(author) : null;
  const distance = mine ? 'sei tu' : here && there ? formatDistance(distanceKm(here, there)) : 'posizione non messa';
  const saldo = author ? author.hoursGiven - author.hoursReceived : 0;
  const hasPlace = author?.lat != null && author?.lng != null;

  return (
    <View>
      <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      <Meta bold>
        {`${categoryLabel[notice.category]} · ${kindLabel[notice.kind]} · ${notice.intent === 'offro' ? 'Offro' : 'Cerco'}`}
      </Meta>
      <Body>{notice.body}</Body>
      {author ? (
        <View className="mb-3 rounded-3xl border border-mist bg-paper p-4">
          <Title>{author.name}</Title>
          <View className="mb-2 flex-row items-center gap-2">
            {hasPlace ? <PlaceDisc /> : null}
            <Body>{`${author.place} · ${distance}`}</Body>
          </View>
          <Body>
            {author.feedbackCount === 0
              ? 'Reputazione: ancora nessun feedback'
              : `Reputazione: ${formatScore(author.reputation)} su 5 · ${author.feedbackCount} feedback`}
          </Body>
          <Body>{`Banca del tempo: ${formatHours(saldo)}`}</Body>
          <Meta>{author.about}</Meta>
        </View>
      ) : null}
      {author && !mine ? (
        <Button
          label={`Scrivi a ${author.name}`}
          onPress={() => {
            const threadId = openThread(author.id, notice.id);
            if (threadId) router.push(`/chat/${threadId}`);
          }}
        />
      ) : null}
      {mine ? <Body>Questo annuncio è tuo.</Body> : null}
      <TextLink href={author && !mine ? `/concludi?con=${author.id}&annuncio=${notice.id}` : '/concludi'}>
        Segna uno scambio concluso
      </TextLink>
      <Meta>
        Un messaggio non basta. Si segna concluso solo quando il dono, lo scambio, il prestito o le ore hanno portato
        valore.
      </Meta>
    </View>
  );
}
