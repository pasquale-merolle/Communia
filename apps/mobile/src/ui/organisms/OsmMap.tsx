'use dom';

import { divIcon, latLngBounds } from 'leaflet';
import { useEffect, useState } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet';

import { center } from '@/src/data/config';
import { memberKindColor, theme } from '@/src/ui/theme';
import type { MemberKind } from '@/src/domain/types';

import 'leaflet/dist/leaflet.css';

export type OsmPin = {
  id: string;
  lat: number;
  lng: number;
  name: string;
  photo: string;
  kind: MemberKind;
  self: boolean;
};

export type OsmHover = { id: string; x: number; y: number };

type Props = {
  pins: OsmPin[];
  route: [number, number][] | null;
  clickMode: 'none' | 'place' | 'route';
  onPlace: (lat: number, lng: number) => Promise<void>;
  onSelect: (id: string) => Promise<void>;
  onHover: (hover: OsmHover | null) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

const CLUSTER_PX = 48;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}

function pinHtml(pin: OsmPin): string {
  const ring = pin.self ? 34 : 36;
  const face = pin.self ? 26 : 28;
  const gold = pin.self ? theme.goldenrod : 'transparent';
  const color = memberKindColor[pin.kind];
  const inner = pin.photo
    ? `<img src="${escapeHtml(pin.photo)}" alt="" width="${face}" height="${face}" style="width:${face}px;height:${face}px;border-radius:999px;object-fit:cover;display:block"/>`
    : `<div style="width:${face}px;height:${face}px;border-radius:999px;background:#F3E6D8;display:flex;align-items:center;justify-content:center;font:600 11px system-ui,sans-serif;color:${theme.leafInk}">${escapeHtml(pin.name.trim().charAt(0) || '?')}</div>`;
  return `<div style="width:40px;height:40px;border-radius:20px;border:2px solid ${gold};display:flex;align-items:center;justify-content:center;box-sizing:border-box">
    <div style="width:${ring}px;height:${ring}px;border-radius:999px;border:2px solid ${color};display:flex;align-items:center;justify-content:center;background:#FFFEF6;box-sizing:border-box;overflow:hidden">${inner}</div>
  </div>`;
}

function groups(pins: OsmPin[], map: ReturnType<typeof useMap>) {
  const placed = pins.map((pin) => {
    const point = map.latLngToContainerPoint([pin.lat, pin.lng]);
    return { pin, x: point.x, y: point.y };
  });
  const used = new Set<string>();
  const singles: OsmPin[] = [];
  const clusters: { pins: OsmPin[]; lat: number; lng: number; count: number }[] = [];
  for (const item of placed) {
    if (used.has(item.pin.id)) continue;
    const members = [item];
    used.add(item.pin.id);
    for (const other of placed) {
      if (used.has(other.pin.id)) continue;
      if (Math.hypot(other.x - item.x, other.y - item.y) <= CLUSTER_PX) {
        members.push(other);
        used.add(other.pin.id);
      }
    }
    if (members.length === 1) {
      singles.push(item.pin);
    } else {
      clusters.push({
        pins: members.map((member) => member.pin),
        lat: members.reduce((sum, member) => sum + member.pin.lat, 0) / members.length,
        lng: members.reduce((sum, member) => sum + member.pin.lng, 0) / members.length,
        count: members.length,
      });
    }
  }
  return { singles, clusters };
}

function MapBridge({
  pins,
  clickMode,
  onPlace,
  onSelect,
  onHover,
}: Omit<Props, 'route' | 'dom'>) {
  const map = useMap();
  const [, setTick] = useState(0);

  useMapEvents({
    click(event) {
      if (clickMode === 'none') return;
      void onPlace(event.latlng.lat, event.latlng.lng);
    },
    moveend: () => setTick((value) => value + 1),
    zoomend: () => setTick((value) => value + 1),
  });

  useEffect(() => {
    if (pins.length === 0) {
      map.setView([center.lat, center.lng], 12);
    } else if (pins.length === 1) {
      map.setView([pins[0].lat, pins[0].lng], 14);
    } else {
      map.fitBounds(
        latLngBounds(pins.map((pin) => [pin.lat, pin.lng] as [number, number])),
        { padding: [48, 48], maxZoom: 15 },
      );
    }
    const timer = window.setTimeout(() => map.invalidateSize(), 80);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pins.map((pin) => `${pin.id}:${pin.lat}:${pin.lng}`).join('|')]);

  useEffect(() => {
    map.getContainer().style.cursor = clickMode === 'none' ? '' : 'crosshair';
  }, [clickMode, map]);

  const { singles, clusters } = groups(pins, map);

  return (
    <>
      {clusters.map((cluster) => (
        <Marker
          key={`c-${cluster.pins.map((pin) => pin.id).join('-')}`}
          position={[cluster.lat, cluster.lng]}
          icon={divIcon({
            className: 'communia-cluster',
            html: `<div class="communia-cluster-dot">${cluster.count}</div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
          })}
          eventHandlers={{
            click: (event) => {
              event.originalEvent.stopPropagation();
              map.fitBounds(
                latLngBounds(cluster.pins.map((pin) => [pin.lat, pin.lng] as [number, number])),
                { padding: [40, 40], maxZoom: 16 },
              );
            },
          }}
        />
      ))}
      {singles.map((pin) => (
        <Marker
          key={pin.id}
          position={[pin.lat, pin.lng]}
          icon={divIcon({
            className: 'communia-pin',
            html: pinHtml(pin),
            iconSize: [40, 40],
            iconAnchor: [20, 20],
          })}
          eventHandlers={{
            click: (event) => {
              event.originalEvent.stopPropagation();
              if (clickMode === 'place') return;
              void onSelect(pin.id);
            },
            mouseover: () => {
              if (clickMode !== 'none') return;
              const point = map.latLngToContainerPoint([pin.lat, pin.lng]);
              void onHover({ id: pin.id, x: point.x, y: point.y });
            },
            mouseout: () => {
              void onHover(null);
            },
          }}
        />
      ))}
    </>
  );
}

export default function OsmMap({ pins, route, clickMode, onPlace, onSelect, onHover, dom }: Props) {
  void dom;
  return (
    <div style={{ width: '100%', height: '100%', background: theme.sky }}>
      <style>{`
        .leaflet-container { width: 100%; height: 100%; font-family: system-ui, sans-serif; z-index: 0; background: ${theme.sky}; }
        .leaflet-container img { max-width: none !important; }
        .communia-cluster, .communia-pin { background: transparent; border: none; }
        .communia-cluster-dot {
          width: 36px; height: 36px; border-radius: 18px; display: flex; align-items: center; justify-content: center;
          background: ${theme.paper}; color: ${theme.leafInk}; border: 2px solid ${theme.forest};
          font: 600 13px system-ui, sans-serif;
        }
      `}</style>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
        attributionControl
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={18}
        />
        {route && route.length > 1 ? (
          <Polyline positions={route} pathOptions={{ color: theme.forest, weight: 4, opacity: 0.9 }} />
        ) : null}
        <MapBridge pins={pins} clickMode={clickMode} onPlace={onPlace} onSelect={onSelect} onHover={onHover} />
      </MapContainer>
    </div>
  );
}
