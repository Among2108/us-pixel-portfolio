const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const ts = require('typescript');

const source = ts.transpileModule(
  fs.readFileSync(path.resolve(__dirname, '../src/PixelArt.tsx'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } },
).outputText;

// Simulate timers and React effects to verify that scroll-state changes cannot
// starve the mascot's recurring gestures. Layout is checked in the browser.
function mascot(initial = {}) {
  let now = 0;
  let nextId = 0;
  let cursor = 0;
  let dirty = true;
  let tree;
  let seed = 537;
  let jumps = 0;
  const hooks = [];
  const effects = [];
  const timers = new Map();
  const visibilityListeners = new Set();
  let props = { running: true, unicorn: false, stopId: 'profile', motion: true, interactive: true, onJump: () => jumps++, ...initial };
  const dependenciesChanged = (old, next) => !old || !next || old.length !== next.length || next.some((value, index) => value !== old[index]);
  const react = {
    memo: component => component,
    useState(initialValue) {
      const index = cursor++;
      if (!(index in hooks)) hooks[index] = { value: typeof initialValue === 'function' ? initialValue() : initialValue };
      return [hooks[index].value, value => {
        const next = typeof value === 'function' ? value(hooks[index].value) : value;
        if (!Object.is(next, hooks[index].value)) {
          hooks[index].value = next;
          dirty = true;
        }
      }];
    },
    useRef(initialValue) {
      const index = cursor++;
      if (!(index in hooks)) hooks[index] = { current: initialValue };
      return hooks[index];
    },
    useCallback(fn, dependencies) {
      const index = cursor++;
      if (dependenciesChanged(hooks[index]?.dependencies, dependencies)) hooks[index] = { fn, dependencies };
      return hooks[index].fn;
    },
    useEffect(fn, dependencies) {
      const index = cursor++;
      const old = hooks[index];
      if (dependenciesChanged(old?.dependencies, dependencies)) {
        hooks[index] = { dependencies };
        effects.push(() => {
          old?.cleanup?.();
          hooks[index].cleanup = fn();
        });
      }
    },
  };
  const window = {
    setTimeout(fn, delay) {
      const id = ++nextId;
      timers.set(id, { fn, at: now + delay });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
  };
  const document = {
    hidden: false,
    addEventListener(_name, fn) { visibilityListeners.add(fn); },
    removeEventListener(_name, fn) { visibilityListeners.delete(fn); },
  };
  const randomMath = Object.create(Math);
  randomMath.random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const module = { exports: {} };
  vm.runInNewContext(source, {
    exports: module.exports, module, window, document, Math: randomMath,
    require(name) {
      if (name === 'react') return react;
      if (name === 'react/jsx-runtime') return { jsx: (type, props, key) => ({ type, props, key }), jsxs: (type, props, key) => ({ type, props, key }) };
      if (name.endsWith('.css')) return {};
      throw new Error(`Unexpected import ${name}`);
    },
  });
  function render() {
    while (dirty || effects.length) {
      dirty = false;
      cursor = 0;
      tree = module.exports.Dino(props);
      effects.splice(0).forEach(fn => fn());
    }
  }
  render();
  return {
    get tree() { return tree; },
    get jumps() { return jumps; },
    get timerCount() { return timers.size; },
    get speech() { return tree.props.children.find(child => child?.props?.className === 'dino-gesture-frame').props.children.find(child => child?.props?.className === 'dino-hello'); },
    setProps(update) { props = { ...props, ...update }; dirty = true; render(); },
    click() { tree.props.onClick(); render(); },
    hide(value) { document.hidden = value; visibilityListeners.forEach(fn => fn()); render(); },
    advance(milliseconds) {
      const until = now + milliseconds;
      for (;;) {
        const due = [...timers].filter(([, timer]) => timer.at <= until).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        now = due[1].at;
        timers.delete(due[0]);
        due[1].fn();
        render();
      }
      now = until;
      render();
    },
  };
}

test('continuous running greets once and keeps waving, winking and hopping quietly', () => {
  const scene = mascot();
  scene.advance(500);
  assert.equal(scene.speech.props.children, 'Hi!');
  const gestures = new Set();
  const lines = [];
  let lastSpeechId;
  for (let tick = 0; tick < 1200; tick++) {
    scene.advance(50);
    gestures.add(scene.tree.props['data-gesture']);
    if (scene.speech && scene.speech.key !== lastSpeechId) {
      lastSpeechId = scene.speech.key;
      lines.push(scene.speech.props.children);
    }
  }
  for (const gesture of ['wave', 'wink', 'hop']) assert.ok(gestures.has(gesture), gesture);
  assert.ok(scene.jumps > 0);
  assert.deepEqual(lines, ['Hi!']);
});

test('repeated running-state changes do not interrupt or replay a stop’s line', () => {
  const scene = mascot({ stopId: 'gift' });
  const speechIds = new Set();
  for (let tick = 0; tick < 100; tick++) {
    scene.setProps({ running: tick % 2 === 0 });
    scene.advance(100);
    if (scene.speech) {
      assert.equal(scene.speech.props.children, 'One gift per receipt!');
      speechIds.add(scene.speech.key);
    }
  }
  assert.equal(speechIds.size, 1);
  assert.equal(scene.speech, undefined);
});

test('a new stop clears the previous bubble and fast swipes skip the stops in between', () => {
  const scene = mascot();
  scene.advance(500);
  assert.equal(scene.speech.props.children, 'Hi!');
  for (const stopId of ['skills', 'tofu-systems', 'gift', 'delivery']) {
    scene.setProps({ stopId });
    assert.equal(scene.speech, undefined);
    scene.advance(350);
    assert.equal(scene.speech, undefined);
  }
  scene.advance(400);
  assert.equal(scene.speech.props.children, 'Where’s my order?');
  scene.setProps({ stopId: 'lostfound' });
  scene.advance(750);
  assert.equal(scene.speech.props.children, 'Lost your keys?');
});

test('opening details or hiding the tab does not replay the current line, but a portal allows a new one', () => {
  const scene = mascot({ stopId: 'deck-forge' });
  scene.advance(750);
  assert.equal(scene.speech.props.children, 'Game night?');
  scene.setProps({ interactive: false });
  scene.setProps({ interactive: true });
  scene.advance(1000);
  assert.equal(scene.speech, undefined);
  scene.hide(true);
  scene.hide(false);
  scene.advance(1000);
  assert.equal(scene.speech, undefined);
  scene.setProps({ stopId: 'icare', interactive: false });
  scene.advance(1000);
  assert.equal(scene.speech, undefined);
  scene.setProps({ interactive: true });
  scene.advance(750);
  assert.equal(scene.speech.props.children, 'Frozen screen?');
});

test('all stops have distinct, compact arrival and tap lines even during auto run', () => {
  const stops = 'profile skills tofu-systems gift delivery lostfound lostcash tour pick-us deck-forge maipaws icare tofu training contact'.split(' ');
  const arrivals = new Set();
  for (const stopId of stops) {
    const scene = mascot({ stopId });
    scene.advance(750);
    const line = scene.speech.props.children;
    assert.ok(line && line.length <= 21);
    arrivals.add(line);
    scene.click();
    const reply = scene.speech.props.children;
    assert.ok(reply && reply.length <= 21);
    assert.notEqual(reply, line);
    assert.equal(scene.jumps, 1);
  }
  assert.equal(arrivals.size, stops.length);
});

test('portal, details, hidden tabs and motion off clear all mascot timers', () => {
  const scene = mascot();
  scene.advance(500);
  scene.setProps({ interactive: false });
  assert.equal(scene.timerCount, 0);
  assert.equal(scene.speech, undefined);
  assert.equal(scene.tree.props['data-gesture'], 'idle');
  scene.setProps({ interactive: true });
  scene.hide(true);
  assert.equal(scene.timerCount, 0);
  scene.hide(false);
  scene.setProps({ motion: false });
  scene.setProps({ stopId: 'gift' });
  scene.click();
  scene.advance(1500);
  assert.equal(scene.speech, undefined);
  assert.equal(scene.jumps, 0);
  assert.equal(scene.timerCount, 0);
  assert.equal(scene.tree.props['data-gesture-enabled'], false);
});

test('tapping before arrival cancels the pending line and ignores duplicate hop activation', () => {
  const scene = mascot({ stopId: 'deck-forge' });
  scene.click();
  assert.equal(scene.tree.props['data-gesture'], 'activation');
  assert.equal(scene.jumps, 1);
  assert.equal(scene.speech.props.children, 'Table for four?');
  const speechKey = scene.speech.key;
  scene.click();
  assert.equal(scene.jumps, 1);
  scene.advance(1300);
  assert.equal(scene.speech.key, speechKey);
  scene.click();
  assert.equal(scene.jumps, 2);
});
