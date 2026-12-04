// Copied from src/ by scripts/sync-core.mjs. Edit the file in src/ instead.
// Finding friends and den members again, with no new invite.
//
// When two people connect for the first time they agree on a random secret
// (one per den, one per friendship) and both keep it. From the secret, HKDF
// gives a topic and an AES-GCM key, the same way the six words do for an
// invite (see rendezvous.js), but without the slow PBKDF2 step: the secret
// already has 256 random bits.
//
// Every device that is open listens on the topics of its dens and friends on
// a few public MQTT brokers, says "here" when it starts, when the network
// comes back and every so often while someone is missing, and answers a
// "here" from someone it is not connected to. The one with the smaller id
// sends a WebRTC offer, the other answers, and the link joins the mesh as a
// known member. Only someone holding the secret can read or write on the
// topic, so a stranger on the broker cannot connect. Once the link is open the
// identity keys are checked on it as on any other link.

import { Emitter } from './mesh.js?v=50326ccf65';
import { MqttClient } from './mqtt.js?v=50326ccf65';
import { DEFAULT_BROKERS } from './relay.js?v=50326ccf65';
import { fromBase64Url, randomBytes, toBase64Url, utf8 } from './bytes.js?v=50326ccf65';
import { ReplayGuard, openMessage, sealMessage } from './rendezvous.js?v=50326ccf65';

export const SECRET_BYTES = 32;
/** How often to say "here" while someone is missing: quickly at first, then calmly. */
export const BEACON_FAST_MS = 20000;
export const BEACON_SLOW_MS = 60000;
export const FAST_FOR_MS = 3 * 60 * 1000;
/** How often to say "here" when everyone known is connected (so new devices of theirs find me). */
export const BEACON_IDLE_MS = 5 * 60 * 1000;
/** Clocks of two devices may disagree this much. */
export const ROOM_SKEW_MS = 15 * 60 * 1000;
const RETRY_MS = [1500, 4000, 10000, 30000, 60000];
const ANSWER_HERE_MS = 2500;
const DIAL_AGAIN_MS = 15000;

const subtle = () => globalThis.crypto.subtle;

/** A new random secret for a den or a friendship, as base64url text. */
export function newSecret(random = randomBytes) {
  return toBase64Url(random(SECRET_BYTES));
}

/** Whether a value looks like a secret made by newSecret. */
export function isSecret(v) {
  return typeof v === 'string' && /^[A-Za-z0-9_-]{43}$/.test(v);
}

/**
 * The secrets to keep after hearing another device's: both lists merged,
 * smallest first, at most four. Everyone ends up with the same first secret,
 * and the others keep working for devices that were away while it changed.
 */
export function mergeSecrets(mine = [], theirs = []) {
  const all = new Set([...(mine || []), ...(theirs || [])].filter(isSecret));
  return [...all].sort().slice(0, 4);
}

/** { topic, key } for a secret. Both devices get the same values. */
export async function deriveRoom(secret) {
  const hkdf = await subtle().importKey('raw', fromBase64Url(secret), 'HKDF', false, ['deriveBits', 'deriveKey']);
  const params = (info) => ({ name: 'HKDF', hash: 'SHA-256', salt: utf8('howlden room v1'), info: utf8(info) });
  const topicBits = new Uint8Array(await subtle().deriveBits(params('howlden room topic'), hkdf, 128));
  const key = await subtle().deriveKey(params('howlden room key'), hkdf, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return { topic: `howlden/r1/${toBase64Url(topicBits)}`, key };
}

/**
 * One connection per public broker, shared by every topic, that comes back by
 * itself after it drops. Emits 'up' with the broker URL each time one is
 * (re)connected, and 'status'.
 */
export class RelayPool extends Emitter {
  constructor({ brokers = DEFAULT_BROKERS, WebSocket, timeout = 9000, retry = RETRY_MS } = {}) {
    super();
    this.WebSocket = WebSocket;
    this.timeout = timeout;
    this.retry = retry;
    this.topics = new Map();
    this.conns = brokers.map((url) => ({ url, client: null, ready: false, tries: 0, timer: null }));
    this.closed = false;
    this.started = false;
  }

  start() {
    if (this.started) return this;
    this.started = true;
    for (const c of this.conns) this._connect(c);
    return this;
  }

  _connect(c) {
    if (this.closed || c.client) return;
    clearTimeout(c.timer);
    c.timer = null;
    const client = new MqttClient(c.url, { WebSocket: this.WebSocket, timeout: this.timeout });
    c.client = client;
    client
      .connect()
      .then(async () => {
        if (this.closed || c.client !== client) return client.close();
        client.on('message', (m) => this._deliver(m));
        client.on('close', () => {
          if (c.client !== client) return;
          c.client = null;
          c.ready = false;
          this.emit('status', this.status());
          this._later(c);
        });
        await Promise.all([...this.topics.keys()].map((t) => client.subscribe(t).catch(() => {})));
        if (this.closed || c.client !== client) return;
        c.ready = true;
        c.tries = 0;
        this.emit('status', this.status());
        this.emit('up', c.url);
      })
      .catch(() => {
        if (c.client !== client) return;
        client.close();
        c.client = null;
        c.ready = false;
        this._later(c);
      });
  }

  _later(c) {
    if (this.closed || c.timer) return;
    const ms = this.retry[Math.min(c.tries, this.retry.length - 1)];
    c.tries++;
    c.timer = setTimeout(() => {
      c.timer = null;
      this._connect(c);
    }, ms);
  }

  _deliver(m) {
    for (const fn of this.topics.get(m.topic) || []) fn(m.payload);
  }

  /** Listen on a topic. Returns a function that stops listening. */
  join(topic, fn) {
    if (!this.topics.has(topic)) {
      this.topics.set(topic, new Set());
      for (const c of this.conns) if (c.ready) c.client.subscribe(topic).catch(() => {});
    }
    this.topics.get(topic).add(fn);
    return () => this.topics.get(topic)?.delete(fn);
  }

  /** Publish on every connected broker. Returns how many got it. */
  publish(topic, payload) {
    let n = 0;
    for (const c of this.conns) {
      if (!c.ready) continue;
      c.client.publish(topic, payload);
      n++;
    }
    return n;
  }

  /** Try every broker that is down again now (the network just came back). */
  wake() {
    for (const c of this.conns) {
      if (c.client) continue;
      c.tries = 0;
      this._connect(c);
    }
  }

  status() {
    return { connected: this.conns.filter((c) => c.ready).map((c) => c.url), total: this.conns.length };
  }

  close() {
    this.closed = true;
    for (const c of this.conns) {
      clearTimeout(c.timer);
      c.client?.close();
      c.client = null;
      c.ready = false;
    }
  }
}

/** The topic of one secret: sealed messages in, sealed messages out. Emits 'here', 'offer' and 'answer'. */
export class Room extends Emitter {
  constructor({ pool, secret, selfId, now = () => Date.now() }) {
    super();
    this.pool = pool;
    this.secret = secret;
    this.selfId = selfId;
    this.now = now;
    this.guard = new ReplayGuard({ maxAge: ROOM_SKEW_MS, skew: ROOM_SKEW_MS, now });
    this.rv = null;
    this.offs = [];
    this.stopped = false;
  }

  async start() {
    this.rv = await deriveRoom(this.secret);
    if (this.stopped) return this;
    this.offs.push(this.pool.join(this.rv.topic, (payload) => this._receive(payload)));
    this.offs.push(this.pool.on('up', () => this.emit('up')));
    return this;
  }

  async _receive(payload) {
    let msg;
    try {
      msg = await openMessage(this.rv, payload);
    } catch {
      return; // not sealed with this secret
    }
    if (this.stopped || typeof msg.f !== 'string' || msg.f === this.selfId) return;
    if (msg.to && msg.to !== this.selfId) return;
    if (!this.guard.accept(msg)) return;
    if (['here', 'offer', 'answer'].includes(msg.k)) this.emit(msg.k, msg);
  }

  async send(body) {
    if (this.stopped || !this.rv) return 0;
    const sealed = await sealMessage(this.rv, { ...body, f: this.selfId }, this.now());
    return this.stopped ? 0 : this.pool.publish(this.rv.topic, sealed);
  }

  stop() {
    this.stopped = true;
    for (const off of this.offs) off();
    this.offs = [];
  }
}

/**
 * Keeps a mesh connected to the people it knows, through one or more rooms.
 * allow(id) says who may connect (a direct conversation allows only the
 * other person; a den allows anyone holding its secret). While passive() is
 * true (a conversation nobody has used yet) it only answers: it says "here"
 * once, marked passive, and connects to someone who wants to talk, but two
 * passive sides leave each other alone.
 */
export class Rejoin extends Emitter {
  constructor({ mesh, rooms = [], allow = () => true, passive = () => false, now = () => Date.now(), fast = BEACON_FAST_MS, slow = BEACON_SLOW_MS, idle = BEACON_IDLE_MS, fastFor = FAST_FOR_MS, retry = 1000 }) {
    super();
    this.mesh = mesh;
    this.allow = allow;
    this.passive = passive;
    this.now = now;
    this.cadence = { fast, slow, idle, fastFor, retry };
    this.rooms = [];
    this.answeredHere = new Map();
    this.dialed = new Map();
    this.timer = null;
    this.stopped = false;
    this.offs = [
      mesh.on('link-close', () => this.soon(this.cadence.retry)),
      mesh.on('link-open', () => this._schedule()),
    ];
    for (const r of rooms) this.addRoom(r);
  }

  addRoom(room) {
    if (this.rooms.includes(room)) return;
    this.rooms.push(room);
    this.offs.push(
      room.on('here', (m) => this._here(room, m)),
      room.on('offer', (m) => this._offer(room, m)),
      room.on('answer', (m) => this._answer(m)),
      room.on('up', () => this.soon(300)),
    );
  }

  /** Start saying "here": now, a little later (relays drop messages), then on a schedule. */
  start() {
    this.since = this.now();
    this.announce();
    this.soon(2500);
    return this;
  }

  /** Someone known is not connected right now. */
  missing() {
    for (const m of this.mesh.members.values()) if (m.id !== this.mesh.self.id && !m.online && this.allow(m.id)) return true;
    return false;
  }

  announce(to) {
    if (this.stopped || this.mesh.closed) return;
    const has = [...this.mesh.links.keys()];
    const body = { k: 'here', to, has };
    if (this.passive()) body.passive = 1;
    for (const r of this.rooms) r.send(body).catch(() => {});
  }

  /** Say "here" again soon and go back to the quick pace (a link dropped, the network came back). */
  soon(ms = 500) {
    if (this.stopped) return;
    this.since = this.now();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.announce();
      this._schedule();
    }, ms);
  }

  _schedule() {
    if (this.stopped) return;
    clearTimeout(this.timer);
    if (this.passive()) return;
    const { fast, slow, idle, fastFor } = this.cadence;
    const ms = !this.missing() ? idle : this.now() - (this.since || 0) < fastFor ? fast : slow;
    this.timer = setTimeout(() => {
      this.announce();
      this._schedule();
    }, ms * (0.8 + Math.random() * 0.4));
  }

  _ok(id) {
    return typeof id === 'string' && id.length <= 64 && id !== this.mesh.self.id && !this.stopped && !this.mesh.closed && this.allow(id);
  }

  async _here(room, m) {
    const id = m.f;
    if (!this._ok(id) || (m.passive && this.passive())) return;
    const theyHaveMe = Array.isArray(m.has) && m.has.includes(this.mesh.self.id);
    // They say they are not connected to me: my link with them is a leftover.
    if (this.mesh.links.has(id) && !theyHaveMe) this.mesh.dropStale(id);
    if (this.mesh.connecting(id) || !this.mesh.hasRoom(id)) return;
    if (this.mesh.self.id < id) return this._dial(room, id);
    // The smaller id dials: tell them I am here (at most every few seconds).
    const last = this.answeredHere.get(id) || 0;
    if (this.now() - last < ANSWER_HERE_MS) return;
    this.answeredHere.set(id, this.now());
    // An answer is never passive: they asked, so the smaller id should dial.
    room.send({ k: 'here', to: id, has: [...this.mesh.links.keys()] }).catch(() => {});
  }

  async _dial(room, id) {
    const last = this.dialed.get(id) || 0;
    if (this.now() - last < DIAL_AGAIN_MS) return;
    this.dialed.set(id, this.now());
    try {
      const { sid, sdp } = await this.mesh.dial(id);
      await room.send({ k: 'offer', to: id, sid, sdp });
      this.emit('dial', id);
    } catch (err) {
      this.emit('error', err);
    }
  }

  async _offer(room, m) {
    const id = m.f;
    if (!this._ok(id) || typeof m.sid !== 'string' || typeof m.sdp !== 'string') return;
    try {
      const sdp = await this.mesh.answerDial(id, m.sid, m.sdp);
      if (sdp) await room.send({ k: 'answer', to: id, sid: m.sid, sdp });
    } catch (err) {
      this.emit('error', err);
    }
  }

  async _answer(m) {
    if (!this._ok(m.f) || typeof m.sid !== 'string' || typeof m.sdp !== 'string') return;
    try {
      if (await this.mesh.completeDial(m.f, m.sid, m.sdp)) this.dialed.delete(m.f);
    } catch (err) {
      this.emit('error', err);
    }
  }

  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    for (const off of this.offs) off();
    this.offs = [];
  }
}
