import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';
import { Button } from '@/src/ui/ui';

export default function CalendarioScreen() {
  return (
    <Shell>
      <Calendario />
    </Shell>
  );
}

function Calendario() {
  const { board, me } = useCommunity();
  const router = useRouter();
  if (!me) return null;
  const now = Date.now();
  const upcoming = board.events.filter((event) => new Date(event.at).getTime() >= now).sort((a, b) => (a.at > b.at ? 1 : -1));
  const past = board.events.filter((event) => new Date(event.at).getTime() < now).sort((a, b) => (a.at < b.at ? 1 : -1));

  return (
    <View>
      <Text accessibilityRole="header" className={classes.h1}>
        Calendario
      </Text>
      <Text className={classes.lead}>
        Gli orari sono quelli di casa, ora di Roma. Un evento non è uno scambio: le ore si segnano dopo, se si è lavorato insieme.
      </Text>
      <Button label="Aggiungi un evento" onPress={() => router.push('/evento-nuovo')} />
      <Text className={classes.section}>In arrivo</Text>
      {upcoming.length === 0 ? <Text className={classes.body}>Nessun evento in arrivo.</Text> : null}
      {upcoming.map((event) => (
        <EventCard key={event.id} eventId={event.id} />
      ))}
      <Text className={classes.section}>Già passati</Text>
      {past.length === 0 ? <Text className={classes.body}>Nessun evento passato.</Text> : null}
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
    <View className={classes.card}>
      <Text className={classes.meta}>{formatWhen(event.at)}</Text>
      <Text className={classes.cardTitle}>{event.title}</Text>
      <Text className={classes.body}>{event.place}</Text>
      <Text className={classes.body}>{event.body}</Text>
      <Text className={classes.muted}>A cura di {host?.name ?? 'qualcuno della comunità'}</Text>
    </View>
  );
}
