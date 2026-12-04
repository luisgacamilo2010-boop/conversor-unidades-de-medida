import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');

function loadEngine() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/units-data.js'), 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/math-engine.js'), 'utf8'), sandbox);
  return sandbox.window;
}

test('Todas as 16 categorias e todos os pares de unidades convertem sem erro e geram passo a passo', () => {
  const { UNIT_CATEGORIES, MathEngine } = loadEngine();
  assert.equal(UNIT_CATEGORIES.length, 16);
  let pairs = 0;
  for (const cat of UNIT_CATEGORIES) {
    for (const u1 of cat.units) {
      for (const u2 of cat.units) {
        const res = MathEngine.convert(cat.id, 10, u1.id, u2.id);
        assert.ok(Number.isFinite(res.result), `Resultado inválido: ${cat.id} ${u1.id}->${u2.id}`);
        assert.ok(res.steps.length >= 1, `Passo a passo ausente: ${cat.id} ${u1.id}->${u2.id}`);
        pairs++;
      }
    }
  }
  assert.ok(pairs >= 900);
});

test('Precisão em fórmulas especiais (temperatura, velocidade, consumo, área, dados)', () => {
  const { MathEngine } = loadEngine();
  assert.ok(Math.abs(MathEngine.convert('temperature', 0, 'c', 'f').result - 32) < 1e-9);
  assert.ok(Math.abs(MathEngine.convert('temperature', 100, 'c', 'f').result - 212) < 1e-9);
  assert.ok(Math.abs(MathEngine.convert('temperature', 68, 'f', 'c').result - 20) < 1e-9);
  assert.ok(Math.abs(MathEngine.convert('speed', 72, 'kmh', 'ms').result - 20) < 1e-9);
  assert.ok(Math.abs(MathEngine.convert('fuel', 20, 'kml', 'l100').result - 5) < 1e-9);
  assert.ok(Math.abs(MathEngine.convert('area', 1, 'm2', 'cm2').result - 10000) < 1e-9);
  assert.ok(Math.abs(MathEngine.convert('data', 1, 'KiB', 'B').result - 1024) < 1e-9);
});

test('Modo Quiz gera perguntas válidas e valida respostas em pt-BR', () => {
  const { MathEngine } = loadEngine();
  for (const diff of ['easy', 'medium', 'hard']) {
    const q = MathEngine.generateQuizQuestion('all', diff);
    const ansStr = String(q.solution.result).replace('.', ',');
    const check = MathEngine.checkQuizAnswer(ansStr, q.solution.result);
    assert.equal(check.valid, true);
    assert.equal(check.correct, true);
  }
});
