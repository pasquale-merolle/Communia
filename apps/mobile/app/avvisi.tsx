import { useRouter, type Href } from 'expo-router';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { Body, Button } from '@/src/ui/atoms';
import { ListRow } from '@/src/ui/molecules';
import { AppTemplate } from '@/src/ui/templates';

export default function AvvisiScreen() {
  return (
    <AppTemplate>
      <Avvisi />
    </AppTemplate>
  );
}

function Avvisi() {
  const { board, me, markAlert, acceptPendingInvite } = useCommunity();
  const router = useRouter();
  if (!me) return null;
  const alerts = [...board.alerts].sort((a, b) => (a.at < b.at ? 1 : -1));

  function inviteTitle(alert: (typeof alerts)[number]): string {
    if (alert.kind !== 'pending_invite' || !alert.communityId) return alert.body;
    const community = board.communities.find((item) => item.id === alert.communityId);
    return `Invito in ${community?.name ?? 'un’altra comunità'}`;
  }

  return (
    <View>
      <Body>Messaggi, scambi conclusi e eventi. Niente suoni e niente invii fuori dall’app.</Body>
      {alerts.length === 0 ? <Body>Nessun avviso.</Body> : null}
      {alerts.map((alert) => (
        <View key={alert.id} className="mb-1">
          <ListRow
            title={inviteTitle(alert)}
            meta={alert.read ? 'Letto' : 'Nuovo'}
            body={alert.kind === 'pending_invite' ? alert.body : formatWhen(alert.at)}
            unread={!alert.read}
            onPress={() => {
              if (alert.kind === 'pending_invite') {
                markAlert(alert.id);
                return;
              }
              markAlert(alert.id);
              if (alert.href) router.push(alert.href as Href);
            }}
          />
          {alert.kind === 'pending_invite' ? (
            <Button
              label="Accetta"
              onPress={() => {
                void acceptPendingInvite(alert.id).then((result) => {
                  if (!result.ok) return;
                  router.push(
                    `/scelta-ruolo?comunita=${encodeURIComponent(alert.communityId ?? '')}` as Href,
                  );
                });
              }}
            />
          ) : null}
        </View>
      ))}
    </View>
  );
}