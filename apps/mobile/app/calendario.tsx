import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { Body, Button, Meta } from '@/src/ui/atoms';
import { AppTemplate } from '@/src/ui/templates';

export default function CalendarioScreen() {
  return (
    <AppTemplate>
      <Calendario />
    </AppTemplate>
  );
}

function Calendario() {
  const { board, me } = useCommunity();
  const router = useRouter();
  const [now] = useState(() => Date.now());
  if (!me) return null;
  const upcoming = board.events.filter((event) => new Date(event.at).getTime() >= now).sort((a, b) => (a.at > b.at ? 1 : -1));
  const past = board.events.filter((event) => new Date(event.at).getTime() < now).sort((a, b) => (a.at < b.at ? 1 : -1));

  return (
    <View>
      <Body>
        Gli orari sono quelli di casa, ora di Roma. Un evento non è uno scambio: le ore si segnano dopo, se si è
        lavorato insieme.
      </Body>
      <Button label="Aggiungi un evento" onPress={() => router.push('/evento-nuovo')} />
      <Text className="mb-2 mt-2 font-sans text-lg font-semibold leading-6 text-leafInk">In arrivo</Text>
      {upcoming.length === 0 ? <Body>Nessun evento in arrivo.</Body> : null}
      {upcoming.map((event) => (
        <EventCard key={event.id} eventId={event.id} />
      ))}
      <Text className="mb-2 mt-2 font-sans text-lg font-semibold leading-6 text-leafInk">Già passati</Text>
      {past.length === 0 ? <Body>Nessun evento passato.</Body> : null}
      {past.map((event) => (
        <EventCard key={event.id} eventId={event.id} />
      ))}
    </View>
  );
}

function EventCard({ eventId }: { eventId: string }) {
  const { board } = useCommunity();
  const event = board.events.find((item) => item.id === eventId);
  if (!event) return null;
  const host = board.people.find((person) => person.id === event.hostId);
  return (
    <View className="mb-3 rounded-3xl border border-mist bg-paper p-4">
      <Meta bold>{formatWhen(event.at)}</Meta>
      <Text className="mb-1.5 font-sans text-lg font-semibold leading-6 text-leafInk">{event.title}</Text>
      <Body>{event.place}</Body>
      <Body>{event.body}</Body>
      <Meta>{`A cura di ${host?.name ?? 'qualcuno della comunità'}`}</Meta>
    </View>
  );
}
