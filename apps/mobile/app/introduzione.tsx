import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCommunity } from '@/src/data/store';
import { Body, Button, Title } from '@/src/ui/atoms';
import { LogoEsteso } from '@/src/ui/atoms/LogoEsteso';
import { IntroFigure } from '@/src/ui/organisms/IntroFigure';

const steps = [
  {
    title: 'Lo spirito',
    lead: 'Da queste parti ci si dà una mano.',
    body: 'Communia nasce intorno a Ca Bortolani, in Valsamoggia. Non è un negozio né un social: è uno spazio per i vicini che si conoscono, o che vogliono conoscersi piano piano. Si offre quello che avanza, si chiede quando serve, senza mettere un prezzo su ogni favore. L’idea è restare vicini anche quando non si passa ogni giorno davanti alla stessa porta.',
    figure: 'spirito' as const,
  },
  {
    title: 'Gli scambi',
    lead: 'Si passa di mano in mano.',
    body: 'In Communia uno scambio è quando qualcosa passa davvero: un cesto di verdure, un’ora in orto, un passaggio in macchina, un aiuto in casa. Per tenerne traccia usiamo le ore: dare tempo alla comunità fa salire il saldo, riceverlo lo fa scendere. Non è un debito in denaro e non è una multa — è un modo per ricordare chi ha dato una mano e chi l’ha ricevuta. Scrivere in chat non conta come scambio finché non avete messo qualcosa in comune.',
    figure: 'scambi' as const,
  },
  {
    title: 'I luoghi',
    lead: 'Quattro posti, una comunità.',
    body: 'La bacheca è dove si chiede e si offre: annunci chiari, senza rumore. La mappa mostra chi abita da queste parti e dove, se lo vuoi, ti trovi — non serve segnare la porta di casa. Il calendario raccoglie incontri, mercatini e giornate in comune. L’enciclopedia tiene quello che si impara insieme: una ricetta, un nome di pianta, un gesto che vale la pena ripetere. Non sono quattro app diverse: sono gli angoli della stessa comunità.',
    figure: 'luoghi' as const,
  },
  {
    title: 'Il cerchio',
    lead: 'Sei dentro perché qualcuno ti ha invitato.',
    body: 'Non c’è un’iscrizione aperta. Ogni persona entra con un codice di chi è già dentro: così il cerchio resta vicino, non anonimo. Quando ti senti pronto, puoi invitare a tua volta un vicino con un link tuo. Non è un numero da diffondere: è una scelta, persona per persona, come quando passi il nome di qualcuno di cui ti fidi.',
    figure: 'cerchio' as const,
  },
];

export default function Introduzione() {
  const { ready, me, markIntroSeen } = useCommunity();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const desktop = width >= 1024;
  const [step, setStep] = useState(0);
  const reread = Boolean(me?.introSeen);
  const current = steps[step]!;
  const last = step === steps.length - 1;
  const primary = last ? (reread ? 'Torna al profilo' : 'Entra in comunità') : 'Avanti';

  if (!ready) return <View className="flex-1 bg-linen" />;
  if (!me) return <Redirect href="/" />;

  function goNext() {
    if (!last) {
      setStep((value) => value + 1);
      return;
    }
    const dest = reread ? '/profilo' : '/bacheca';
    void markIntroSeen().then(() => router.replace(dest));
  }

  function skip() {
    const dest = reread ? '/profilo' : '/bacheca';
    void markIntroSeen().then(() => router.replace(dest));
  }

  const content = (
    <View className={`flex-1 px-6 ${desktop ? 'max-w-[440px] self-center justify-center' : ''}`}>
      <View className="pt-2">
        <LogoEsteso />
      </View>
      <View className="items-center py-6" accessible={false}>
        <IntroFigure kind={current.figure} />
      </View>
      <View className="mb-5 flex-row justify-center gap-2">
        {steps.map((_, index) => (
          <View
            key={index}
            accessibilityLabel={`Passo ${index + 1} di 4`}
            className={`h-2 w-2 rounded-full ${index === step ? 'bg-forest' : 'bg-mist'}`}
          />
        ))}
      </View>
      <Title>{current.title}</Title>
      <Body>{current.lead}</Body>
      <Body>{current.body}</Body>
      <View className="mt-auto pb-2">
        <Button label={primary} onPress={goNext} />
        <Pressable accessibilityRole="link" onPress={skip} className="mt-3 items-center">
          <Text className="font-sans text-base text-leafInk underline">Salta</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-linen" style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }}>
      {content}
    </View>
  );
}
