import { useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';
import { copyText, currentOrigin } from '@/src/ui/position';
import { TextLink } from '@/src/ui/ui';

export default function InvitaScreen() {
  return (
    <Shell>
      <Invita />
    </Shell>
  );
}

function Invita() {
  const { me } = useCommunity();
  const [copied, setCopied] = useState(false);
  if (!me) return null;
  const origin = currentOrigin();
  const link = `${origin || ''}/onboarding?codice=${me.inviteCode}`;

  return (
    <View>
      <Text accessibilityRole="header" className={classes.h1}>
        Invita una persona
      </Text>
      <Text className={classes.body}>
        Manda questo link a chi abita da queste parti. Chi lo apre scrive nome, luogo e due righe. Non esiste un’iscrizione aperta.
      </Text>
      <View className={classes.card}>
        <Text selectable className={classes.body}>
          {link}
        </Text>
      </View>
      <TextLink href={link}>Apri l’invito</TextLink>
      <PressCopy
        onPress={() => {
          copyText(link).then((ok) => setCopied(ok));
        }}
      />
      {copied ? <Text className={classes.ok}>Link copiato.</Text> : null}
      <Text className={classes.muted}>Il codice del tuo invito è {me.inviteCode}.</Text>
    </View>
  );
}

function PressCopy({ onPress }: { onPress: () => void }) {
  return (
    <Text accessibilityRole="link" onPress={onPress} className={classes.textLink}>
      Copia il link
    </Text>
  );
}
