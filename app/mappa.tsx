import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance } from '@/src/domain/format';
import { classes } from '@/src/ui/classes';
import { CommunityMap } from '@/src/ui/CommunityMap';
import { Shell } from '@/src/ui/Shell';
import { askPosition } from '@/src/ui/position';
import { Button, Note, TextLink } from '@/src/ui/ui';

export default function MappaScreen() {
  return (
    <Shell>
      <Mappa />
    </Shell>
  );
}

function Mappa() {
  const { board, me, setMyPoint } = useCommunity();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const people = useMemo(() => {
    if (!me) return [];
    const origin = asPoint(me);
    return [...board.people].sort((a, b) => {
      if (a.id === me.id) return -1;
      if (b.id === me.id) return 1;
      const pointA = asPoint(a);
      const pointB = asPoint(b);
      if (!origin || !pointA) return 1;
      if (!pointB) return -1;
      return distanceKm(origin, pointA) - distanceKm(origin, pointB);
    });
  }, [board.people, me]);

  if (!me) return null;

  return (
    <View>
      <Text accessibilityRole="header" className={classes.h1}>
        Mappa
      </Text>
      <Text className={classes.lead}>
        Ogni persona mette il punto che vuole, anche solo il paese. La distanza è in linea d’aria: in queste strade il tragitto in macchina è spesso più lungo.
      </Text>
      {placing ? (
        <Text className={classes.body}>Tocca la mappa nel punto che vuoi mostrare. Non deve essere la porta di casa.</Text>
      ) : null}
      <CommunityMap
        placing={placing}
        draft={null}
        people={people.map((person) => ({ ...person, self: person.id === me.id }))}
        onPlace={(lat, lng) => {
          setMyPoint({ lat, lng });
          setPlacing(false);
          setError('');
        }}
      />
      <Button label={placing ? 'Annulla' : 'Sposta il mio punto'} onPress={() => setPlacing((value) => !value)} kind={placing ? 'secondary' : 'primary'} />
      <Button
        label="Usa la mia posizione"
        kind="secondary"
        onPress={() => {
          setError('');
          askPosition()
            .then((point) => {
              setMyPoint(point);
              setPlacing(false);
            })
            .catch((reason: Error) => setError(reason.message));
        }}
      />
      {error ? <Note>{error}</Note> : null}
      <Text className={classes.section}>Distanze</Text>
      {me.lat == null ? <Text className={classes.body}>Metti il tuo punto per vedere le distanze.</Text> : null}
      {people.map((person) => {
        const origin = asPoint(me);
        const point = asPoint(person);
        const detail = person.id === me.id ? 'sei tu' : origin && point ? formatDistance(distanceKm(origin, point)) : 'punto non messo';
        return (
          <Text key={person.id} className={classes.body}>
            {person.name} · {person.place} · {detail}
          </Text>
        );
      })}
      <TextLink href={`/bacheca?cerca=${encodeURIComponent(me.place)}`}>Vedi gli annunci vicini al tuo paese</TextLink>
    </View>
  );
}
