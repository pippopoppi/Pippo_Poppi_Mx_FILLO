import { defaults, knobs, profiles, resolveSetup } from './setup.js';
const $ = (id) => document.getElementById(id);
const KEY = 'pippo-poppi-mx';
export const DEFAULTS = {
  ...defaults, wet:1, evolution:2, preRutted:false,
  assist: 'simulation', balance: 1, wheelie: 1, quality: 1, shadows: true, marks: true, camera: 0, fov: 62, camHeight: 1, stabilise: 0.55,
  volume: 0.8, muted: false, stickSize: 37, steerSens: 1, bodySens: 1, deadZone: 0.06, steerExpo: 0.25, throttleExpo: 0.15, floating: false, leftHanded: false, stickReturn: true, layout: 'simple', opacity: 0.5, autoQuality: true, best: null, bestSplits: null, outdoor: null,
};
export function loadSettings() { let s = {}; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* private mode */ } const out = { ...DEFAULTS }; for (const k in DEFAULTS) if (k in s && (DEFAULTS[k] === null || typeof s[k] === typeof DEFAULTS[k])) out[k] = s[k]; if (!Object.hasOwn(profiles,out.setup) && out.setup !== 'Custom') out.setup='Stock'; return out; }
export function saveSettings(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_) { /* private mode */ } }
export const fmt = (t) => (t === null || t === undefined ? '--:--.--' : `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`);

// key, label, type, options
const FIELDS = {
  Riding: [['assist', 'Riding help', 'choice', [['beginner', 'Beginner'], ['simulation', 'Simulation'], ['expert', 'Expert']]], ['balance', 'Balance help strength', 'range', 0, 1.5, 0.05], ['wheelie', 'Wheelie help strength', 'range', 0, 1, 0.05]],
  Terrain: [
    ['wet','Moisture','choice',[[0,'Dry'],[1,'Optimal'],[2,'Damp'],[3,'Wet'],[4,'Muddy']]],
    ['evolution','Evolution','choice',[[0,'Off'],[1,'Low'],[2,'Realistic'],[3,'High']]],
    ['preRutted','Pre-rutted start','bool']
  ],
  Suspension: [],
  Touch: [['layout', 'Layout', 'choice', [['simple', 'Two thumbs'], ['advanced', 'Four fingers']]], ['stickSize', 'Stick size (% of height)', 'range', 28, 48, 1], ['steerSens', 'Steering sensitivity', 'range', 0.5, 1.5, 0.05], ['bodySens', 'Body sensitivity', 'range', 0.5, 1.5, 0.05], ['deadZone', 'Dead zone', 'range', 0, 0.25, 0.01], ['steerExpo', 'Steering curve', 'range', 0, 1, 0.05], ['throttleExpo', 'Throttle curve', 'range', 0, 1, 0.05], ['opacity', 'Control opacity', 'range', 0.15, 1, 0.05], ['floating', 'Floating sticks', 'bool'], ['leftHanded', 'Swap sticks', 'bool'], ['stickReturn', 'Body returns to centre', 'bool']],
  View: [['camera', 'Camera', 'choice', [[0, 'Chase'], [1, 'Close'], [2, 'First person']]], ['fov', 'Field of view', 'range', 50, 85, 1], ['camHeight', 'Camera height', 'range', 0.6, 1.6, 0.05], ['stabilise', 'First-person horizon', 'range', 0, 1, 0.05], ['quality', 'Graphics', 'choice', [[0, 'Low'], [1, 'Medium'], [2, 'High']]], ['autoQuality', 'Adapt resolution', 'bool'], ['shadows', 'Shadows', 'bool'], ['marks', 'Tyre marks', 'bool']],
  Sound: [['volume', 'Volume', 'range', 0, 1, 0.05], ['muted', 'Mute', 'bool']],
};

export class UI {
  constructor(settings, onChange) {
    this.s = settings; this.change = onChange; this.el = {}; for (const id of ['speed', 'gear', 'rpmBar', 'lap', 'best', 'delta', 'dot', 'msg', 'hud', 'menu', 'pause', 'settings', 'controls', 'standLbl', 'rec', 'assistTag']) this.el[id] = $(id);
    this.last = {}; this.build(); this.layout();
  }
  build() {
    const root = $('fields'), tabs = $('tabs'); root.textContent = tabs.textContent = ''; this.sync = [];
    Object.entries(FIELDS).forEach(([name, list], n) => {
      const tab = document.createElement('button'); tab.textContent = name; tab.type = 'button'; tab.onclick = () => this.tab(n); tabs.append(tab); const sec = document.createElement('section'); root.append(sec);
      if (name === 'Suspension') this.buildSetup(sec);
      for (const [key, label, type, a, b, st] of list) {
        const row = document.createElement('div'); row.className = 'row'; const l = document.createElement('label'); l.textContent = label; l.htmlFor = 'f_' + key; row.append(l);
        const set = (v) => { this.s[key] = v; saveSettings(this.s); this.change(key); this.layout(); };
        if (type === 'choice') { const g = document.createElement('div'); g.className = 'seg'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); l.removeAttribute('for'); const bs = a.map(([v, t]) => { const q = document.createElement('button'); q.type = 'button'; q.textContent = t; q.onclick = () => { set(v); up(); }; g.append(q); return [q, v]; }); const up = () => bs.forEach(([q, v]) => q.setAttribute('aria-pressed', this.s[key] === v)); this.sync.push(up); row.append(g); }
        else if (type === 'range') { const i = document.createElement('input'); Object.assign(i, { type: 'range', min: a, max: b, step: st, id: 'f_' + key }); const o = document.createElement('output'); i.oninput = () => { o.textContent = +(+i.value).toFixed(2); set(+i.value); }; this.sync.push(() => { i.value = this.s[key]; o.textContent = +(+this.s[key]).toFixed(2); }); row.append(i, o); }
        else { const i = document.createElement('input'); i.type = 'checkbox'; i.id = 'f_' + key; i.onchange = () => set(i.checked); this.sync.push(() => { i.checked = this.s[key]; }); row.append(i); }
        sec.append(row);
      }
      if(name==='Terrain'){
        sec.className='soilSettings';
        sec.insertAdjacentHTML('beforeend',`
          <div class="soilInfo"><strong id="groundName"></strong><span id="groundDepth"></span></div>
          <p id="groundHelp"></p>
          <button type="button" id="grade">Reset terrain</button>
          <p>Off freezes existing ruts. Changing the starting surface or resetting rebuilds the ground and returns you to the start. Best laps are kept.</p>`);
        $('grade').onclick=()=>this.change('grade');
        this.sync.push(()=>this.soilInfo());
      }
    });
    const eng = document.createElement('button'); eng.type = 'button'; eng.textContent = 'Engineering'; eng.onclick = () => this.tab(Object.keys(FIELDS).length); tabs.append(eng); root.append($('engineering')); this.refresh(); this.tab(0);
  }
  buildSetup(sec) {
    sec.className = 'tuning';
    const make = (parent, tag, text, cls) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      el.textContent = text;
      parent.append(el);
      return el;
    };
    const save = () => {
      saveSettings(this.s);
      this.change('setup');
      update();
    };
    const bar = make(sec, 'div', '', 'seg');
    const buttons = [...Object.keys(profiles), 'Custom'].map(name => {
      const btn = make(bar, 'button', name);
      btn.type = 'button';
      btn.onclick = () => { this.s.setup = name; save(); };
      return btn;
    });
    const hint = make(sec, 'p', '', 'setupHint');
    const grid = make(sec, 'div', '', 'setupGrid');
    const controls = [];
    for (const [end, title] of [['fork','Fork'],['shock','Shock']]) {
      const group = make(grid, 'div', '');
      make(group, 'h3', title);
      for (const [suffix, label, min, max] of knobs) {
        const key = end+suffix;
        const row = make(group, 'label', '', 'adjust');
        make(row,'span',label);
        const input = make(row,'input','');
        Object.assign(input,{type:'range',min,max,step:5,id:'f_'+key});
        input.setAttribute('aria-label',title+' '+label);
        const out = make(row,'output','');
        input.oninput = () => {
          Object.assign(this.s, resolveSetup(this.s), {setup:'Custom',[key]:+input.value});
          save();
        };
        controls.push(values => {
          const v = values[key];
          input.value = v;
          out.textContent = suffix === 'Preload' ? (v>0?'+':'')+v+' N' : v+'%';
          input.setAttribute('aria-valuetext',out.textContent);
        });
      }
    }
    make(sec,'p','100% = stock. Preload changes force at the fork or rear wheel. Fast compression scales damping above 1.6 m/s of suspension travel. More rebound damping slows extension.','setupHint');
    const notes = {
      Stock:'Original handling. Move any slider to copy this setup to Custom.',
      Soft:'Softer springs and damping for bumps. Watch for bottoming on big landings.',
      Jump:'Slower shock return and quicker fork return to reduce nose-down takeoffs.',
      Custom:'Saved on this device. Editing another preset replaces these values.',
    };
    const update = () => {
      const values = resolveSetup(this.s);
      buttons.forEach(btn => btn.setAttribute('aria-pressed', btn.textContent === this.s.setup));
      hint.textContent = notes[this.s.setup];
      controls.forEach(fn => fn(values));
    };
    this.sync.push(update);
  }
  soilInfo(track=this.soilTrack){
    this.soilTrack=track;
    const S=track?.terrain.soil;
    $('groundName').textContent=track?.name||'';
    $('groundDepth').textContent='Peak wear  '+((S?.deepest||0)*100).toFixed(1)+' cm';
    $('groundHelp').textContent=[
      'Hard surface, loose dust and shallow grooves.',
      'Good hardpack grip and gradual wear. A balanced starting point.',
      'Sand firms up. Loose dirt holds deeper lines.',
      'Less grip on hardpack and grass. Brake earlier.',
      'Deep ruts, heavy roost and high rolling resistance.'
    ][this.s.wet];
  }
  tab(n) { $('fields').scrollTop = 0; [...$('tabs').children].forEach((t, i) => t.setAttribute('aria-selected', i === n)); [...$('fields').children].forEach((s, i) => { s.hidden = i !== n; }); }
  refresh() { this.sync.forEach((f) => f()); }
  layout() { const r = document.documentElement.style, s = this.s; r.setProperty('--stick', s.stickSize); r.setProperty('--op', s.opacity); const c = this.el.controls.classList; c.toggle('swap', s.leftHanded); c.toggle('adv', s.layout === 'advanced'); }
  screen(name) { for (const k of ['menu', 'pause', 'settings']) this.el[k].hidden = k !== name; const play = name === 'play'; this.el.hud.hidden = !play; this.el.controls.hidden = !play; document.body.dataset.screen = name; }
  text(id, v) { if (this.last[id] !== v) { this.last[id] = v; this.el[id].textContent = v; } }
  hud(b, game) {
    this.text('speed', String(Math.round(Math.max(0, b.forwardSpeed) * 3.6))); this.text('gear', String(b.gearbox.gear));
    const r = Math.min(1, b.rpm / 14000); this.el.rpmBar.style.transform = `scaleX(${r.toFixed(3)})`; const red = b.rpm > 12600; if (red !== this.red) { this.red = red; this.el.rpmBar.classList.toggle('red', red); }
    const rr = b.rider; this.el.dot.style.transform = `translate(${((rr.attached ? rr.rel[2] : 0) / 0.25 * 15).toFixed(1)}px,${(-(rr.attached ? rr.rel[0] + 0.12 : 0) / 0.30 * 15).toFixed(1)}px) scale(${(1 + 0.45 * rr.stand).toFixed(2)})`;
    this.text('standLbl', rr.standing ? 'SIT' : 'STAND');
    if (game.track.kind === 'circuit') { this.text('lap', game.lapTime === null ? 'Cross the line to start' : fmt(game.lapTime)); this.text('best', game.records.best ? 'Best ' + fmt(game.records.best) : ''); } else { this.text('lap', 'Training area'); this.text('best', ''); }
  }
  delta(txt, good) { const e = this.el.delta; e.textContent = txt; e.className = good === null ? '' : good ? 'good' : 'bad'; e.hidden = false; clearTimeout(this.dt); this.dt = setTimeout(() => { e.hidden = true; }, 2600); }
  message(t, sub = '') { const m = this.el.msg; m.hidden = !t; if (t) { m.firstElementChild.textContent = t; m.lastElementChild.textContent = sub; } }
}
