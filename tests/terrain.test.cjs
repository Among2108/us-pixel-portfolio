const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { test } = require('node:test')
const ts = require('typescript')
const source = fs.readFileSync(require.resolve('../src/scenery.ts'), 'utf8')
const terrain = {}
vm.runInNewContext(ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText, { exports: terrain })

test('ground phase is continuous across seams including reverse travel and fractional steps', () => {
  const { railOffset, groundRepeat: width } = terrain
  for (const d of [-2345.75, -192.01, -192, -191.99, -.2, 0, .25, 191.99, 192, 192.01, 46998]) {
    const offset = railOffset(d, width)
    assert.ok(offset <= 0 && offset > -width)
    assert.ok(Math.abs(railOffset(d + width, width) - offset) < 1e-8)
    assert.ok(Math.abs((d + offset) / width - Math.round((d + offset)/width)) < 1e-8)
  }
})

test('parallax uses local transforms and retraces the same positions in either direction', () => {
  const elements = Object.fromEntries(['.ground-track', '.far-strip', '.grass-strip', '.sun'].map(k =>
    [k, { style: { setProperty(key, val) { this[key] = val } } }]))
  const update = terrain.bindScenery({ querySelector: (k) => elements[k] }, 750)
  const transforms = () => Object.values(elements).map(e => e.style.transform)
  update(100, 100, false)
  const at100 = transforms()
  assert.deepEqual(at100, ['translate3d(-100px,0,0)', 'translate3d(-24px,0,0)', 'translate3d(-100px,0,0)', 'translate3d(-9px,0,0)'])
  update(1895.75, 539, false)
  update(100, 100, false)
  assert.deepEqual(transforms(), at100)
  update(275, 135, true)
  assert.ok(transforms().every(x => x === 'none'))
})
