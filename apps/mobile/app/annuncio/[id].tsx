import { normalizzaStatoAnnuncio, normalizzaStatoScambio } from '@communia/domain';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance, formatHours, formatScore } from '@/src/domain/format';
import { categoryLabel, kindLabel } from '@/src/domain/labels';
import { Body, Button, Meta, Note, TextLink, Title } from '@/src/ui/atoms';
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
  const { board, me, openThread, withdrawExchange } = useCommunity();
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const noticeRaw = board.notices.find((item) => item.id === id);
  if (!me) return null;
  if (!noticeRaw) {
    return (
      <View>
        <Title>Questo annuncio non c’è più</Title>
        <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      </View>
    );
  }
  const notice = { ...noticeRaw, status: normalizzaStatoAnnuncio(noticeRaw.status) };
  const author = board.people.find((person) => person.id === notice.authorId);
  const mine = author?.id === me.id;
  const here = asPoint(me);
  const there = author ? asPoint(author) : null;
  const distance = mine
    ? 'sei tu'
    : here && there
      ? formatDistance(distanceKm(here, there))
      : 'posizione non messa';
  const saldo = author ? author.hoursGiven - author.hoursReceived : 0;
  const hasPlace = author?.lat != null && author?.lng != null;

  const pending = board.exchanges.find(
    (exchange) =>
      normalizzaStatoScambio(exchange.status) === 'attesa' &&
      (exchange.noticeId ?? null) === notice.id,
  );
  const confirmed = board.exchanges.find(
    (exchange) =>
      normalizzaStatoScambio(exchange.status) === 'confermato' &&
      (exchange.noticeId ?? null) === notice.id,
  );
  const pendingOtherId = pending
    ? pending.participantIds.find((personId) => personId !== me.id) ?? pending.participantIds[0]
    : null;
  const pendingOther = pendingOtherId
    ? board.people.find((person) => person.id === pendingOtherId)
    : undefined;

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
              ? 'Ancora nessun cerchio chiuso con un feedback.'
              : `Reputazione: ${formatScore(author.reputation)} su 5 · ${author.feedbackCount} feedback`}
          </Body>
          <Body>{`Banca del tempo: ${formatHours(saldo)}`}</Body>
          <Meta>{author.about}</Meta>
        </View>
      ) : null}
      {notice.status === 'chiuso' ? (
        <View className="mb-3">
          <Meta bold>Cerchio chiuso</Meta>
          {confirmed ? <Body>{confirmed.summary}</Body> : null}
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
      {notice.status === 'aperto' && mine && !pending ? (
        <View>
          <Meta>Questo annuncio è tuo.</Meta>
          <Button label="Chiudi il cerchio" onPress={() => router.push(`/concludi?annuncio=${notice.id}`)} />
        </View>
      ) : null}
      {notice.status === 'aperto' && mine && pending ? (
        <View>
          <Body>{`In attesa di ${pendingOther?.name ?? 'l’altra persona'}`}</Body>
          <Button
            label="Ritira la proposta"
            kind="ghost"
            onPress={() => {
              if (busy) return;
              setBusy(true);
              setError('');
              void withdrawExchange(pending.id).then((result) => {
                setBusy(false);
                if (!result.ok) setError(result.reason);
              });
            }}
          />
        </View>
      ) : null}
      {error ? <Note>{error}</Note> : null}
    </View>
  );
}