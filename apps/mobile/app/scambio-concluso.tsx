import { normalizzaStatoScambio } from '@communia/domain';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatHours, formatWhen } from '@/src/domain/format';
import { kindLabel } from '@/src/domain/labels';
import { Body, Button, Note, TextLink, Title } from '@/src/ui/atoms';
import { AppTemplate } from '@/src/ui/templates';

export default function ScambioConclusoScreen() {
  return (
    <AppTemplate>
      <ScambioConcluso />
    </AppTemplate>
  );
}

function ScambioConcluso() {
  const { board, me, confirmExchange, withdrawExchange } = useCommunity();
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const confirmed = useMemo(
    () =>
      board.exchanges
        .filter((exchange) => normalizzaStatoScambio(exchange.status) === 'confermato')
        .sort((a, b) => (a.at < b.at ? 1 : -1)),
    [board.exchanges],
  );

  const toConfirm = useMemo(() => {
    if (!me) return [];
    return board.exchanges.filter(
      (exchange) =>
        normalizzaStatoScambio(exchange.status) === 'attesa' &&
        exchange.proposedBy !== me.id &&
        exchange.participantIds.includes(me.id),
    );
  }, [board.exchanges, me]);

  const waiting = useMemo(() => {
    if (!me) return [];
    return board.exchanges.filter(
      (exchange) =>
        normalizzaStatoScambio(exchange.status) === 'attesa' && exchange.proposedBy === me.id,
    );
  }, [board.exchanges, me]);

  if (!me) return null;

  const empty =
    confirmed.length === 0 && toConfirm.length === 0 && waiting.length === 0;

  function personName(id: string) {
    return board.people.find((person) => person.id === id)?.name ?? 'qualcuno';
  }

  function exchangeDetail(exchange: (typeof board.exchanges)[number]) {
    const otherId = exchange.participantIds.find((personId) => personId !== me?.id);
    const otherName = otherId ? personName(otherId) : 'qualcuno';
    const ore =
      exchange.kind === 'banca' && exchange.hours != null
        ? ` · ${formatHours(exchange.hours)}`
        : '';
    return (
      <View key={exchange.id} className="mb-3 rounded-3xl border border-mist bg-paper p-4">
        <Body>{exchange.summary}</Body>
        <Body>{`${kindLabel[exchange.kind]}${ore} · con ${otherName}`}</Body>
      </View>
    );
  }

  return (
    <View>
      <Text className="font-sans text-5xl leading-tight text-leafInk">{confirmed.length}</Text>
      <Body>
        Questo è il numero degli scambi confermati nella comunità. Le proposte in attesa e i messaggi non entrano nel
        conto: entra il gesto che l’altra persona ha confermato.
      </Body>
      <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      <TextLink href="/profilo">Guarda reputazione e ore</TextLink>
      {toConfirm.length > 0 ? (
        <View className="mt-4">
          <Title>Da confermare</Title>
          {toConfirm.map((exchange) => (
            <View key={exchange.id} className="mb-3">
              {exchangeDetail(exchange)}
              <Button
                label="Conferma"
                onPress={() => {
                  if (busyId) return;
                  setBusyId(exchange.id);
                  setError('');
                  void confirmExchange(exchange.id).then((result) => {
                    setBusyId(null);
                    if (!result.ok) setError(result.reason);
                  });
                }}
              />
            </View>
          ))}
        </View>
      ) : null}
      {waiting.length > 0 ? (
        <View className="mt-4">
          <Title>In attesa</Title>
          {waiting.map((exchange) => (
            <View key={exchange.id} className="mb-3">
              {exchangeDetail(exchange)}
              <Button
                label="Ritira"
                kind="ghost"
                onPress={() => {
                  if (busyId) return;
                  setBusyId(exchange.id);
                  setError('');
                  void withdrawExchange(exchange.id).then((result) => {
                    setBusyId(null);
                    if (!result.ok) setError(result.reason);
                  });
                }}
              />
            </View>
          ))}
        </View>
      ) : null}
      {confirmed.length > 0 ? (
        <View className="mt-4">
          {confirmed.map((exchange) => {
            const names = exchange.participantIds.map((personId) => personName(personId)).join(' e ');
            return (
              <Body key={exchange.id}>
                {`${formatWhen(exchange.at, false)} · ${kindLabel[exchange.kind]} · ${names} · ${exchange.summary}`}
              </Body>
            );
          })}
        </View>
      ) : null}
      {empty ? <Body>Ancora nessuno. Un messaggio non entra in questo elenco.</Body> : null}
      {error ? <Note>{error}</Note> : null}
    </View>
  );
}