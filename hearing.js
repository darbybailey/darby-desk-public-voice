"use strict";
const demo={
  hearing:'12 May 2026', place:'Orchard Bluffs', proposal:'A new route to the river',source:'Fictional planning hearing · Exhibit R',
  comments:[
    {ref:'C1',topic:'Access',statement:'Will the new path have a step-free approach from the library entrance?',record:'Example transcript, p. 4',review:'unread'},
    {ref:'C2',topic:'Light',statement:'The plan puts tall lamps beside the nesting grounds. Could the lights point down?',record:'Example letter, p. 1',review:'unread'},
    {ref:'C3',topic:'Access',statement:'Show the slope and width of the connecting path on the plan.',record:'Example transcript, p. 7',review:'follow-up',memo:'Check next exhibit for width.'},
    {ref:'C4',topic:'Maintenance',statement:'Who will clear the path when it floods?',record:'Example letter, p. 3',review:'unread'},
    {ref:'C5',topic:'Light',statement:'Please include a switch-off time for path lights.',record:'Example transcript, p. 9',review:'checked'}
  ],
  responses:[
    {ref:'R1',covers:['C1','C3'],text:'The revised approach from the library uses a ramp. The slope is shown in Exhibit B.',record:'Example staff report, p. 2'},
    {ref:'R2',covers:['C5'],text:'The timer will switch off after closing time.',record:'Example staff report, p. 3'}
  ]
};
const get=id=>document.getElementById(id);
function make(tag,text,css=''){
  const node=document.createElement(tag);node.textContent=text;node.className=css;return node;
}
const topic=get('topic'),filter=get('filter'),query=get('query'),pile=get('pile'),detail=get('detail');
let packet,current,dirty=false,example=false;
function replace(data,isSample){
  VoiceReview.validate(data);
  if(dirty&&!confirm('Replace this packet and discard unsaved review notes?'))return;
  dirty=false;example=isSample;packet=structuredClone(data);current=null;
  get('error').textContent='';
  get('context').textContent=[example?'Synthetic example':'Local packet',data.place,data.hearing].join('  /  ');
  get('proposal').textContent=data.proposal;get('source').textContent=data.source;
  topic.replaceChildren(new Option('All issues',''));
  for(const t of new Set(data.comments.map(c=>c.topic)))topic.add(new Option(t,t));
  query.value='';filter.value='';render();
}
function inspect({comment,answers}){
  detail.replaceChildren(make('div',comment.ref+' / '+comment.topic,'over'),make('blockquote',comment.statement),make('small',comment.record));
  detail.append(make('h2','Linked responses · '+answers.length));
  if(!answers.length)detail.append(make('p','No response linked in this packet.','warn'));
  for(const a of answers){
    const box=make('div','','reply');
    box.append(make('strong',a.ref),make('p',a.text),make('small',a.record+' · Covers '+a.covers.join(', ')));
    detail.append(box);
  }
  const box=make('div','','review'),flag=make('select',''),memo=make('textarea','');
  const label=make('label','Review status'),note=make('label','Review memo');
  for(const value of ['unread','checked','follow-up'])flag.add(new Option(value,value));
  flag.value=comment.review;memo.value=comment.memo||'';memo.rows=3;memo.maxLength=1000;
  memo.placeholder='What still needs verification?';
  flag.id='flag';memo.id='memo';label.append(flag);note.append(memo);
  flag.onchange=()=>{comment.review=flag.value;dirty=true;render();(get('flag')||filter).focus()};
  memo.oninput=()=>{comment.memo=memo.value;dirty=true;get('save').textContent='Save edits ↓'};
  box.append(label,note,make('small','Edits stay in memory. Save the entire packet to keep them.'));
  detail.append(box);
}
function render(){
  get('save').textContent=dirty?'Save edits ↓':'Save JSON ↓';
  const list=VoiceReview.match(packet,topic.value,filter.value,query.value);
  if(!list.some(r=>r.comment.ref===current))current=list[0]?.comment.ref;
  get('status').textContent=list.length+' of '+packet.comments.length+' comments shown · '+list.filter(r=>!r.answers.length).length+' without linked responses in this view';
  pile.replaceChildren();
  if(!list.length){detail.replaceChildren('Clear the filters to see more comments.');return}
  for(const row of list){
    const c=row.comment,b=make('button','');
    b.setAttribute('aria-pressed',String(current===c.ref));b.setAttribute('aria-controls','detail');
    b.append(make('strong',c.ref+' · '+c.topic),make('p',c.statement),make('small',c.review+' · '+(row.answers.length?'Linked':'No response linked')));
    b.onclick=()=>{
      current=c.ref;
      for(const x of pile.children)x.setAttribute('aria-pressed',String(x===b));
      inspect(row);
    };
    pile.append(b);
    if(current===c.ref)inspect(row);
  }
}
filter.onchange=topic.onchange=query.oninput=render;
get('demo').onclick=()=>replace(demo,true);
get('open').onclick=()=>get('file').click();
get('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>4194304)throw Error('Choose a packet up to 4 MiB.');
    replace(JSON.parse(await f.text()),false);
  }catch(ex){get('error').textContent=ex instanceof SyntaxError?'Invalid JSON. Review the example packet.':ex.message}
};
get('save').onclick=()=>{
  const file=new Blob([JSON.stringify(packet)],{type:'application/json'});
  if(file.size>4194304){
    get('error').textContent='This packet now exceeds the 4 MiB import limit. Shorten notes or split the source before reimporting. The complete export is still available.';
  }
  const a=make('a','');a.href=URL.createObjectURL(file);
  a.download='hearing-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
replace(demo,true);
