import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Body, Meta, TextLink, Title } from '@/src/ui/atoms';
import { copyText } from '@/src/ui/position';
import { AppTemplate } from '@/src/ui/templates';

export default function InvitaScreen() {
  return (
    <AppTemplate>
      <Invita />
    </AppTemplate>
  );
}

function Invita() {
  const { me, activeCommunityName, issueInvite } = useCommunity();
  const [copied, setCopied] = useState(false);
  const [invite, setInvite] = useState<Awaited<ReturnType<typeof issueInvite>>>(null);

  useEffect(() => {
    void issueInvite().then(setInvite);
  }, [issueInvite]);

  if (!me) return null;
  const link = invite?.webUrl ?? '';
  const shareText = invite?.shareText ?? link;

  return (
    <View>
      <Title>Invita una persona</Title>
      <Body>
        {`Manda questo invito per ${activeCommunityName}. Chi lo apre entra solo qui, non nelle altre comunità che hai.`}
      </Body>
      <Body>
        Chi apre il link scrive nome, luogo e due righe sulla persona. Poi sceglie se entrare come membro o
        referente.
      </Body>
      <View className="mb-3 rounded-3xl border border-mist bg-paper p-4">
        <Text selectable className="font-sans text-base leading-6 text-leafText">
          {shareText}
        </Text>
      </View>
      {link ? <TextLink href={link}>Apri l’invito</TextLink> : null}
      <TextLink
        onPress={() => {
          copyText(shareText).then((ok) => setCopied(ok));
        }}
      >
        Copia il link
      </TextLink>
      {copied ? <Body>Link copiato.</Body> : null}
      {invite?.code ? <Meta>{`Il codice del tuo invito è ${invite.code}.`}</Meta> : null}
    </View>
  );
}