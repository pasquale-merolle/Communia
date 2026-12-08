import { normalizzaStatoScambio } from '@communia/domain';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActionSheetIOS, Alert, Platform, Text, View } from 'react-native';

import { dataMode } from '@/src/data/config';
import { useCommunity } from '@/src/data/store';
import { formatHours, formatHoursPair, formatScore, formatWhen } from '@/src/domain/format';
import { kindLabel } from '@/src/domain/labels';
import { Avatar, Body, Button, Meta, Note, TextLink, Title } from '@/src/ui/atoms';
import { Field } from '@/src/ui/molecules';
import { AppTemplate } from '@/src/ui/templates';

export default function ProfiloScreen() {
  return (
    <AppTemplate>
      <Profilo />
    </AppTemplate>
  );
}

function Profilo() {
  const { me, board, activeCommunityName, memberships, saveProfile, setMyPoint, setMyPhoto, clearMyPhoto, exit } =
    useCommunity();
  const [form, setForm] = useState({
    id: me?.id ?? '',
    place: me?.place ?? '',
    about: me?.about ?? '',
    message: '',
    error: '',
  });
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  if (me && me.id !== form.id) {
    setForm({ id: me.id, place: me.place, about: me.about, message: '', error: '' });
  }
  if (!me) return null;
  const place = form.place;
  const about = form.about;
  const message = form.message;
  const error = form.error;
  const setPlace = (value: string) => setForm((current) => ({ ...current, place: value }));
  const setAbout = (value: string) => setForm((current) => ({ ...current, about: value }));
  const setMessage = (value: string) => setForm((current) => ({ ...current, message: value }));
  const setError = (value: string) => setForm((current) => ({ ...current, error: value }));
  const saldo = me.hoursGiven - me.hoursReceived;
  const mine = board.exchanges
    .filter((exchange) => exchange.participantIds.includes(me.id))
    .sort((a, b) => (a.at < b.at ? 1 : -1));

  async function choosePhoto() {
    if (savingPhoto) return;
    try {
      const asset = await pickPortrait();
      if (!asset) return;
      const portrait = portraitString(asset);
      setPhotoFailed(false);
      setSavingPhoto(true);
      await paint();
      if (!portrait) {
        setPhotoFailed(true);
        return;
      }
      const result = await setMyPhoto(portrait);
      if (!result.ok) setPhotoFailed(true);
    } catch {
      setPhotoFailed(true);
    } finally {
      setSavingPhoto(false);
    }
  }

  async function removePhoto() {
    if (savingPhoto) return;
    setPhotoFailed(false);
    setSavingPhoto(true);
    try {
      await paint();
      const result = await clearMyPhoto();
      if (!result.ok) setPhotoFailed(true);
    } catch {
      setPhotoFailed(true);
    } finally {
      setSavingPhoto(false);
    }
  }

  return (
    <View>
      <View className="mb-4 items-start">
        <Avatar name={me.name} size={72} photo={me.photo} dimmed={savingPhoto} />
        {savingPhoto ? (
          <Body>Salvataggio…</Body>
        ) : me.photo ? (
          <>
            <TextLink onPress={() => void choosePhoto()}>Cambia foto</TextLink>
            <TextLink onPress={() => void removePhoto()}>Togli la foto</TextLink>
          </>
        ) : (
          <TextLink onPress={() => void choosePhoto()}>Scegli una foto</TextLink>
        )}
        {photoFailed && !savingPhoto ? (
          <Note>Non siamo riusciti a salvare la foto. Riprova.</Note>
        ) : null}
      </View>
      <Title>{me.name}</Title>
      <Body>
        {`In ${activeCommunityName} dal ${formatWhen(me.joined, false)}. ${me.place}.`}
      </Body>
      <Meta>
        {memberships.find((item) => item.communityId === board.activeCommunityId)?.role === 'referente'
          ? 'Ruolo: Referente'
          : 'Ruolo: Membro'}
      </Meta>
      <View className="mb-4 flex-row flex-wrap gap-3">
        <View className="min-w-[140px] flex-grow rounded-3xl bg-paper p-5">
          <Meta bold>Reputazione</Meta>
          {me.feedbackCount > 0 ? (
            <Text className="font-sans text-3xl leading-9 text-leafInk">{`${formatScore(me.reputation)} su 5`}</Text>
          ) : null}
          <Meta>{me.feedbackCount === 0 ? 'Il primo cerchio non è ancora chiuso.' : `${me.feedbackCount} feedback`}</Meta>
        </View>
        <View className="min-w-[140px] flex-grow rounded-3xl bg-cardEarth p-5">
          <Meta bold>Banca del tempo</Meta>
          <Text className="font-sans text-3xl leading-9 text-leafInk">{formatHours(saldo)}</Text>
          <Meta>{formatHoursPair(me.hoursGiven, me.hoursReceived)}</Meta>
        </View>
      </View>
      <Body>
        Il saldo sale quando dai ore e scende quando ne ricevi. Non è un debito in denaro. Un saldo negativo vuol dire
        che la comunità ti ha dato una mano.
      </Body>
      <TextLink href="/invita">Invita una persona</TextLink>
      <TextLink href="/concludi">Proponi uno scambio</TextLink>
      <TextLink href="/introduzione">Rivedi l’introduzione</TextLink>
      <Text className="mb-2 mt-2 font-sans text-lg font-semibold leading-6 text-leafInk">La tua posizione</Text>
      <Body>
        {me.lat == null
          ? 'Non hai ancora messo una posizione.'
          : 'La posizione c’è. Puoi spostarla quando vuoi: non deve essere la porta di casa.'}
      </Body>
      <TextLink href="/mappa">Scegli la posizione sulla mappa</TextLink>
      {me.lat != null ? <Button label="Togli la posizione" kind="ghost" onPress={() => setMyPoint(null)} /> : null}
      <Text className="mb-2 mt-2 font-sans text-lg font-semibold leading-6 text-leafInk">Cosa racconti</Text>
      <Field label="Dove abiti" value={place} onChangeText={setPlace} />
      <Field label="Due righe" value={about} onChangeText={setAbout} multiline />
      {error ? <Note>{error}</Note> : null}
      {message ? <Body>{message}</Body> : null}
      <Button
        label="Salva il profilo"
        onPress={() => {
          void saveProfile({ place, about }).then((result) => {
            if (!result.ok) {
              setError(result.reason);
              setMessage('');
              return;
            }
            setError('');
            setMessage('Profilo salvato.');
          });
        }}
      />
      <Text className="mb-2 mt-2 font-sans text-lg font-semibold leading-6 text-leafInk">
        Scambi a cui hai preso parte
      </Text>
      <Body>Questo elenco è solo tuo. Il diario della comunità è Scambi conclusi, in bacheca.</Body>
      {mine.length === 0 ? <Body>Ancora nessuno. Un messaggio non entra in questo elenco.</Body> : null}
      {mine.map((exchange) => {
        const otherId = exchange.participantIds.find((id) => id !== me.id);
        const other = board.people.find((person) => person.id === otherId);
        const attesa = normalizzaStatoScambio(exchange.status) === 'attesa';
        const prefisso = attesa ? 'In attesa · ' : '';
        return (
          <Body key={exchange.id}>
            {`${prefisso}${formatWhen(exchange.at, false)} · ${kindLabel[exchange.kind]} · con ${other?.name ?? 'qualcuno'} · ${exchange.summary}`}
          </Body>
        );
      })}
      <Text className="mb-2 mt-2 font-sans text-lg font-semibold leading-6 text-leafInk">Dispositivo</Text>
      <Body>
        {dataMode === 'api'
          ? 'Sorgente dati: la comunità.'
          : 'Sorgente dati: questo dispositivo.'}
      </Body>
      <Button label="Esci" kind="ghost" onPress={exit} />
    </View>
  );
}

const portraitOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  shape: 'oval',
  quality: 0.5,
  base64: true,
};

function paint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function portraitString(asset: ImagePicker.ImagePickerAsset): string {
  const encoded = asset.base64?.replace(/\s/g, '') ?? '';
  if (encoded) {
    const mime = asset.mimeType?.startsWith('image/') ? asset.mimeType : 'image/jpeg';
    return `data:${mime};base64,${encoded}`;
  }
  return asset.uri.trim();
}

async function pickPortrait(): Promise<ImagePicker.ImagePickerAsset | null> {
  const source = Platform.OS === 'web' ? 'library' : await nativePortraitSource();
  if (!source) return null;
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new Error('camera');
  }
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(portraitOptions)
      : await ImagePicker.launchImageLibraryAsync(portraitOptions);
  if (result.canceled) return null;
  return result.assets[0] ?? null;
}

async function nativePortraitSource(): Promise<'library' | 'camera' | null> {
  let cameraOffered = false;
  try {
    const camera = await ImagePicker.getCameraPermissionsAsync();
    cameraOffered = camera.granted || camera.canAskAgain;
  } catch {
    cameraOffered = false;
  }
  if (!cameraOffered) return 'library';
  return systemPortraitSheet();
}

function systemPortraitSheet(): Promise<'library' | 'camera' | null> {
  if (Platform.OS === 'ios') {
    return new Promise((resolve) => {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ['Libreria', 'Fotocamera', 'Annulla'], cancelButtonIndex: 2 },
        (index) => {
          if (index === 0) resolve('library');
          else if (index === 1) resolve('camera');
          else resolve(null);
        },
      );
    });
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: 'library' | 'camera' | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    Alert.alert(
      'Scegli una foto',
      undefined,
      [
        { text: 'Libreria', onPress: () => finish('library') },
        { text: 'Fotocamera', onPress: () => finish('camera') },
        { text: 'Annulla', style: 'cancel', onPress: () => finish(null) },
      ],
      { cancelable: true, onDismiss: () => finish(null) },
    );
  });
}
