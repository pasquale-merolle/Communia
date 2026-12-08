/**
 * Forme JSON e catalogo che i due lati condividono. Nessuna chiamata.
 * Il comportamento resta in `docs/api/v1.md`.
 * `inviteCode` ed `example` restano del prototipo: non sono in queste forme.
 * Il bootstrap è nel catalogo (`client: false`) e non nella mappa delle rotte.
 * Gli altri endpoint che nessuna rotta chiama restano solo in v1.
 */
import type {
  Alert,
  Category,
  CommunityEvent,
  DiaryEntry,
  Exchange,
  Intent,
  Kind,
  Message,
  Notice,
  Person,
  Thread,
} from './types';

export type { Alert, Category, CommunityEvent, Exchange, Intent, Kind, Message, Notice, Thread };

/** Identità più campi dell’appartenenza attiva. Senza `introSeen`. */
export type PersonaPubblica = {
  id: Person['id'];
  name: Person['name'];
  about: Person['about'];
  photo: Person['photo'];
  memberKind: Person['memberKind'];
  place: string;
  lat: number | null;
  lng: number | null;
  reputation: number;
  feedbackCount: number;
  hoursGiven: number;
  hoursReceived: number;
  joined: string;
};

/** `PersonaPubblica` più il segno dell'introduzione. I codici non stanno sulla persona. */
export type PersonaSessione = PersonaPubblica & Pick<Person, 'introSeen'>;

/** Stessa forma di `DiaryEntry`. */
export type VoceEnciclopedia = DiaryEntry;

export type Bacheca = {
  people: PersonaPubblica[];
  notices: Notice[];
  threads: Thread[];
  messages: Message[];
  events: CommunityEvent[];
  exchanges: Exchange[];
  alerts: Alert[];
  encyclopedia: VoceEnciclopedia[];
};

export const codiciErrore = [
  'unauthenticated',
  'forbidden',
  'not_found',
  'invalid',
  'rate_limited',
  'unavailable',
] as const;

export type CodiceErrore = (typeof codiciErrore)[number];

export type CorpoErrore = {
  error: {
    code: CodiceErrore;
    message: string;
  };
};

/** `introSeen: false` non cancella il segno. La stringa vuota in `photo` toglie la foto. La foto non cambia `introSeen`. */
export const regolePatchPersona = {
  introSeenFalseIgnorato: true,
  photoVuotaToglieLaFoto: true,
  fotoNonCambiaIntroSeen: true,
} as const;

/** JSON `{}`. */
export type CorpoVuoto = Record<string, never>;

export type CorpoCreaSessione = {
  inviteCode: string;
  name: string;
  place: string;
  about: string;
  lat: number | null;
  lng: number | null;
};

export type AppartenenzaInSessione = {
  communityId: string;
  communityName: string;
  role: import('./types').CommunityRole | null;
  place: string;
  lat: number | null;
  lng: number | null;
  reputation: number;
  feedbackCount: number;
  hoursGiven: number;
  hoursReceived: number;
  joined: string;
};

export type Sessione = {
  me: PersonaSessione;
  memberships: AppartenenzaInSessione[];
  activeCommunityId: string | null;
  roleRequired: boolean;
};

export type SessioneAperta = Sessione & {
  token: string;
};

export type AnteprimaInvito = {
  valid: true;
  communityId: string;
  communityName: string;
  inviterName?: string;
};

export type InvitoEmesso = {
  code: string;
  inviterName: string;
  webUrl: string;
  shareText: string;
};

/** Stesso invito emesso, senza `inviterName`: non c'è ancora un membro collegato. */
export type InvitoBootstrap = {
  code: string;
  webUrl: string;
  shareText: string;
};

export type InvitoAperto = {
  code: string;
  webUrl: string;
};

export type CorpoBootstrap = {
  secret?: string;
};

/**
 * Campi tutti opzionali. `photo` e `introSeen` non viaggiano insieme.
 * Vedi `regolePatchPersona`.
 */
export type CorpoPatchPersona = {
  place?: string;
  about?: string;
  lat?: number | null;
  lng?: number | null;
  photo?: string;
  introSeen?: boolean;
};

export type ProfiloPercorso = 'foot' | 'driving';

export type TracciaPercorso = {
  profile: ProfiloPercorso;
  meters: number;
  seconds: number;
  geometry: [number, number][];
};

export type Percorsi = {
  foot: TracciaPercorso | null;
  driving: TracciaPercorso | null;
};

export type CorpoPercorso = {
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
};

export type CorpoAnnuncio = {
  intent: Intent;
  kind: Kind;
  category: Category;
  title: string;
  body: string;
};

export type CorpoApriThread = {
  otherId: string;
  noticeId: string | null;
};

export type CorpoMessaggio = {
  body: string;
};

export type CorpoEvento = {
  title: string;
  at: string;
  place: string;
  body: string;
};

/** `hours` è testo: il server lo legge come lo store (`2`, `1,5`). */
export type CorpoScambio = {
  otherId: string;
  kind: Kind;
  summary: string;
  score: number;
  hours: string;
  giver: 'io' | 'altra';
  noticeId?: string | null;
};

export type Metodo = 'GET' | 'POST' | 'PATCH' | 'DELETE';

/**
 * Corpo in ingresso e risposta di successo, per chiave di `operazioni`.
 * `null`: nessun JSON. Dove v1 non mostra un altro corpo, la risposta è la risorsa.
 */
export type FormaOperazione = {
  leggiSessione: { body: null; response: Sessione };
  anteprimaInvito: { body: null; response: AnteprimaInvito };
  creaSessione: { body: CorpoCreaSessione; response: SessioneAperta };
  leggiBacheca: { body: null; response: Bacheca };
  leggiAnnunci: { body: null; response: Notice[] };
  leggiPersone: { body: null; response: PersonaPubblica[] };
  leggiScambi: { body: null; response: Exchange[] };
  leggiAnnuncio: { body: null; response: Notice };
  apriThread: { body: CorpoApriThread; response: { id: string } };
  creaAnnuncio: { body: CorpoAnnuncio; response: Notice };
  aggiornaMe: { body: CorpoPatchPersona; response: PersonaSessione };
  leggiEventi: { body: null; response: CommunityEvent[] };
  creaEvento: { body: CorpoEvento; response: CommunityEvent };
  leggiEnciclopedia: { body: null; response: VoceEnciclopedia[] };
  leggiVoce: { body: null; response: VoceEnciclopedia };
  esci: { body: null; response: null };
  emettiInvito: { body: CorpoVuoto; response: InvitoEmesso };
  leggiInviti: { body: null; response: InvitoAperto[] };
  leggiAvvisi: { body: null; response: Alert[] };
  segnaAvvisoLetto: { body: null; response: null };
  leggiThread: { body: null; response: Thread[] };
  leggiMessaggi: { body: null; response: Message[] };
  inviaMessaggio: { body: CorpoMessaggio; response: Message };
  segnaThreadLetto: { body: null; response: null };
  proponiScambio: { body: CorpoScambio; response: Exchange };
  confermaScambio: { body: null; response: Exchange };
  ritiraScambio: { body: null; response: null };
  emettiInvitoBootstrap: { body: CorpoBootstrap; response: InvitoBootstrap };
  calcolaPercorso: { body: CorpoPercorso; response: Percorsi };
};

type VoceCatalogo = {
  method: Metodo;
  path: string;
  public: boolean;
  client: boolean;
};

/** Stesse chiavi di `FormaOperazione`: il `satisfies` sotto le tiene allineate. */
type Catalogo = {
  [K in keyof FormaOperazione]: VoceCatalogo;
};

/** Metodo, path, se è pubblica, se la chiama il client. I tipi di corpo e risposta sono `FormaOperazione`. */
export const operazioni = {
  leggiSessione: { method: 'GET', path: '/v1/session', public: false, client: true },
  anteprimaInvito: { method: 'GET', path: '/v1/invites/:code', public: true, client: true },
  creaSessione: { method: 'POST', path: '/v1/session', public: true, client: true },
  leggiBacheca: { method: 'GET', path: '/v1/board', public: false, client: true },
  leggiAnnunci: { method: 'GET', path: '/v1/notices', public: false, client: true },
  leggiPersone: { method: 'GET', path: '/v1/people', public: false, client: true },
  leggiScambi: { method: 'GET', path: '/v1/exchanges', public: false, client: true },
  leggiAnnuncio: { method: 'GET', path: '/v1/notices/:id', public: false, client: true },
  apriThread: { method: 'POST', path: '/v1/threads', public: false, client: true },
  creaAnnuncio: { method: 'POST', path: '/v1/notices', public: false, client: true },
  aggiornaMe: { method: 'PATCH', path: '/v1/people/me', public: false, client: true },
  leggiEventi: { method: 'GET', path: '/v1/events', public: false, client: true },
  creaEvento: { method: 'POST', path: '/v1/events', public: false, client: true },
  leggiEnciclopedia: { method: 'GET', path: '/v1/encyclopedia', public: false, client: true },
  leggiVoce: { method: 'GET', path: '/v1/encyclopedia/:id', public: false, client: true },
  esci: { method: 'DELETE', path: '/v1/session', public: false, client: true },
  emettiInvito: { method: 'POST', path: '/v1/invites', public: false, client: true },
  leggiInviti: { method: 'GET', path: '/v1/invites', public: false, client: true },
  leggiAvvisi: { method: 'GET', path: '/v1/alerts', public: false, client: true },
  segnaAvvisoLetto: { method: 'POST', path: '/v1/alerts/:id/read', public: false, client: true },
  leggiThread: { method: 'GET', path: '/v1/threads', public: false, client: true },
  leggiMessaggi: { method: 'GET', path: '/v1/threads/:id/messages', public: false, client: true },
  inviaMessaggio: { method: 'POST', path: '/v1/threads/:id/messages', public: false, client: true },
  segnaThreadLetto: { method: 'POST', path: '/v1/threads/:id/read', public: false, client: true },
  proponiScambio: { method: 'POST', path: '/v1/exchanges', public: false, client: true },
  confermaScambio: { method: 'POST', path: '/v1/exchanges/:id/confirm', public: false, client: true },
  ritiraScambio: { method: 'POST', path: '/v1/exchanges/:id/withdraw', public: false, client: true },
  /** Segreto operatore, non Bearer. Il client non la chiama. */
  emettiInvitoBootstrap: {
    method: 'POST',
    path: '/v1/invites/bootstrap',
    public: true,
    client: false,
  },
  calcolaPercorso: { method: 'GET', path: '/v1/routes', public: false, client: true },
} as const satisfies Catalogo;

export type NomeOperazione = keyof typeof operazioni;

export type NomeOperazioneClient = {
  [K in NomeOperazione]: (typeof operazioni)[K]['client'] extends true ? K : never;
}[NomeOperazione];

export type CorpoDi<K extends NomeOperazione> = FormaOperazione[K]['body'];
export type RispostaDi<K extends NomeOperazione> = FormaOperazione[K]['response'];

export type DettaglioOperazione<K extends NomeOperazione> = (typeof operazioni)[K] & FormaOperazione[K];

export type Rotta =
  | '/'
  | '/onboarding'
  | '/bacheca'
  | '/annuncio/[id]'
  | '/nuovo'
  | '/mappa'
  | '/calendario'
  | '/evento-nuovo'
  | '/enciclopedia'
  | '/enciclopedia/[id]'
  | '/profilo'
  | '/invita'
  | '/avvisi'
  | '/chat'
  | '/chat/[id]'
  | '/scambio-concluso'
  | '/concludi'
  | '/introduzione'
  | '+not-found';

export type ChiamateSchermata = {
  legge: readonly NomeOperazioneClient[];
  /** Altro insieme di letture, al posto di `legge`. */
  leggeInAlternativa?: readonly NomeOperazioneClient[];
  scrive: readonly NomeOperazioneClient[];
  nota?: string;
};

const inizialeChat =
  "L'altra persona si mostra con l'iniziale del nome. photo sta in PersonaPubblica; la chat non la mostra.";

/** Rotta del contratto frontend → operazioni che quella schermata legge e scrive. */
export const rotte = {
  '/': {
    legge: ['leggiSessione'],
    scrive: [],
  },
  '/onboarding': {
    legge: ['anteprimaInvito'],
    scrive: ['creaSessione'],
  },
  '/bacheca': {
    legge: ['leggiBacheca'],
    leggeInAlternativa: ['leggiAnnunci', 'leggiPersone', 'leggiScambi'],
    scrive: [],
  },
  '/annuncio/[id]': {
    legge: ['leggiAnnuncio'],
    scrive: ['apriThread'],
  },
  '/nuovo': {
    legge: [],
    scrive: ['creaAnnuncio'],
  },
  '/mappa': {
    legge: ['leggiPersone', 'calcolaPercorso'],
    scrive: ['aggiornaMe'],
    nota: 'Il PATCH manda la posizione. GET /v1/routes calcola piedi e auto.',
  },
  '/calendario': {
    legge: ['leggiEventi'],
    scrive: [],
  },
  '/evento-nuovo': {
    legge: [],
    scrive: ['creaEvento'],
  },
  '/enciclopedia': {
    legge: ['leggiEnciclopedia'],
    scrive: [],
    nota: 'Nessuna scrittura.',
  },
  '/enciclopedia/[id]': {
    legge: ['leggiVoce'],
    scrive: [],
    nota: 'Nessuna scrittura.',
  },
  '/profilo': {
    legge: ['leggiSessione', 'leggiScambi'],
    scrive: ['aggiornaMe', 'esci'],
    nota: 'Il PATCH manda luogo, racconto, punto, photo o introSeen true.',
  },
  '/invita': {
    legge: ['leggiInviti'],
    scrive: ['emettiInvito'],
  },
  '/avvisi': {
    legge: ['leggiAvvisi'],
    scrive: ['segnaAvvisoLetto'],
  },
  '/chat': {
    legge: ['leggiThread'],
    scrive: [],
    nota: inizialeChat,
  },
  '/chat/[id]': {
    legge: ['leggiMessaggi'],
    scrive: ['inviaMessaggio', 'segnaThreadLetto'],
    nota: inizialeChat,
  },
  '/scambio-concluso': {
    legge: ['leggiScambi'],
    scrive: ['confermaScambio', 'ritiraScambio'],
  },
  '/concludi': {
    legge: [],
    scrive: ['proponiScambio'],
  },
  '/introduzione': {
    legge: [],
    scrive: ['aggiornaMe'],
    nota: 'Avanti non scrive. Salta e Entra in comunità mandano introSeen true.',
  },
  '+not-found': {
    legge: [],
    scrive: [],
    nota: 'Nessuna chiamata.',
  },
} as const satisfies Record<Rotta, ChiamateSchermata>;
