import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance, formatHours, formatScore } from '@/src/domain/format';
import { categoryLabel, kindLabel } from '@/src/domain/labels';
import { Shell } from '@/src/ui/Shell';
import { styles } from '@/src/ui/theme';
import { Button, TextLink } from '@/src/ui/ui';

export default function AnnuncioScreen() {
  return (
    <Shell>
      <Annuncio />
    </Shell>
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
        <Text style={styles.h1}>Questo annuncio non c’è più</Text>
        <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      </View>
    );
  }
  const author = board.people.find((person) => person.id === notice.authorId);
  const mine = author?.id === me.id;
  const here = asPoint(me);
  const there = author ? asPoint(author) : null;
  const distance = mine ? 'sei tu' : here && there ? formatDistance(distanceKm(here, there)) : 'punto non messo';
  const saldo = author ? author.hoursGiven - author.hoursReceived : 0;

  return (
    <View>
      <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      <Text style={styles.meta}>
        {categoryLabel[notice.category]} · {kindLabel[notice.kind]} · {notice.intent === 'offro' ? 'Offro' : 'Cerco'}
      </Text>
      <Text accessibilityRole="header" style={styles.h1}>
        {notice.title}
      </Text>
      <Text style={styles.body}>{notice.body}</Text>
      {author ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{author.name}</Text>
          <Text style={styles.body}>{author.place}</Text>
          <Text style={styles.body}>{distance}</Text>
          <Text style={styles.body}>
            {author.feedbackCount === 0
              ? 'Reputazione: ancora nessun feedback'
              : `Reputazione: ${formatScore(author.reputation)} su 5 · ${author.feedbackCount} feedback`}
          </Text>
          <Text style={styles.body}>Banca del tempo: {formatHours(saldo)}</Text>
          <Text style={styles.muted}>{author.about}</Text>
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
      {mine ? <Text style={styles.body}>Questo annuncio è tuo.</Text> : null}
      <TextLink href={author && !mine ? `/concludi?con=${author.id}&annuncio=${notice.id}` : '/concludi'}>
        Segna uno scambio concluso
      </TextLink>
      <Text style={styles.muted}>
        Un messaggio non basta. Si segna concluso solo quando il dono, lo scambio, il prestito o le ore hanno portato valore.
      </Text>
    </View>
  );
}
