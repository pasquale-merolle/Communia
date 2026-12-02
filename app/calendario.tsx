import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { Shell } from '@/src/ui/Shell';
import { styles } from '@/src/ui/theme';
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
      <Text accessibilityRole="header" style={styles.h1}>
        Calendario
      </Text>
      <Text style={styles.lead}>
        Gli orari sono quelli di casa, ora di Roma. Un evento non è uno scambio: le ore si segnano dopo, se si è lavorato insieme.
      </Text>
      <Button label="Aggiungi un evento" onPress={() => router.push('/evento-nuovo')} />
      <Text style={styles.section}>In arrivo</Text>
      {upcoming.length === 0 ? <Text style={styles.body}>Nessun evento in arrivo.</Text> : null}
      {upcoming.map((event) => (
        <EventCard key={event.id} eventId={event.id} />
      ))}
      <Text style={styles.section}>Già passati</Text>
      {past.length === 0 ? <Text style={styles.body}>Nessun evento passato.</Text> : null}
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
    <View style={styles.card}>
      <Text style={styles.meta}>{formatWhen(event.at)}</Text>
      <Text style={styles.cardTitle}>{event.title}</Text>
      <Text style={styles.body}>{event.place}</Text>
      <Text style={styles.body}>{event.body}</Text>
      <Text style={styles.muted}>A cura di {host?.name ?? 'qualcuno della comunità'}</Text>
    </View>
  );
}
