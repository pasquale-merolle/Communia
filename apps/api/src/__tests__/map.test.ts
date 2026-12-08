import { describe, expect, it } from 'vitest';

import {
  rowToAlert,
  rowToEvent,
  rowToExchange,
  rowToMessage,
  rowToNotice,
  rowToPerson,
  rowToThread,
} from '../map';

describe('map', () => {
  it('converte le righe', () => {
    expect(
      rowToPerson({
        id: '1',
        name: 'A',
        place: 'B',
        lat: 1,
        lng: 2,
        about: 'c',
        reputation: 0,
        feedbackCount: 0,
        hoursGiven: 0,
        hoursReceived: 0,
        joined: 'j',
        photo: '',
        introSeen: false,
        memberKind: 'associazione',
      }).memberKind,
    ).toBe('associazione');
    expect(
      rowToPerson({
        id: '1',
        name: 'A',
        place: 'B',
        lat: 1,
        lng: 2,
        about: 'c',
        reputation: 0,
        feedbackCount: 0,
        hoursGiven: 0,
        hoursReceived: 0,
        joined: 'j',
        photo: '',
        introSeen: false,
        memberKind: 'sconosciuto',
      }).memberKind,
    ).toBe('persona');
    expect(
      rowToNotice({
        id: 'n',
        authorId: '1',
        intent: 'offro',
        kind: 'dono',
        category: 'cibo',
        title: 't',
        body: 'b',
        at: 'a',
        status: 'aperto',
      }).title,
    ).toBe('t');
    expect(
      rowToThread({ id: 't', participantIds: ['a', 'b'], noticeId: null }).participantIds,
    ).toEqual(['a', 'b']);
    expect(rowToThread({ id: 't', participantIds: [], noticeId: null }).participantIds).toEqual(['', '']);
    expect(rowToThread({ id: 't', participantIds: ['solo'], noticeId: 'n' }).participantIds).toEqual([
      'solo',
      '',
    ]);
    expect(rowToMessage({ id: 'm', threadId: 't', authorId: 'a', body: 'x', at: 'a' }).body).toBe('x');
    expect(
      rowToEvent({ id: 'e', title: 't', at: 'a', place: 'p', body: 'b', hostId: 'h' }).hostId,
    ).toBe('h');
    expect(
      rowToExchange({
        id: 'x',
        at: 'a',
        kind: 'dono',
        summary: 's',
        participantIds: ['a', 'b'],
        hours: null,
        giverId: null,
        status: 'confermato',
        noticeId: null,
        proposedBy: 'a',
        score: 3,
      }).summary,
    ).toBe('s');
    expect(
      rowToExchange({
        id: 'x',
        at: 'a',
        kind: 'dono',
        summary: 's',
        participantIds: [],
        hours: 1,
        giverId: 'a',
        status: 'attesa',
        noticeId: null,
        proposedBy: null,
        score: null,
      }).participantIds,
    ).toEqual(['', '']);
    expect(
      rowToAlert({ id: 'a', userId: 'u', at: 't', read: false, body: 'b', href: '/' }).href,
    ).toBe('/');
  });
});
