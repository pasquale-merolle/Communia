import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const mobileRoot = path.resolve(__dirname, '../../..');

function read(rel: string) {
  return readFileSync(path.join(mobileRoot, rel), 'utf8');
}

describe('contratto introduzione', () => {
  const intro = read('app/introduzione.tsx');
  const figure = read('src/ui/organisms/IntroFigure.tsx');
  const porta = read('app/index.tsx');
  const onboarding = read('app/onboarding.tsx');
  const profilo = read('app/profilo.tsx');
  const appTemplate = read('src/ui/templates/AppTemplate.tsx');
  const store = read('src/data/store.tsx');

  it('quattro passi, testi Figma e telaio proprio', () => {
    expect(intro).toContain("title: 'Casa'");
    expect(intro).toContain("title: 'Dono'");
    expect(intro).toContain("title: 'Ritrovo'");
    expect(intro).toContain("title: 'Fiducia'");
    expect(intro).toContain("Ca' Bortolani");
    expect(intro).toContain('quando dai tempo il tuo saldo sale');
    expect(intro).toContain('<Em>bacheca</Em>');
    expect(intro).toContain('<Em>mappa</Em>');
    expect(intro).toContain('<Em>calendario</Em>');
    expect(intro).toContain('<Em>enciclopedia</Em>');
    expect(intro).toContain('si sceglie persona per persona');
    expect(intro).toContain('Entra in comunità');
    expect(intro).toContain('Torna al profilo');
    expect(intro).toContain('Salta');
    expect(intro).toContain('Passo ${index + 1} di 4');
    expect(intro).toContain('DisplayTitle');
    expect(intro).not.toContain("title: 'Lo spirito'");
    expect(intro).not.toContain("title: 'Gli scambi'");
    expect(intro).not.toContain('Da queste parti ci si dà una mano.');
    expect(intro).not.toContain('AppTemplate');
    expect(intro).not.toContain('GuestTemplate');
    expect(intro).not.toContain('TabBar');
    expect(intro).not.toContain('UserMenuButton');
    expect(intro).not.toContain('HeroMobile');
    expect(intro).not.toContain('figma.com');
  });

  it('illustrazioni da SVG locali, non pittogrammi geometrici', () => {
    const localSvg = read('src/ui/atoms/LocalSvg.tsx');
    expect(existsSync(path.join(mobileRoot, 'assets/intro/spirito.svg'))).toBe(true);
    expect(existsSync(path.join(mobileRoot, 'assets/intro/scambi.svg'))).toBe(true);
    expect(existsSync(path.join(mobileRoot, 'assets/intro/luoghi.svg'))).toBe(true);
    expect(existsSync(path.join(mobileRoot, 'assets/intro/cerchio.svg'))).toBe(true);
    expect(figure).toContain('spiritoXml');
    expect(figure).toContain('scambiXml');
    expect(figure).toContain('luoghiXml');
    expect(figure).toContain('cerchioXml');
    expect(figure).toContain('LocalSvg');
    expect(localSvg).toContain('SvgXml');
    expect(localSvg).toContain('xml: string');
    expect(localSvg).not.toContain('Image.resolveAssetSource');
    expect(figure).not.toContain('Image.resolveAssetSource');
    expect(figure).not.toContain('rounded-full');
    expect(figure).not.toContain('bg-[#7CB342]');
  });

  it('prima meta interna, Avanti non marca, Salta e fine marcano', () => {
    expect(porta).toContain('if (me && !me.introSeen) return <Redirect href="/introduzione" />');
    expect(onboarding).toContain('if (me && !me.introSeen) return <Redirect href="/introduzione" />');
    expect(appTemplate).toContain("if (!me.introSeen && pathname !== '/introduzione') return <Redirect href=\"/introduzione\" />");
    expect(intro).toContain('function goNext()');
    expect(intro).toContain('setStep((value) => value + 1)');
    expect(intro).toContain('void markIntroSeen().then(() => router.replace(dest))');
    expect(intro).toContain("const dest = reread ? '/profilo' : '/bacheca'");
    expect(store).toContain('markIntroSeen:');
    expect(store).toContain('introSeen: true');
    expect(store).toContain('if (!self || self.introSeen) return');
  });

  it('rilettura da profilo senza cancellare il segno', () => {
    expect(profilo).toContain('Rivedi l’introduzione');
    expect(profilo).toContain('href="/introduzione"');
    expect(store).toContain('if (!self || self.introSeen) return');
    expect(store).toContain('api.patchMe({ introSeen: true })');
  });
});
