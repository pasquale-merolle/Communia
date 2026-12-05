import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { center } from '@/src/data/config';
import type { MapPin } from '@/src/ui/mapPins';
import { theme } from '@/src/ui/theme';

type Leaflet = {
  map: (el: HTMLElement) => LeafletMap;
  tileLayer: (url: string, options: { maxZoom: number; attribution: string }) => { addTo: (map: LeafletMap) => void };
  layerGroup: () => LeafletLayer;
  circleMarker: (latlng: [number, number], options: Record<string, unknown>) => LeafletMarker;
};

type LeafletMap = {
  setView: (center: [number, number], zoom: number) => void;
  on: (event: string, handler: (event: { latlng: { lat: number; lng: number } }) => void) => void;
  remove: () => void;
  invalidateSize: () => void;
  getContainer: () => HTMLElement;
};

type LeafletLayer = { addTo: (map: LeafletMap) => LeafletLayer; clearLayers: () => void };
type LeafletMarker = { addTo: (layer: LeafletLayer) => void; bindTooltip: (text: string) => void };

let leafletPromise: Promise<Leaflet> | null = null;

function loadLeaflet(): Promise<Leaflet> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no-window'));
  const existing = (window as unknown as { L?: Leaflet }).L;
  if (existing) return Promise.resolve(existing);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-communia-leaflet]')) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      css.dataset.communiaLeaflet = '1';
      document.head.appendChild(css);
      const fix = document.createElement('style');
      fix.textContent = '.leaflet-container img{max-width:none !important;height:auto}.leaflet-container{font-family:system-ui,sans-serif;z-index:0}';
      document.head.appendChild(fix);
    }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => resolve((window as unknown as { L: Leaflet }).L);
    script.onerror = () => reject(new Error('leaflet'));
    document.body.appendChild(script);
  });
  return leafletPromise;
}

function hostNode(value: unknown): HTMLElement | null {
  if (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement) return value;
  return null;
}

function escapeTooltip(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}

export function CommunityMap({
  people,
  placing,
  draft,
  onPlace,
}: {
  people: MapPin[];
  placing: boolean;
  draft: { lat: number; lng: number } | null;
  onPlace: (lat: number, lng: number) => void;
}) {
  const host = useRef<HTMLElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LeafletLayer | null>(null);
  const leafletRef = useRef<Leaflet | null>(null);
  const placingRef = useRef(placing);
  const onPlaceRef = useRef(onPlace);
  const pinsRef = useRef(people);
  const draftRef = useRef(draft);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    placingRef.current = placing;
    onPlaceRef.current = onPlace;
    pinsRef.current = people;
    draftRef.current = draft;
  }, [placing, onPlace, people, draft]);

  function draw() {
    const L = leafletRef.current;
    const layer = layerRef.current;
    const map = mapRef.current;
    if (!L || !layer || !map) return;
    layer.clearLayers();
    for (const pin of pinsRef.current) {
      if (pin.lat == null || pin.lng == null) continue;
      const marker = L.circleMarker([pin.lat, pin.lng], {
        radius: pin.self ? 10 : 8,
        color: theme.white,
        weight: 2,
        fillColor: pin.self ? theme.goldenrod : theme.forest,
        fillOpacity: 1,
      });
      marker.bindTooltip(escapeTooltip(`${pin.name} · ${pin.place}`));
      marker.addTo(layer);
    }
    const point = draftRef.current;
    if (point) {
      L.circleMarker([point.lat, point.lng], {
        radius: 12,
        color: theme.goldenrod,
        weight: 2,
        fillOpacity: 0,
      }).addTo(layer);
    }
    map.getContainer().style.cursor = placingRef.current ? 'crosshair' : '';
  }

  useEffect(() => {
    let cancelled = false;
    const node = hostNode(host.current);
    if (!node) {
      setFailed(true);
      return;
    }
    loadLeaflet()
      .then((L) => {
        if (cancelled || mapRef.current) return;
        leafletRef.current = L;
        const map = L.map(node);
        map.setView([center.lat, center.lng], 12);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; OpenStreetMap',
        }).addTo(map);
        layerRef.current = L.layerGroup().addTo(map);
        map.on('click', (event) => {
          if (!placingRef.current) return;
          onPlaceRef.current(event.latlng.lat, event.latlng.lng);
        });
        mapRef.current = map;
        window.setTimeout(() => map.invalidateSize(), 200);
        draw();
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    draw();
  }, [people, draft, placing]);

  return (
    <View className="mb-3">
      <View
        ref={host as never}
        accessibilityLabel="Mappa OpenStreetMap della comunità"
        className="h-[420px] w-full overflow-hidden rounded-3xl border border-mist bg-skyWash"
      />
      {failed ? (
        <Text className="font-sans text-[13px] leading-5 text-bark">
          La mappa non si è caricata. I punti sono nell’elenco qui sotto.
        </Text>
      ) : (
        <Text className="font-sans text-[13px] leading-5 text-bark">Dati mappa © OpenStreetMap</Text>
      )}
    </View>
  );
}
