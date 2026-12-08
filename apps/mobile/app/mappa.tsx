import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance } from '@/src/domain/format';
import { Body, Note } from '@/src/ui/atoms';
import { CommunityMap } from '@/src/ui/CommunityMap';
import { DESKTOP } from '@/src/ui/photos';
import { askPosition } from '@/src/ui/position';
import { AppTemplate } from '@/src/ui/templates';

export default function MappaScreen() {
  return (
    <AppTemplate content="wide">
      <Mappa />
    </AppTemplate>
  );
}

function Mappa() {
  const { board, me, setMyPoint, calcolaPercorso, openThread } = useCommunity();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const desktop = width >= DESKTOP;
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
  const withoutPosition = people.filter((person) => person.lat == null || person.lng == null);
  const noneOnMap = people.length > 0 && withoutPosition.length === people.length;

  if (!me) return null;

  return (
    <View>
      <Body>Ogni persona mette la posizione che vuole, anche solo il paese. La distanza è in linea d’aria.</Body>
      {noneOnMap ? (
        <Body>Nessuna posizione sulla carta. L’elenco delle persone è qui sotto: puoi metterne una dal dock.</Body>
      ) : null}
      <CommunityMap
        chrome
        desktop={desktop}
        placing={placing}
        draft={null}
        notices={board.notices}
        people={people.map((person) => ({ ...person, self: person.id === me.id }))}
        onPlace={(lat, lng) => {
          void setMyPoint({ lat, lng });
          setPlacing(false);
          setError('');
        }}
        onPut={() => {
          setError('');
          setPlacing((value) => !value);
        }}
        onClearPosition={() => {
          void setMyPoint(null);
          setPlacing(false);
        }}
        onGps={() => {
          setError('');
          askPosition()
            .then((point) => {
              void setMyPoint(point);
              setPlacing(false);
            })
            .catch((reason: Error) => setError(reason.message));
        }}
        onWrite={(personId) => {
          const threadId = openThread(personId);
          if (threadId) router.push(`/chat/${threadId}`);
        }}
        onOpenNotice={(id) => router.push(`/annuncio/${id}`)}
        onRoutes={async (query) => {
          const result = await calcolaPercorso(query);
          if (!result.ok) return { ok: false };
          return { ok: true, foot: result.routes.foot, driving: result.routes.driving };
        }}
      />
      {error ? <Note>{error}</Note> : null}
      {withoutPosition.length > 0 ? (
        <View className="mt-2">
          <Body>Senza posizione sulla carta</Body>
          {withoutPosition.map((person) => {
            const origin = asPoint(me);
            const point = asPoint(person);
            const detail =
              person.id === me.id
                ? 'sei tu'
                : origin && point
                  ? formatDistance(distanceKm(origin, point))
                  : 'posizione non messa';
            return <Body key={person.id}>{`${person.name} · ${person.place} · ${detail}`}</Body>;
          })}
        </View>
      ) : null}
    </View>
  );
}
