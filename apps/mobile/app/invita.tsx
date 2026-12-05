import { useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Body, Meta, TextLink, Title } from '@/src/ui/atoms';
import { copyText, currentOrigin } from '@/src/ui/position';
import { AppTemplate } from '@/src/ui/templates';

export default function InvitaScreen() {
  return (
    <AppTemplate>
      <Invita />
    </AppTemplate>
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
      <Title>Invita una persona</Title>
      <Body>
        Manda questo link a chi abita da queste parti. Chi lo apre scrive nome, luogo e due righe.
      </Body>
      <View className="mb-3 rounded-3xl border border-mist bg-paper p-4">
        <Text selectable className="font-sans text-base leading-6 text-leafText">
          {link}
        </Text>
      </View>
      <TextLink href={link}>Apri l’invito</TextLink>
      <TextLink
        onPress={() => {
          copyText(link).then((ok) => setCopied(ok));
        }}
      >
        Copia il link
      </TextLink>
      {copied ? <Body>Link copiato.</Body> : null}
      <Meta>{`Il codice del tuo invito è ${me.inviteCode}.`}</Meta>
    </View>
  );
}
