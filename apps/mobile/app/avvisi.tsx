import { useRouter, type Href } from 'expo-router';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { Body } from '@/src/ui/atoms';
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
  const { board, me, markAlert } = useCommunity();
  const router = useRouter();
  if (!me) return null;
  const alerts = board.alerts
    .filter((alert) => alert.userId === me.id)
    .sort((a, b) => (a.at < b.at ? 1 : -1));

  return (
    <View>
      <Body>Messaggi, scambi conclusi e eventi. Niente suoni e niente invii fuori dall’app.</Body>
      {alerts.length === 0 ? <Body>Nessun avviso.</Body> : null}
      {alerts.map((alert) => (
        <ListRow
          key={alert.id}
          title={alert.body}
          meta={alert.read ? 'Letto' : 'Nuovo'}
          body={formatWhen(alert.at)}
          unread={!alert.read}
          onPress={() => {
            markAlert(alert.id);
            if (alert.href) router.push(alert.href as Href);
          }}
        />
      ))}
    </View>
  );
}
