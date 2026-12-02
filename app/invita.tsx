import { useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Shell } from '@/src/ui/Shell';
import { copyText, currentOrigin } from '@/src/ui/position';
import { styles } from '@/src/ui/theme';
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
      <Text accessibilityRole="header" style={styles.h1}>
        Invita una persona
      </Text>
      <Text style={styles.body}>
        Manda questo link a chi abita da queste parti. Chi lo apre scrive nome, luogo e due righe. Non esiste un’iscrizione aperta.
      </Text>
      <View style={styles.card}>
        <Text selectable style={styles.body}>
          {link}
        </Text>
      </View>
      <TextLink href={link}>Apri l’invito</TextLink>
      <PressCopy
        onPress={() => {
          copyText(link).then((ok) => setCopied(ok));
        }}
      />
      {copied ? <Text style={styles.ok}>Link copiato.</Text> : null}
      <Text style={styles.muted}>Il codice del tuo invito è {me.inviteCode}.</Text>
    </View>
  );
}

function PressCopy({ onPress }: { onPress: () => void }) {
  return (
    <Text accessibilityRole="link" onPress={onPress} style={styles.textLink}>
      Copia il link
    </Text>
  );
}
