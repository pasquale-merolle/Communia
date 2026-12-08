import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { kindLabel, kinds } from '@/src/domain/labels';
import type { Kind } from '@/src/domain/types';
import { Body, Button, Meta, Note, TextLink } from '@/src/ui/atoms';
import { ChoiceGroup, Field } from '@/src/ui/molecules';
import { AppTemplate } from '@/src/ui/templates';

export default function ConcludiScreen() {
  const params = useLocalSearchParams<{ annuncio?: string }>();
  const heroTitle = typeof params.annuncio === 'string' ? 'Chiudi il cerchio' : 'Proponi uno scambio';
  return (
    <AppTemplate title={heroTitle}>
      <Concludi />
    </AppTemplate>
  );
}

function Concludi() {
  const params = useLocalSearchParams<{ con?: string; annuncio?: string }>();
  const { board, me, proposeExchange } = useCommunity();
  const router = useRouter();
  const notice =
    typeof params.annuncio === 'string'
      ? board.notices.find((item) => item.id === params.annuncio)
      : undefined;
  const suggested =
    typeof params.con === 'string'
      ? params.con
      : notice && notice.authorId !== me?.id
        ? notice.authorId
        : '';
  const [otherId, setOtherId] = useState(suggested);
  const [kind, setKind] = useState<Kind>(notice?.kind ?? 'scambio');
  const [summary, setSummary] = useState('');
  const [hours, setHours] = useState('');
  const [giver, setGiver] = useState<'io' | 'altra'>('io');
  const [score, setScore] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!me) return null;
  const others = board.people.filter((person) => person.id !== me.id);

  return (
    <View>
      <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      <Body>
        Vale se il dono, lo scambio, il prestito o le ore hanno portato qualcosa a tutte e due le persone. Il messaggio
        non entra nel conto.
      </Body>
      <ChoiceGroup
        label="Con chi"
        value={otherId}
        options={others.map((person) => ({ value: person.id, label: person.name }))}
        onChange={setOtherId}
      />
      <ChoiceGroup
        label="Tipo"
        value={kind}
        options={kinds.map((item) => ({ value: item, label: kindLabel[item] }))}
        onChange={setKind}
      />
      <Field label="Che cosa è successo" value={summary} onChangeText={setSummary} multiline />
      {kind === 'banca' ? (
        <View>
          <Field label="Quante ore" hint="Per esempio 2 o 1,5." value={hours} onChangeText={setHours} />
          <ChoiceGroup
            label="Chi ha dato le ore"
            value={giver}
            options={[
              { value: 'io', label: 'Io' },
              { value: 'altra', label: 'L’altra persona' },
            ]}
            onChange={setGiver}
          />
        </View>
      ) : null}
      <ChoiceGroup
        label="Com’è andata, da 1 a 5"
        value={String(score)}
        options={[1, 2, 3, 4, 5].map((value) => ({ value: String(value), label: String(value) }))}
        onChange={(value) => setScore(Number(value))}
      />
      <Meta>L’altra persona deve confermare. Fino ad allora reputazione e ore non si muovono.</Meta>
      {error ? <Note>{error}</Note> : null}
      <Button
        label="Proponi lo scambio"
        onPress={() => {
          if (busy) return;
          setBusy(true);
          setError('');
          void proposeExchange({
            otherId,
            kind,
            summary,
            score,
            hours,
            giver,
            noticeId: notice?.id ?? null,
          }).then((result) => {
            setBusy(false);
            if (!result.ok) {
              setError(result.reason);
              return;
            }
            router.replace('/scambio-concluso');
          });
        }}
      />
    </View>
  );
}