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

const communityId = 'ca-bortolani';

describe('map', () => {
  it('converte le righe', () => {
    expect(
      rowToPerson({
        id: '1',
        name: 'A',
        about: 'c',
        photo: '',
        introSeen: false,
        memberKind: 'associazione',
      }).memberKind,
    ).toBe('associazione');
    expect(
      rowToPerson({
        id: '1',
        name: 'A',
        about: 'c',
        photo: '',
        introSeen: false,
        memberKind: 'sconosciuto',
      }).memberKind,
    ).toBe('persona');
    expect(
      rowToNotice({
        id: 'n',
        communityId,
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
      rowToThread({ id: 't', communityId, participantIds: ['a', 'b'], noticeId: null }).participantIds,
    ).toEqual(['a', 'b']);
    expect(rowToThread({ id: 't', communityId, participantIds: [], noticeId: null }).participantIds).toEqual([
      '',
      '',
    ]);
    expect(
      rowToThread({ id: 't', communityId, participantIds: ['solo'], noticeId: 'n' }).participantIds,
    ).toEqual(['solo', '']);
    expect(rowToMessage({ id: 'm', threadId: 't', authorId: 'a', body: 'x', at: 'a' }).body).toBe('x');
    expect(
      rowToEvent({ id: 'e', communityId, title: 't', at: 'a', place: 'p', body: 'b', hostId: 'h' }).hostId,
    ).toBe('h');
    expect(
      rowToExchange({
        id: 'x',
        communityId,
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
        communityId,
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
      rowToAlert({
        id: 'a',
        userId: 'u',
        at: 't',
        read: false,
        body: 'b',
        href: '/',
        kind: 'operational',
        communityId,
        inviteId: null,
      }).href,
    ).toBe('/');
  });
});