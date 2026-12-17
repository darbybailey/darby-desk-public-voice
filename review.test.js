const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('./review.js');
const comments=['a','b','c'].map(ref=>({ref,statement:'Path',topic:ref==='b'?'light':'ramp',record:'p1',review:'unread'}));
const responses=[{ref:'t',text:'Dimmer lamp',record:'p2',covers:['a','b']}];
const data=V.validate({place:'Example',hearing:'May',proposal:'Routes',source:'demo',comments,responses});
test('many comments can reference a single response',()=>{
  assert.equal(V.match(data,'','','LAMP').length,2);
  assert.equal(V.match(data,'light','unread','lamp').length,1);
});
test('missing response is distinct from review status',()=>{
  assert.equal(V.match(data,'ramp','gap','')[0].comment.ref,'c');
  assert.equal(V.match(data,'ramp','unread','').length,2);
});
test('reject duplicate IDs, invalid states and dangling links',()=>{
  for(const edit of [d=>d.comments.push(d.comments[0]),d=>d.comments[0].review='ok',d=>d.responses[0].covers.push('z')]){
    const copy=structuredClone(data);edit(copy);assert.throws(()=>V.validate(copy));
  }
});
