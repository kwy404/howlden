// Form controls built from Voodoo.js components, so the app shows no browser
// default select, checkbox, range or file input. Each helper returns one
// element and calls back with a plain value, like the inputs it replaces.
//
//   vSwitch    -> <v-switch>  (a real checkbox with role="switch" under a drawn track)
//   vCheckbox  -> <v-checkbox>
//   vSelect    -> <v-select>  (a combobox button and a listbox)
//   vSlider    -> <hd-slider> (a Voodoo component defined here: role="slider",
//                 arrow keys, Page Up/Down, Home/End and pointer dragging)
//   filePicker -> a button that opens a hidden file input
//
// Voodoo.js loads before the app (index.html). If it did not load, for
// example offline on a first visit, the helpers fall back to the plain inputs
// so nothing stops working.
import { h } from './dom.js?v=50326ccf65';

const V = () => (typeof window !== 'undefined' && window.V && typeof window.V.walk === 'function' ? window.V : null);

let sliderReady = false;
function defineSlider(v) {
  if (sliderReady) return;
  sliderReady = true;
  v.component('hd-slider', {
    props: {
      min: { type: 'number', default: 0 },
      max: { type: 'number', default: 100 },
      step: { type: 'number', default: 1 },
      value: { type: 'number', default: 0 },
      label: { type: 'string', default: '' },
      text: { type: 'string', default: '' },
    },
    state(props) {
      return { now: Number(props.value) || 0, dragging: false };
    },
    computed: {
      pct() {
        const span = Number(this.max) - Number(this.min) || 1;
        return Math.max(0, Math.min(100, ((this.now - Number(this.min)) / span) * 100));
      },
      fillStyle() {
        return `width:${this.pct}%`;
      },
      thumbStyle() {
        return `left:${this.pct}%`;
      },
      valueText() {
        return this.text || String(this.now);
      },
    },
    methods: {
      put(next, commit) {
        const min = Number(this.min);
        const max = Number(this.max);
        const step = Number(this.step) || 1;
        let n = Math.round((Number(next) - min) / step) * step + min;
        n = Math.max(min, Math.min(max, Number(n.toFixed(4))));
        if (n !== this.now) {
          this.now = n;
          this.emit('slide', n);
        }
        if (commit) this.emit('commit', n);
      },
      onKey(e) {
        const step = Number(this.step) || 1;
        const big = Math.max(step, (Number(this.max) - Number(this.min)) / 10);
        const moves = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big };
        if (e.key in moves) this.put(this.now + moves[e.key], true);
        else if (e.key === 'Home') this.put(Number(this.min), true);
        else if (e.key === 'End') this.put(Number(this.max), true);
        else return;
        e.preventDefault();
      },
      fromPointer(e) {
        const box = e.currentTarget.getBoundingClientRect();
        const t = box.width ? (e.clientX - box.left) / box.width : 0;
        this.put(Number(this.min) + t * (Number(this.max) - Number(this.min)), false);
      },
      onDown(e) {
        if (e.button > 0) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        e.currentTarget.focus();
        this.dragging = true;
        this.fromPointer(e);
      },
      onMove(e) {
        if (this.dragging) this.fromPointer(e);
      },
      onUp() {
        if (!this.dragging) return;
        this.dragging = false;
        this.emit('commit', this.now);
      },
    },
    template: `<div class="hd-slider" role="slider" tabindex="0" :aria-label="label || null" :aria-valuemin="min" :aria-valuemax="max" :aria-valuenow="now" :aria-valuetext="valueText" :data-dragging="dragging" @keydown="onKey" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp"><span class="hd-slider-track"><span class="hd-slider-fill" :style="fillStyle"></span></span><span class="hd-slider-thumb" :style="thumbStyle"></span></div>`,
  });
}

/** A component host. Props go in as attributes (h() would set value and checked as properties, which components do not read). */
function host(tag, attrs) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') for (const [prop, val] of Object.entries(v)) el.style.setProperty(prop, String(val));
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  return el;
}

function mount(host) {
  const v = V();
  v.walk(host);
  return host;
}

/** A labelled on/off switch. `label` is visible text; `ariaLabel` names it when there is none. */
export function vSwitch({ checked = false, label = '', description = '', ariaLabel = '', id, cls = '', disabled = false, onchange }) {
  if (!V()) {
    const input = h('input', { class: 'toggle', type: 'checkbox', id, checked, disabled, 'aria-label': label ? null : ariaLabel, onchange: (e) => onchange?.(e.target.checked) });
    return label ? h('label', { class: `switch-row ${cls}`.trim() }, input, h('span', null, label)) : input;
  }
  const el = host('v-switch', { class: `hd-switch ${cls}`.trim(), label: label || null, description: description || null, checked: !!checked, disabled: !!disabled });
  return wire(mount(el), { id, ariaLabel: label ? '' : ariaLabel, onchange });
}

/** A labelled checkbox. */
export function vCheckbox({ checked = false, label = '', ariaLabel = '', id, cls = '', onchange }) {
  if (!V()) {
    const input = h('input', { class: 'checkbox', type: 'checkbox', id, checked, 'aria-label': label ? null : ariaLabel, onchange: (e) => onchange?.(e.target.checked) });
    return label ? h('label', { class: `check-row ${cls}`.trim() }, input, h('span', null, label)) : input;
  }
  const el = host('v-checkbox', { class: `hd-check ${cls}`.trim(), label: label || null, checked: !!checked });
  return wire(mount(el), { id, ariaLabel: label ? '' : ariaLabel, onchange });
}

function wire(el, { id, ariaLabel, onchange }) {
  const host = el;
  const input = host.querySelector('input');
  if (input) {
    if (id) input.id = id;
    if (ariaLabel) input.setAttribute('aria-label', ariaLabel);
    // The inner checkbox's own change event also bubbles; the app only wants the component's.
    input.addEventListener('change', (e) => e.stopPropagation());
  }
  host.addEventListener('change', (e) => {
    if (e.target === host) onchange?.(Boolean(e.detail));
  });
  Object.defineProperty(host, 'checked', { get: () => Boolean(input?.checked), configurable: true });
  return host;
}

/**
 * A select. options: [{ value, label }]. Calls onchange(value) with a string.
 * `id` goes on the combobox button so a <label for> still points at it.
 */
export function vSelect({ options, value = '', ariaLabel = '', id, cls = '', size = 'md', onchange }) {
  const opts = options.map((o) => ({ value: String(o.value), label: String(o.label) }));
  // v-select treats an empty value as "nothing chosen", but here "" is a real
  // choice (the default device), so every value travels with a prefix.
  const enc = (x) => `v:${x}`;
  if (!V()) {
    return h('select', { class: `select ${cls}`.trim(), id, 'aria-label': ariaLabel || null, onchange: (e) => onchange?.(e.target.value) }, opts.map((o) => h('option', { value: o.value, selected: o.value === String(value) }, o.label)));
  }
  const el = host('v-select', { class: `hd-select ${cls}`.trim(), value: enc(value), size });
  // Options go in as a property, so labels never pass through an expression parser.
  el.setAttribute(':options', 'hdOptions');
  const v = V();
  const scope = new v.Scope({ hdOptions: opts.map((o) => ({ value: enc(o.value), label: o.label })) }, v.scope);
  v.walk(el, scope);
  el.value = enc(value);
  const trigger = el.querySelector('[role="combobox"]');
  if (trigger) {
    if (id) trigger.id = id;
    if (ariaLabel && !trigger.getAttribute('aria-labelledby')) trigger.setAttribute('aria-label', ariaLabel);
  }
  el.querySelector('select')?.addEventListener('change', (e) => e.stopPropagation());
  let last = enc(value);
  el.addEventListener('change', (e) => {
    if (e.target !== el) return;
    const next = String(e.detail ?? '');
    if (next === last || !next.startsWith('v:')) return;
    last = next;
    onchange?.(next.slice(2));
  });
  return el;
}

/**
 * A slider. oninput(value) runs while it moves, onchange(value) when it settles
 * (key press or pointer release). format(value) gives the spoken value text.
 */
export function vSlider({ min = 0, max = 100, step = 1, value = 0, ariaLabel = '', id, cls = '', format, oninput, onchange }) {
  const v = V();
  if (!v) {
    return h('input', { class: `range ${cls}`.trim(), type: 'range', id, min, max, step, value, 'aria-label': ariaLabel || null, oninput: (e) => oninput?.(Number(e.target.value)), onchange: (e) => onchange?.(Number(e.target.value)) });
  }
  defineSlider(v);
  const el = host('hd-slider', { class: cls || null, ':min': String(min), ':max': String(max), ':step': String(step), ':value': String(value), label: ariaLabel || null, text: format ? format(value) : null });
  mount(el);
  const knob = el.querySelector('[role="slider"]');
  if (knob && id) knob.id = id;
  el.addEventListener('slide', (e) => {
    if (format && knob) knob.setAttribute('aria-valuetext', format(e.detail));
    oninput?.(e.detail);
  });
  el.addEventListener('commit', (e) => onchange?.(e.detail));
  return el;
}

/** A button that opens the file chooser. Returns { button, input }; the input stays hidden. */
export function filePicker({ label, icon, accept, multiple = false, id, cls = 'btn btn-secondary', onfiles }) {
  const input = h('input', { type: 'file', accept: accept || null, multiple, hidden: true, tabindex: '-1', 'aria-hidden': 'true', onchange: (e) => { const files = [...(e.target.files || [])]; e.target.value = ''; if (files.length) onfiles(files); } });
  const button = h('button', { class: cls, type: 'button', id, onclick: () => input.click() }, icon || null, label);
  return { button, input };
}

let groupSeq = 0;

/**
 * A group of radio buttons. options: [{ value, label }]. The inputs share a
 * name, so arrow keys move between them as with any radio group.
 */
export function vRadioGroup({ options, value = '', legend = '', ariaLabel = '', name, cls = '', onchange }) {
  const group = name || `hd-radio-${++groupSeq}`;
  const box = h('div', { class: `hd-radios ${cls}`.trim(), role: 'radiogroup', 'aria-label': legend ? null : ariaLabel || null });
  if (legend) {
    const id = `${group}-legend`;
    box.setAttribute('aria-labelledby', id);
    box.append(h('span', { class: 'field-label', id }, legend));
  }
  for (const o of options) {
    const val = String(o.value);
    if (!V()) {
      box.append(h('label', { class: 'radio-row' }, h('input', { class: 'radio', type: 'radio', name: group, value: val, checked: val === String(value), onchange: () => onchange?.(val) }), h('span', null, o.label, o.description ? h('small', { class: 'muted' }, ' ', o.description) : null)));
      continue;
    }
    const el = host('v-radio', { class: 'hd-radio', name: group, value: val, label: o.label, description: o.description || null, checked: val === String(value), style: o.swatch ? { '--sw': o.swatch } : null });
    mount(el);
    el.querySelector('input')?.addEventListener('change', (e) => e.stopPropagation());
    el.addEventListener('change', (e) => {
      if (e.target === el) onchange?.(val);
    });
    box.append(el);
  }
  return box;
}

/** Accent colors to pick from, instead of the browser's color picker. */
export const ACCENTS = [
  ['#ff8a3d', 'Ember'],
  ['#e0392b', 'Fox'],
  ['#d6336c', 'Berry'],
  ['#8b6bff', 'Dusk'],
  ['#4c6ef5', 'Lake'],
  ['#1c9fd6', 'Sky'],
  ['#12b886', 'Moss'],
  ['#5c940d', 'Pine'],
  ['#e8b54a', 'Honey'],
  ['#868e96', 'Stone'],
];

/**
 * An accent color picker: a radio group of swatches. Returns the element with
 * a live `value` property, so forms can read it like an input.
 */
export function vSwatches({ value = '#ff8a3d', ariaLabel = '', disabled = false, onchange }) {
  let current = String(value).toLowerCase();
  const list = ACCENTS.map(([hex, name]) => ({ value: hex, label: name, swatch: hex }));
  if (!list.some((o) => o.value === current)) list.unshift({ value: current, label: current, swatch: current });
  const el = vRadioGroup({ options: list, value: current, ariaLabel, cls: 'hd-swatches', onchange: (v) => ((current = v), onchange?.(v)) });
  if (disabled) el.setAttribute('data-disabled', '');
  Object.defineProperty(el, 'value', { get: () => current, configurable: true });
  return el;
}

/** A time of day ("HH:MM") as a select of half hour steps, instead of a time input. */
export function vTime({ value = '22:00', ariaLabel = '', id, disabled = false, onchange }) {
  const opts = [];
  for (let m = 0; m < 24 * 60; m += 30) {
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    opts.push({ value: `${hh}:${mm}`, label: `${hh}:${mm}` });
  }
  if (value && !opts.some((o) => o.value === value)) opts.push({ value, label: value }), opts.sort((a, b) => a.value.localeCompare(b.value));
  const el = vSelect({ options: opts, value, ariaLabel, id, cls: 'hd-time', onchange });
  if (disabled) el.setAttribute('data-disabled', '');
  return el;
}
