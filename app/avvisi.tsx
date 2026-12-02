import { useRouter, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { Shell } from '@/src/ui/Shell';
import { styles } from '@/src/ui/theme';

export default function AvvisiScreen() {
  return (
    <Shell>
      <Avvisi />
    </Shell>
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
      <Text accessibilityRole="header" style={styles.h1}>
        Avvisi
      </Text>
      <Text style={styles.lead}>Messaggi, scambi conclusi e eventi. Niente suoni e niente invii fuori dall’app.</Text>
      {alerts.length === 0 ? <Text style={styles.body}>Nessun avviso.</Text> : null}
      {alerts.map((alert) => (
        <Pressable
          key={alert.id}
          accessibilityRole="link"
          onPress={() => {
            markAlert(alert.id);
            if (alert.href) router.push(alert.href as Href);
          }}
          style={styles.card}
        >
          <Text style={styles.meta}>{alert.read ? 'Letto' : 'Nuovo'}</Text>
          <Text style={[styles.body, alert.read ? null : { fontWeight: '700' }]}>{alert.body}</Text>
          <Text style={styles.muted}>{formatWhen(alert.at)}</Text>
        </Pressable>
      ))}
    </View>
  );
}
