const assert = require('node:assert/strict');
const Simulator = require('./simulator.js');
const classic = [7,0,1,2,0,3,0,4,2,3,0,3,2];
for (const [policy, faults] of [['FIFO',10],['LRU',9]]) {
  const s = new Simulator(classic,3,policy).runAll();
  assert.equal(s.faults,faults);
  assert.equal(s.hits+s.faults,classic.length);
  assert.equal(s.step(),null);
  for (const e of s.history) {
    assert.equal(e.frames[e.frame],e.page);
    const resident=e.frames.filter(p=>p!==null);
    assert.equal(new Set(resident).size,resident.length);
  }
}
assert.equal(new Simulator([1,1,1],1,'FIFO').runAll().faults,1);
assert.equal(new Simulator([1,2,1,3],2,'FIFO').runAll().history[3].evicted,1);
assert.equal(new Simulator([1,2,1,3],2,'LRU').runAll().history[3].evicted,2);
assert.throws(()=>new Simulator([],3,'FIFO'));
assert.throws(()=>new Simulator([1],0,'LRU'));
assert.throws(()=>new Simulator([-1],3,'FIFO'));
console.log('All memory simulation tests passed.');
