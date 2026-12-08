import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const mobileRoot = path.resolve(__dirname, '../../..');

function read(rel: string) {
  return readFileSync(path.join(mobileRoot, rel), 'utf8');
}

describe('contratto mappa', () => {
  const mappa = read('app/mappa.tsx');
  const profilo = read('app/profilo.tsx');
  const onboarding = read('app/onboarding.tsx');
  const communityMap = read('src/ui/organisms/CommunityMap.tsx');
  const dock = read('src/ui/molecules/MapDock.tsx');
  const pin = read('src/ui/molecules/MapPin.tsx');
  const osm = read('src/ui/organisms/OsmMap.tsx');
  const tooltip = read('src/ui/molecules/MapTooltip.tsx');
  const panel = read('src/ui/organisms/MapPanel.tsx');
  const legend = read('src/ui/molecules/MapLegend.tsx');
  const theme = read('src/ui/theme.ts');
  const banner = read('src/ui/molecules/MapRouteBanner.tsx');

  it('overlay dock sulla carta, niente Button sotto la mappa', () => {
    expect(mappa).toContain('<CommunityMap');
    expect(mappa).toContain('chrome');
    expect(mappa).not.toMatch(/from '@\/src\/ui\/atoms'[\s\S]*Button/);
    expect(mappa).not.toContain('<Button');
    expect(communityMap).toContain('absolute bottom-3 right-3');
    expect(communityMap).toContain('<MapDock');
    expect(dock).toContain("gps: 'Usa la posizione GPS'");
    expect(dock).toContain("put: 'Metti la posizione'");
    expect(dock).toContain("move: 'Sposta la posizione'");
    expect(dock).toContain("remove: 'Togli la posizione'");
    expect(dock).toContain("route: 'Calcola percorso'");
    expect(dock).toContain('accessibilityLabel={label}');
    expect(dock).toContain('width: labeled ? undefined : 44');
  });

  it('copy posizione su mappa e profilo; onboarding può restare punto', () => {
    expect(mappa).toContain(
      'Ogni persona mette la posizione che vuole, anche solo il paese. La distanza è in linea d’aria.',
    );
    expect(mappa).toContain('Senza posizione sulla carta');
    expect(mappa).toContain('posizione non messa');
    expect(mappa).not.toMatch(/punto/i);
    expect(profilo).toContain('La tua posizione');
    expect(profilo).toContain('Non hai ancora messo una posizione.');
    expect(profilo).toContain('Scegli la posizione sulla mappa');
    expect(profilo).toContain('Togli la posizione');
    expect(profilo).not.toMatch(/punto/i);
    expect(onboarding).toContain('Il punto sulla mappa è facoltativo.');
    expect(onboarding).toContain('Metti un punto sulla mappa');
    expect(communityMap).toContain('Tocca la mappa nella posizione che vuoi mostrare.');
  });

  it('pin avatar e colori memberKind', () => {
    expect(pin).toContain('<Avatar');
    expect(pin).toContain('memberKindColor[kind]');
    expect(pin).toContain('theme.goldenrod');
    expect(osm).toContain('pin.photo');
    expect(osm).toContain('memberKindColor[pin.kind]');
    expect(osm).toContain('theme.goldenrod');
    expect(theme).toContain('persona: theme.forest');
    expect(theme).toContain('associazione: theme.olive');
    expect(theme).toContain('impresa: theme.bark');
    expect(theme).toContain('gruppo: theme.sky');
    expect(theme).toContain("forest: '#1F6B32'");
    expect(theme).toContain("olive: '#6B8E23'");
    expect(theme).toContain("bark: '#8B4513'");
    expect(theme).toContain("sky: '#87CEEB'");
    expect(legend).toContain('Tipi');
    expect(legend).toContain('memberKindLabel[kind]');
  });

  it('hover desktop tooltip, tap/click pannello', () => {
    expect(communityMap).toContain('desktop && hover');
    expect(communityMap).toContain('selectedId !== hovered.id');
    expect(communityMap).toContain('setSelectedId(id)');
    expect(communityMap).toContain("desktop ? 'bottom-0 left-0 top-0' : 'bottom-0 left-0 right-0'");
    expect(osm).toContain('mouseover');
    expect(osm).toContain('onSelect(pin.id)');
    expect(tooltip).toContain('Calcola percorso');
    expect(panel).toContain('Annunci aperti');
    expect(panel).toContain('Scrivi');
    expect(panel).toContain('Calcola percorso');
    expect(panel).toContain('w-[320px]');
    expect(panel).toContain('rounded-t-[20px]');
  });

  it('percorso: banner scelta, tracciato ed errore', () => {
    expect(communityMap).toContain('Scegli la partenza, poi l’arrivo.');
    expect(communityMap).toContain('Due persone o due posizioni sulla carta.');
    expect(communityMap).toContain('Non riesco a calcolare il percorso.');
    expect(communityMap).toContain('Riprova quando la rete risponde.');
    expect(banner).toContain("tone === 'error' ? 'border-mist bg-note'");
    expect(osm).toContain('color: theme.forest');
  });

  it('geometria percorso [lat, lng] come il contratto API, senza swap', () => {
    const routeLine = read('src/ui/routeLine.ts');
    expect(communityMap).not.toMatch(/\[lng,\s*lat\]/);
    expect(routeLine).not.toMatch(/\[lng,\s*lat\]/);
    expect(communityMap).toContain("from '@/src/ui/routeLine'");
  });
});
