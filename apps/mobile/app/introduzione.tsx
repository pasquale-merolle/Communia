import { Redirect, useRouter } from 'expo-router';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCommunity } from '@/src/data/store';
import { Body, Button, DisplayTitle, Label } from '@/src/ui/atoms';
import { LogoEsteso } from '@/src/ui/atoms/LogoEsteso';
import { IntroFigure } from '@/src/ui/organisms/IntroFigure';

const steps = [
  {
    title: 'Casa',
    figure: 'spirito' as const,
    body: `Communia nasce intorno a Ca' Bortolani, in Valsamoggia. Non è un negozio e nemmeno un social: è uno spazio per vicini che si conoscono già, o che hanno voglia di farlo, con calma. Si offre quello che avanza e si chiede quello che serve, senza dare un prezzo a ogni favore. Così si resta vicini anche quando non ci si incrocia tutti i giorni.`,
  },
  {
    title: 'Dono',
    figure: 'scambi' as const,
    body: `In Communia c'è uno scambio quando qualcosa passa davvero da una persona all'altra: un cesto di verdure, un'ora nell'orto, un passaggio in macchina, un aiuto in casa. Per tenerne traccia usiamo le ore: quando dai tempo il tuo saldo sale, quando ne ricevi scende. Non è un debito in denaro né una multa, è solo un modo per ricordare chi ha dato una mano e chi l'ha ricevuta.`,
  },
  {
    title: 'Ritrovo',
    figure: 'luoghi' as const,
  },
  {
    title: 'Fiducia',
    figure: 'cerchio' as const,
    body: `In Communia si entra con il codice di qualcuno che c'è già. Così il cerchio resta fatto di vicini, non di sconosciuti. Quando ti senti pronto, puoi invitare qualcuno con un link tutto tuo. Non è da far girare a caso: si sceglie persona per persona, come quando fai il nome di qualcuno di cui ti fidi.`,
  },
];

function Em({ children }: { children: string }) {
  return <Text className="font-sans font-bold text-base leading-6 text-leafText">{children}</Text>;
}

function RitrovoBody() {
  return (
    <Body>
      In <Em>bacheca</Em> si chiede e si offre, con annunci chiari e senza rumore. Sulla <Em>mappa</Em> vedi chi
      abita da queste parti e, se vuoi, ti fai trovare anche tu, senza bisogno di indicare la porta di casa. Il{' '}
      <Em>calendario</Em> raccoglie incontri, mercatini e giornate insieme. L{'\''}
      <Em>enciclopedia</Em> custodisce quello
      che impariamo: una ricetta, il nome di una pianta, un gesto che vale la pena ripetere. Non sono quattro app
      diverse, ma quattro angoli dello stesso posto.
    </Body>
  );
}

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

  return (
    <View
      className="flex-1 bg-linen"
      style={{
        paddingTop: Math.max(insets.top, desktop ? 8 : 48),
        paddingBottom: Math.max(insets.bottom, desktop ? 8 : 28),
      }}
    >
      <View className={`flex-1 ${desktop ? 'w-full max-w-[440px] self-center gap-4 px-7' : 'gap-3 px-6'}`}>
        <LogoEsteso />
        <View className="items-center">
          <IntroFigure kind={current.figure} desktop={desktop} />
        </View>
        <View className="flex-row justify-center gap-2">
          {steps.map((_, index) => (
            <View
              key={index}
              accessibilityLabel={`Passo ${index + 1} di 4`}
              className={`h-2 w-2 rounded-full ${index === step ? 'bg-forest' : 'bg-mist'}`}
            />
          ))}
        </View>
        <DisplayTitle>{current.title}</DisplayTitle>
        {current.title === 'Ritrovo' ? <RitrovoBody /> : <Body>{current.body}</Body>}
        <View className="flex-1" />
        <Button label={primary} onPress={goNext} wide />
        <Pressable accessibilityRole="link" onPress={skip} className="items-center">
          <Label>Salta</Label>
        </Pressable>
      </View>
    </View>
  );
}
