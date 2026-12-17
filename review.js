"use strict";
// Each packet covers exactly one hearing. Response references are explicit.
const VoiceReview = (() => {
  function expect(condition,reason) { if (!condition) throw Error(reason); }
  function shape(obj,fields,optional=[]) {
    const valid=[...fields,...optional];
    expect(obj && typeof obj==='object' && !Array.isArray(obj) &&
      Object.keys(obj).every(k=>valid.includes(k)), 'Unexpected field. Check the sample packet.');
    for (const k of fields) expect(typeof obj[k]==='string' && obj[k].trim() && obj[k].length<=3000,
      'Expected 1–3,000 characters for '+k+'.');
  }
  function validate(packet) {
    shape(packet,['hearing','place','proposal','source'],['comments','responses']);
    expect(Array.isArray(packet.comments) && packet.comments.length && packet.comments.length<=500 &&
      Array.isArray(packet.responses) && packet.responses.length<=500, 'Include 1–500 comments and up to 500 responses.');
    const comments=new Set(), replies=new Set();
    for(const c of packet.comments){
      shape(c,['ref','topic','statement','record','review'],['memo']);
      expect(c.memo===undefined || (typeof c.memo==='string' && c.memo.length<=1000),'Limit review notes to 1,000 characters.');
      expect(['unread','checked','follow-up'].includes(c.review),'Use unread, checked or follow-up.');
      expect(!comments.has(c.ref) && c.ref.trim()===c.ref,'Use unique comment references with no outside spaces.');
      comments.add(c.ref);
    }
    for(const r of packet.responses){
      shape(r,['ref','text','record'],['covers']);
      expect(!replies.has(r.ref) && !comments.has(r.ref) && r.ref.trim()===r.ref,'Duplicate or ambiguous response reference.');
      replies.add(r.ref);
      expect(Array.isArray(r.covers) && r.covers.length && r.covers.length===new Set(r.covers).size &&
        r.covers.every(id=>comments.has(id)), 'Link each response to distinct existing comment references.');
    }
    return packet;
  }
  function match(packet,topic,filter,query){
    const needle=query.trim().toLowerCase();
    const links=new Map(packet.comments.map(c=>[c.ref,[]]));
    packet.responses.forEach(r=>r.covers.forEach(key=>links.get(key).push(r)));
    return packet.comments.filter(c=>!topic||c.topic===topic)
      .map(c=>({comment:c,answers:links.get(c.ref)}))
      .filter(({comment:c,answers})=>{
        if(filter==='gap' && answers.length)return false;
        if(filter && filter!=='gap' && c.review!==filter)return false;
        return !needle || [c.ref,c.topic,c.statement,c.record,...answers.flatMap(r=>[r.text,r.ref,r.record])]
          .some(s=>s.toLowerCase().includes(needle));
      });
  }
  return {validate,match};
})();
if(typeof module!=='undefined') module.exports=VoiceReview;
