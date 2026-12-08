import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useCommunity, type NoticeInput } from '@/src/data/store';
import { categories, categoryLabel, intents, intentLabel, kindLabel, kinds } from '@/src/domain/labels';
import { Body, Button, Note, TextLink } from '@/src/ui/atoms';
import { ChoiceGroup, Field } from '@/src/ui/molecules';
import { AppTemplate } from '@/src/ui/templates';

export default function NuovoScreen() {
  return (
    <AppTemplate>
      <Nuovo />
    </AppTemplate>
  );
}

function Nuovo() {
  const { addNotice } = useCommunity();
  const router = useRouter();
  const [form, setForm] = useState<NoticeInput>({
    intent: 'offro',
    kind: 'scambio',
    category: 'cibo',
    title: '',
    body: '',
  });
  const [error, setError] = useState('');

  return (
    <View>
      <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      <Body>Poche cose. Si capisce già dal titolo che cosa offri o che cosa cerchi.</Body>
      <Body>Chi offre sceglie a chi dare o scambiare, non è il primo che scrive.</Body>
      <Body>
        Le ore della banca del tempo si segnano solo quando l’altra persona conferma; un dono non muove il saldo.
      </Body>
      <ChoiceGroup
        label="Che fai"
        value={form.intent}
        options={intents.map((item) => ({ value: item, label: intentLabel[item] }))}
        onChange={(intent) => setForm({ ...form, intent })}
      />
      <ChoiceGroup
        label="Tipo"
        value={form.kind}
        options={kinds.map((item) => ({ value: item, label: kindLabel[item] }))}
        onChange={(kind) => setForm({ ...form, kind })}
      />
      <ChoiceGroup
        label="Categoria"
        value={form.category}
        options={categories.map((item) => ({ value: item, label: categoryLabel[item] }))}
        onChange={(category) => setForm({ ...form, category })}
      />
      <Field label="Titolo" value={form.title} onChangeText={(title) => setForm({ ...form, title })} />
      <Field label="Testo" value={form.body} onChangeText={(body) => setForm({ ...form, body })} multiline />
      {error ? <Note>{error}</Note> : null}
      <Button
        label="Metti in bacheca"
        onPress={() => {
          const result = addNotice(form);
          if (!result.ok) {
            setError(result.reason);
            return;
          }
          router.replace(result.id ? `/annuncio/${result.id}` : '/bacheca');
        }}
      />
    </View>
  );
}
