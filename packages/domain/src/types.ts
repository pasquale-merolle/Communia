export type Intent = 'offro' | 'cerco';
export type Kind = 'dono' | 'scambio' | 'prestito' | 'banca';
export type NoticeStatus = 'aperto' | 'chiuso';
export type ExchangeStatus = 'attesa' | 'confermato';
export type MemberKind = 'persona' | 'associazione' | 'impresa' | 'gruppo';
export type Category =
  | 'cibo'
  | 'lavoro'
  | 'competenze'
  | 'passaggi'
  | 'attrezzi'
  | 'musica'
  | 'compagnia';

export type Person = {
  id: string;
  name: string;
  place: string;
  lat: number | null;
  lng: number | null;
  about: string;
  photo: string;
  memberKind: MemberKind;
  reputation: number;
  feedbackCount: number;
  hoursGiven: number;
  hoursReceived: number;
  joined: string;
  introSeen: boolean;
  inviteCode: string;
  example: boolean;
};

export type Notice = {
  id: string;
  authorId: string;
  intent: Intent;
  kind: Kind;
  category: Category;
  title: string;
  body: string;
  at: string;
  status: NoticeStatus;
};

export type Thread = {
  id: string;
  participantIds: [string, string];
  noticeId: string | null;
};

export type Message = {
  id: string;
  threadId: string;
  authorId: string;
  body: string;
  at: string;
};

export type CommunityEvent = {
  id: string;
  title: string;
  at: string;
  place: string;
  body: string;
  hostId: string;
};

export type Exchange = {
  id: string;
  at: string;
  kind: Kind;
  summary: string;
  participantIds: [string, string];
  hours: number | null;
  giverId: string | null;
  status: ExchangeStatus;
  noticeId: string | null;
  proposedBy: string;
  score: number;
};

export type Alert = {
  id: string;
  userId: string;
  at: string;
  read: boolean;
  body: string;
  href: string;
};

export type DiaryEntry = {
  id: string;
  month: number;
  title: string;
  paragraphs: string[];
};

export type Board = {
  people: Person[];
  notices: Notice[];
  threads: Thread[];
  messages: Message[];
  events: CommunityEvent[];
  exchanges: Exchange[];
  alerts: Alert[];
  encyclopedia: DiaryEntry[];
};

export type Persisted = Board & {
  sessionUserId: string | null;
};
