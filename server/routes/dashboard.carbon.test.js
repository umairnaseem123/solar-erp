import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateCarbonAvoidedTonnes} from './dashboard.js';

test('carbon estimate uses the documented grid factor',()=>{
  assert.equal(estimateCarbonAvoidedTonnes(1000),0.606);
  assert.equal(estimateCarbonAvoidedTonnes(0),0);
});
