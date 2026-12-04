// Copied from src/ by scripts/sync-core.mjs. Edit the file in src/ instead.
// The six word invite. Both sides derive a topic and a key from the words,
// meet on public MQTT brokers (several at once) and swap the invite and the
// reply, sealed with that key. That is the whole handshake: knowing the words
// is what lets a guest in, nobody confirms anything afterwards.
//   creator: shows the words, waits for a "join", sends an invite to each
//            device that knocks (only the first one when it is single use),
//            then takes its reply
//   joiner:  knocks with "join" until the invite arrives, then sends its reply
// The code expires after 10 minutes and both sides leave the brokers once
// they are done. The brokers are not ours and only ever see a random topic
// and ciphertext.

import { Emitter } from './mesh.js?v=50326ccf65';
import { randomId } from './bytes.js?v=50326ccf65';
import { generateWords } from './words.js?v=50326ccf65';
import { RelayHub } from './relay.js?v=50326ccf65';
import { ReplayGuard, RENDEZVOUS_ITERATIONS, deriveRendezvous, openMessage, sealMessage } from './rendezvous.js?v=50326ccf65';

export const CODE_LIFETIME_MS = 10 * 60 * 1000;
export const KNOCK_EVERY_MS = 1500;
export const JOIN_TIMEOUT_MS = 45000;
const REPLY_REPEATS = 12;

class Side extends Emitter {
  constructor({ brokers, WebSocket, iterations = RENDEZVOUS_ITERATIONS, knockEvery = KNOCK_EVERY_MS, timeout = 9000 } = {}) {
    super();
    this.id = randomId(9);
    this.guard = new ReplayGuard();
    this.hubOptions = { ...(brokers ? { brokers } : {}), WebSocket, timeout };
    this.iterations = iterations;
    this.knockEvery = knockEvery;
    this.hub = null;
    this.timers = [];
    this.stopped = false;
  }

  async open(words) {
    this.words = words;
    this.rv = await deriveRendezvous(words, this.iterations);
    if (this.stopped) throw new Error('stopped');
    this.hub = new RelayHub(this.rv.topic, this.hubOptions);
    this.hub.on('status', (s) => this.emit('status', s));
    this.hub.on('message', ({ payload }) => this.receive(payload));
    await this.hub.start();
    if (this.stopped) throw new Error('stopped');
    this.emit('status', this.hub.status());
  }

  async receive(payload) {
    let msg;
    try {
      msg = await openMessage(this.rv, payload);
    } catch {
      return; // other words, or noise: nothing a stranger sends can be read as ours
    }
    if (this.stopped || msg.f === this.id || !this.guard.accept(msg)) return;
    this.handle(msg);
  }

  async publish(body) {
    if (this.stopped || !this.hub) return 0;
    return this.hub.publish(await sealMessage(this.rv, { ...body, f: this.id }));
  }

  every(ms, fn) {
    const t = setInterval(fn, ms);
    this.timers.push(() => clearInterval(t));
    fn();
  }

  after(ms, fn) {
    const t = setTimeout(fn, ms);
    this.timers.push(() => clearTimeout(t));
  }

  /** Leave every broker and stop all timers. */
  stop() {
    this.stopped = true;
    for (const off of this.timers) off();
    this.timers = [];
    this.hub?.close();
  }
}

/**
 * The side that shows the words. offerFor(guestId) resolves with the invite
 * fields for one guest (a promise is taken as the same offer for everyone).
 * With multi, every device that knows the words gets its own invite until the
 * code expires; otherwise only the first one does.
 */
export class CodeCreator extends Side {
  constructor(offerFor, options) {
    super(options);
    this.offerFor = typeof offerFor === 'function' ? offerFor : () => offerFor;
    this.multi = !!options?.multi;
    this.guests = new Map();
    this.lifetime = options?.lifetime ?? CODE_LIFETIME_MS;
  }

  async start(words = generateWords()) {
    this.expires = Date.now() + this.lifetime;
    this.after(this.lifetime, () => {
      this.stop();
      this.emit('expired');
    });
    await this.open(words);
    return words;
  }

  async handle(msg) {
    if (msg.k === 'join') {
      let g = this.guests.get(msg.f);
      if (!g) {
        if (!this.multi && this.guests.size) return;
        g = { offer: Promise.resolve(this.offerFor(msg.f)), answered: false };
        this.guests.set(msg.f, g);
        g.offer.catch((err) => this.emit('error', err));
      }
      if (g.answered) return;
      let offer;
      try {
        offer = await g.offer;
      } catch {
        return;
      }
      await this.publish({ k: 'offer', to: msg.f, ...offer });
    } else if (msg.k === 'answer' && msg.to === this.id) {
      const g = this.guests.get(msg.f);
      if (!g || g.answered) return;
      g.answered = true;
      this.emit('answer', msg);
    }
  }
}

/** The side that typed or scanned the words. */
export class CodeJoiner extends Side {
  constructor(options) {
    super(options);
    this.joinTimeout = options?.joinTimeout ?? JOIN_TIMEOUT_MS;
  }

  async start(words) {
    await this.open(words);
    this.after(this.joinTimeout, () => {
      if (!this.host) this.emit('timeout');
    });
    this.every(this.knockEvery, () => !this.host && this.publish({ k: 'join' }));
  }

  handle(msg) {
    if (msg.k !== 'offer' || msg.to !== this.id || this.host) return;
    this.host = msg.f;
    this.emit('offer', msg);
  }

  /** Send the reply a few times: the relays deliver at most once and may drop it. */
  sendAnswer(answer) {
    let n = 0;
    this.every(this.knockEvery, () => n++ < REPLY_REPEATS && this.publish({ k: 'answer', to: this.host, ...answer }));
  }
}
