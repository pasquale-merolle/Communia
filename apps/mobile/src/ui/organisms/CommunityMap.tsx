import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { asPoint, distanceKm, formatDistance } from '@/src/domain/format';
import { memberKindLabel } from '@/src/domain/labels';
import type { MemberKind, Notice } from '@/src/domain/types';
import { Body } from '@/src/ui/atoms/Body';
import { MapDock } from '@/src/ui/molecules/MapDock';
import { MapLegend } from '@/src/ui/molecules/MapLegend';
import { MapRouteBanner } from '@/src/ui/molecules/MapRouteBanner';
import { MapTooltip } from '@/src/ui/molecules/MapTooltip';
import { MapPanel } from '@/src/ui/organisms/MapPanel';
import OsmMap, { type OsmHover, type OsmPin } from '@/src/ui/organisms/OsmMap';
import { lineFromGeometry } from '@/src/ui/routeLine';
import { theme } from '@/src/ui/theme';

export type MapPerson = {
  id: string;
  name: string;
  place: string;
  lat: number | null;
  lng: number | null;
  photo: string;
  self: boolean;
  memberKind?: MemberKind;
};

type Waypoint = { lat: number; lng: number; personId?: string };

type RouteOk = {
  ok: true;
  foot: { meters: number; seconds: number; geometry: [number, number][] } | null;
  driving: { meters: number; seconds: number; geometry: [number, number][] } | null;
};

function kindOf(person: MapPerson): MemberKind {
  return person.memberKind ?? 'persona';
}

function formatMinutes(seconds: number): string {
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

function formatKm(meters: number): string {
  const km = Math.round((meters / 1000) * 10) / 10;
  return `${km.toFixed(1).replace('.', ',')} km`;
}

function routeMeta(foot: RouteOk['foot'], driving: RouteOk['driving']): string {
  const parts: string[] = [];
  if (foot) parts.push(`A piedi · ${formatMinutes(foot.seconds)} · ${formatKm(foot.meters)}`);
  if (driving) parts.push(`In auto · ${formatMinutes(driving.seconds)}`);
  return parts.join('  ·  ');
}

export function CommunityMap({
  people,
  placing,
  draft,
  onPlace,
  chrome = false,
  desktop = false,
  notices = [],
  onGps,
  onPut,
  onClearPosition,
  onWrite,
  onOpenNotice,
  onRoutes,
}: {
  people: MapPerson[];
  placing: boolean;
  draft: { lat: number; lng: number } | null;
  onPlace: (lat: number, lng: number) => void;
  chrome?: boolean;
  desktop?: boolean;
  notices?: Notice[];
  onGps?: () => void;
  onPut?: () => void;
  onClearPosition?: () => void;
  onWrite?: (personId: string) => void;
  onOpenNotice?: (id: string) => void;
  onRoutes?: (query: {
    fromLat: number;
    fromLng: number;
    toLat: number;
    toLng: number;
  }) => Promise<RouteOk | { ok: false }>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hover, setHover] = useState<OsmHover | null>(null);
  const [routeStep, setRouteStep] = useState<'off' | 'from' | 'to' | 'done' | 'error'>('off');
  const [from, setFrom] = useState<Waypoint | null>(null);
  const [line, setLine] = useState<[number, number][] | null>(null);
  const [routeText, setRouteText] = useState('');
  const me = people.find((person) => person.self);

  const osmPins: OsmPin[] = useMemo(() => {
    const pins = people
      .filter((person) => person.lat != null && person.lng != null)
      .map((person) => ({
        id: person.id,
        lat: person.lat as number,
        lng: person.lng as number,
        name: person.name,
        photo: person.photo,
        kind: kindOf(person),
        self: person.self,
      }));
    if (draft) {
      pins.push({
        id: '__draft__',
        lat: draft.lat,
        lng: draft.lng,
        name: '',
        photo: '',
        kind: 'persona',
        self: true,
      });
    }
    return pins;
  }, [people, draft]);

  const clickMode = placing || routeStep === 'from' || routeStep === 'to' ? (placing ? 'place' : 'route') : 'none';

  const loadRoute = useCallback(
    async (start: Waypoint, end: Waypoint) => {
      if (!onRoutes) {
        setRouteStep('error');
        setLine(null);
        return;
      }
      const result = await onRoutes({
        fromLat: start.lat,
        fromLng: start.lng,
        toLat: end.lat,
        toLng: end.lng,
      });
      if (!result.ok || (!result.foot && !result.driving)) {
        setRouteStep('error');
        setLine(null);
        return;
      }
      const geometry = result.foot?.geometry ?? result.driving?.geometry ?? [];
      setLine(lineFromGeometry(geometry));
      setRouteText(routeMeta(result.foot, result.driving));
      setRouteStep('done');
    },
    [onRoutes],
  );

  const pickPoint = useCallback(
    (point: Waypoint) => {
      if (routeStep === 'from') {
        setFrom(point);
        setRouteStep('to');
        return;
      }
      if (routeStep === 'to' && from) {
        void loadRoute(from, point);
      }
    },
    [from, loadRoute, routeStep],
  );

  const handlePlace = useCallback(
    async (lat: number, lng: number) => {
      if (placing) {
        onPlace(lat, lng);
        return;
      }
      if (routeStep === 'from' || routeStep === 'to') {
        pickPoint({ lat, lng });
      }
    },
    [onPlace, pickPoint, placing, routeStep],
  );

  const handleSelect = useCallback(
    async (id: string) => {
      if (id === '__draft__') return;
      const person = people.find((item) => item.id === id);
      if (!person) return;
      if (routeStep === 'from' || routeStep === 'to') {
        const point = asPoint(person);
        if (point) pickPoint({ ...point, personId: person.id });
        return;
      }
      setHover(null);
      setSelectedId(id);
    },
    [people, pickPoint, routeStep],
  );

  const handleHover = useCallback(async (next: OsmHover | null) => {
    setHover(next);
  }, []);

  const selected = people.find((person) => person.id === selectedId) ?? null;
  const hovered = desktop && hover ? people.find((person) => person.id === hover.id) ?? null : null;
  const origin = me ? asPoint(me) : null;

  function distanceFor(person: MapPerson): string {
    if (person.self) return 'sei tu';
    const point = asPoint(person);
    if (!origin || !point) return 'posizione non messa';
    return formatDistance(distanceKm(origin, point));
  }

  function startRouteFrom(person: MapPerson) {
    const point = asPoint(person);
    setSelectedId(null);
    setHover(null);
    setLine(null);
    if (point) {
      setFrom({ ...point, personId: person.id });
      setRouteStep('to');
      return;
    }
    setFrom(null);
    setRouteStep('from');
  }

  const mapHeight = chrome && desktop ? 656 : chrome ? 420 : 280;
  const showBanner = chrome && routeStep !== 'off';

  return (
    <View className="mb-3">
      {placing ? (
        <Body>
          {chrome
            ? 'Tocca la mappa nella posizione che vuoi mostrare. Non deve essere la porta di casa.'
            : 'Tocca la mappa nel punto che vuoi mostrare.'}
        </Body>
      ) : null}
      <View
        className="relative w-full overflow-hidden rounded-2xl border border-mist"
        style={{ height: mapHeight, backgroundColor: theme.sky }}
      >
        <OsmMap
          pins={osmPins}
          route={line}
          clickMode={clickMode}
          onPlace={handlePlace}
          onSelect={handleSelect}
          onHover={handleHover}
          dom={{
            scrollEnabled: false,
            matchContents: false,
            style: { width: '100%', height: '100%' },
          }}
        />
        {chrome ? (
          <View pointerEvents="box-none" className="absolute left-3 z-10" style={{ top: showBanner ? 92 : 12 }}>
            <MapLegend />
          </View>
        ) : null}
        {chrome ? (
          <View pointerEvents="box-none" className="absolute bottom-3 right-3 z-10">
            <MapDock
              hasPosition={me?.lat != null}
              labeled={desktop}
              onGps={() => onGps?.()}
              onPut={() => onPut?.()}
              onRemove={() => onClearPosition?.()}
              onRoute={() => {
                setSelectedId(null);
                setHover(null);
                setLine(null);
                setFrom(null);
                setRouteStep((step) => (step === 'off' ? 'from' : 'off'));
              }}
            />
          </View>
        ) : null}
        {chrome && (routeStep === 'from' || routeStep === 'to') ? (
          <View pointerEvents="none" className="absolute left-3 right-16 top-3 z-10">
            <MapRouteBanner title="Scegli la partenza, poi l’arrivo." meta="Due persone o due posizioni sulla carta." />
          </View>
        ) : null}
        {chrome && routeStep === 'done' ? (
          <View pointerEvents="none" className="absolute left-3 right-16 top-3 z-10">
            <MapRouteBanner title="Percorso" meta={routeText} />
          </View>
        ) : null}
        {chrome && routeStep === 'error' ? (
          <View pointerEvents="none" className="absolute left-3 right-16 top-3 z-10">
            <MapRouteBanner
              tone="error"
              title="Non riesco a calcolare il percorso."
              meta="Riprova quando la rete risponde."
            />
          </View>
        ) : null}
        {desktop && hovered && hover && selectedId !== hovered.id ? (
          <View pointerEvents="box-none" className="absolute z-20" style={{ left: hover.x + 24, top: Math.max(8, hover.y - 8) }}>
            <MapTooltip
              name={hovered.name}
              placeKind={`${hovered.place} · ${memberKindLabel[kindOf(hovered)]}`}
              distance={distanceFor(hovered)}
              onRoute={() => startRouteFrom(hovered)}
            />
          </View>
        ) : null}
        {chrome && selected ? (
          <View className={`absolute z-30 ${desktop ? 'bottom-0 left-0 top-0' : 'bottom-0 left-0 right-0'}`}>
            <MapPanel
              name={selected.name}
              photo={selected.photo}
              place={selected.place}
              distance={distanceFor(selected)}
              kind={kindOf(selected)}
              notices={notices.filter((notice) => notice.authorId === selected.id)}
              self={selected.self}
              sheet={!desktop}
              onWrite={() => onWrite?.(selected.id)}
              onRoute={() => startRouteFrom(selected)}
              onOpenNotice={(id) => onOpenNotice?.(id)}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}
