import { useRouter, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';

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
      <Text accessibilityRole="header" className={classes.h1}>
        Avvisi
      </Text>
      <Text className={classes.lead}>Messaggi, scambi conclusi e eventi. Niente suoni e niente invii fuori dall’app.</Text>
      {alerts.length === 0 ? <Text className={classes.body}>Nessun avviso.</Text> : null}
      {alerts.map((alert) => (
        <Pressable
          key={alert.id}
          accessibilityRole="link"
          onPress={() => {
            markAlert(alert.id);
            if (alert.href) router.push(alert.href as Href);
          }}
          className={classes.cardPress}
        >
          <Text className={classes.meta}>{alert.read ? 'Letto' : 'Nuovo'}</Text>
          <Text className={`${classes.body} ${alert.read ? '' : 'font-bold'}`}>{alert.body}</Text>
          <Text className={classes.muted}>{formatWhen(alert.at)}</Text>
        </Pressable>
      ))}
    </View>
  );
}
