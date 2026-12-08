import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Body, Button, Chip, Note, Title } from '@/src/ui/atoms';
import { photos } from '@/src/ui/photos';
import { GuestTemplate } from '@/src/ui/templates';

export default function SceltaRuoloScreen() {
  const params = useLocalSearchParams<{ comunita?: string | string[] }>();
  const communityId = Array.isArray(params.comunita) ? params.comunita[0] : params.comunita;
  const { ready, me, memberships, activeCommunityName, saveRole } = useCommunity();
  const router = useRouter();
  const [role, setRole] = useState<'membro' | 'referente' | ''>('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const target =
    memberships.find((item) => item.communityId === communityId) ??
    memberships.find((item) => item.role == null);
  const nomeComunita = target?.communityName || activeCommunityName;

  if (!ready) return <GuestTemplate photo={photos.sav07}>{null}</GuestTemplate>;
  if (!me) return <Redirect href="/" />;
  if (!target) return <Redirect href="/bacheca" />;
  const persona = me;

  async function entra() {
    if (!role || !target) return;
    setSaving(true);
    setError('');
    const result = await saveRole(target.communityId, role);
    setSaving(false);
    if (!result.ok) {
      setError(result.reason || 'Non siamo riusciti a salvare. Riprova.');
      return;
    }
    if (!persona.introSeen) router.replace('/introduzione');
    else router.replace('/bacheca');
  }

  return (
    <GuestTemplate photo={photos.sav07}>
      <Title>{`Come entri in ${nomeComunita}?`}</Title>
      <Body>
        Scegli come vuoi comparire in questa comunità. Puoi essere referente in un posto e membro in un altro.
      </Body>
      <View className="mb-3 flex-row flex-wrap gap-2">
        <Chip label="Membro" selected={role === 'membro'} onPress={() => setRole('membro')} />
        <Chip label="Referente" selected={role === 'referente'} onPress={() => setRole('referente')} />
      </View>
      {error ? <Note>{error}</Note> : null}
      <Button
        label={saving ? 'Salvo…' : `Entra in ${nomeComunita}`}
        disabled={!role || saving}
        onPress={() => {
          if (!role || saving) return;
          void entra();
        }}
      />
      <Button
        label="Indietro"
        kind="ghost"
        onPress={() => router.back()}
      />
    </GuestTemplate>
  );
}