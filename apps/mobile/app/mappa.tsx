import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance } from '@/src/domain/format';
import { Body, Button, Note, TextLink } from '@/src/ui/atoms';
import { CommunityMap } from '@/src/ui/CommunityMap';
import { askPosition } from '@/src/ui/position';
import { AppTemplate } from '@/src/ui/templates';

export default function MappaScreen() {
  return (
    <AppTemplate>
      <Mappa />
    </AppTemplate>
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
      <Body>
        Ogni persona mette il punto che vuole, anche solo il paese. La distanza è in linea d’aria: in queste strade il
        tragitto in macchina è spesso più lungo.
      </Body>
      {placing ? <Body>Tocca la mappa nel punto che vuoi mostrare. Non deve essere la porta di casa.</Body> : null}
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
      <Button
        label={placing ? 'Annulla' : 'Sposta il mio punto'}
        onPress={() => setPlacing((value) => !value)}
        kind={placing ? 'ghost' : 'primary'}
      />
      <Button
        label="Usa la mia posizione"
        kind="ghost"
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
      <Body>Distanze</Body>
      {me.lat == null ? <Body>Metti il tuo punto per vedere le distanze.</Body> : null}
      {people.map((person) => {
        const origin = asPoint(me);
        const point = asPoint(person);
        const detail =
          person.id === me.id ? 'sei tu' : origin && point ? formatDistance(distanceKm(origin, point)) : 'punto non messo';
        return <Body key={person.id}>{`${person.name} · ${person.place} · ${detail}`}</Body>;
      })}
      <TextLink href={`/bacheca?cerca=${encodeURIComponent(me.place)}`}>Vedi gli annunci vicini al tuo paese</TextLink>
    </View>
  );
}
