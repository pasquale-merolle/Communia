export type Intent = 'offro' | 'cerco';
export type Kind = 'dono' | 'scambio' | 'prestito' | 'banca';
export type NoticeStatus = 'aperto' | 'chiuso';
export type ExchangeStatus = 'attesa' | 'confermato';
export type MemberKind = 'persona' | 'associazione' | 'impresa' | 'gruppo';
export type CommunityRole = 'membro' | 'referente';
export type AlertKind = 'operational' | 'pending_invite';
export type Category =
  | 'cibo'
  | 'lavoro'
  | 'competenze'
  | 'passaggi'
  | 'attrezzi'
  | 'musica'
  | 'compagnia';

export type Community = {
  id: string;
  name: string;
};

/** Identità della persona (unica per sessione). */
export type Person = {
  id: string;
  name: string;
  about: string;
  photo: string;
  memberKind: MemberKind;
  introSeen: boolean;
  /** Solo prototipo locale. */
  inviteCode: string;
  example: boolean;
};

export type Membership = {
  id: string;
  personId: string;
  communityId: string;
  /** `null` finché non si salva la scelta ruolo. */
  role: CommunityRole | null;
  place: string;
  lat: number | null;
  lng: number | null;
  reputation: number;
  feedbackCount: number;
  hoursGiven: number;
  hoursReceived: number;
  joined: string;
};

export type Notice = {
  id: string;
  communityId: string;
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
  communityId: string;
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
  communityId: string;
  title: string;
  at: string;
  place: string;
  body: string;
  hostId: string;
};

export type Exchange = {
  id: string;
  communityId: string;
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
  kind: AlertKind;
  communityId: string | null;
  inviteId: string | null;
};

export type DiaryEntry = {
  id: string;
  month: number;
  title: string;
  paragraphs: string[];
};

export type Board = {
  communities: Community[];
  memberships: Membership[];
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
  activeCommunityId: string | null;
};

/** Statistiche scambio per persona in una comunità. */
export type MembroScambio = {
  id: string;
  name: string;
  reputation: number;
  feedbackCount: number;
  hoursGiven: number;
  hoursReceived: number;
};