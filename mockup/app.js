const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const initial = () => ({nodes: [{id:'n1',name:'클라이언트',x:.07,y:.36},{id:'n2',name:'API 서버',x:.4,y:.36},{id:'n3',name:'데이터베이스',x:.73,y:.36}],edges:[{from:'n1',to:'n2'},{from:'n2',to:'n3'}]});
let board = initial(), history = [], future = [], selected = null, mode = 'select', source = null, nextId = 4, editing = null, turn = 0;
let cancelConnection = null;
const copy = value => JSON.parse(JSON.stringify(value));
function checkpoint(){history.push(copy(board));future=[];}
function dimensions(){return {w: Math.max(1,canvas.clientWidth-138),h:Math.max(1,canvas.clientHeight-120)};}
function draw(){
  cancelConnection?.();
  const {w,h}=dimensions();
  $('nodes').replaceChildren();
  for(const node of board.nodes){
    const el=document.createElement('button');el.type='button';el.className='node'+(selected===node.id?' chosen':'');el.dataset.id=node.id;el.style.left=(node.x*w+4)+'px';el.style.top=(node.y*h+40)+'px';el.setAttribute('aria-label',node.name+' 컴포넌트');el.setAttribute('aria-pressed',String(selected===node.id));
    const icon=document.createElement('span');icon.className='node-icon';icon.textContent=/DB|데이터|저장/.test(node.name)?'▱':/캐시/.test(node.name)?'ϟ':/클라이언트/.test(node.name)?'▣':'▤';
    const label=document.createElement('span');label.className='node-name';label.textContent=node.name;el.append(icon,label);
    for(const side of ['top','right','bottom','left']){
      const port=document.createElement('span');port.className='connection-port port-'+side;port.dataset.side=side;port.title='다른 박스로 드래그해서 연결';port.setAttribute('aria-hidden','true');
      port.addEventListener('pointerdown',event=>startConnection(event,node.id,side,port));
      port.addEventListener('click',event=>event.stopPropagation());
      port.addEventListener('dblclick',event=>event.stopPropagation());
      el.append(port);
    }
    el.addEventListener('pointerdown',event=>startDrag(event,node,el));
    el.addEventListener('click',()=>{if(mode==='connect'){connect(node.id);}else{selected=node.id;highlight();}});
    el.addEventListener('dblclick',()=>{if(mode==='select')rename(node.id,node.name);});
    el.addEventListener('keydown',event=>{if(event.key==='Enter'&&mode==='select'){event.preventDefault();rename(node.id,node.name);}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();checkpoint();node.x=Math.min(1,Math.max(0,node.x+({'ArrowLeft':-.025,'ArrowRight':.025}[event.key]||0)));node.y=Math.min(1,Math.max(0,node.y+({'ArrowUp':-.025,'ArrowDown':.025}[event.key]||0)));draw();document.querySelector(`[data-id="${node.id}"]`)?.focus();}});
    $('nodes').append(el);
  }
  drawEdges();$('node-count').textContent=`${board.nodes.length}개 컴포넌트 · ${board.edges.length}개 연결`;$('undo').disabled=!history.length;$('redo').disabled=!future.length;$('delete-node').disabled=!selected;
}
function highlight(){document.querySelectorAll('.node').forEach(el=>{el.classList.toggle('chosen',el.dataset.id===selected);el.setAttribute('aria-pressed',String(el.dataset.id===selected));});$('delete-node').disabled=!selected;}
function drawEdges(){
  $('edge-lines').replaceChildren();
  for(const edge of board.edges){
    const sides=defaultSides(edge.from,edge.to);
    const line=makeLine();line.setAttribute('d',connectionPath(anchor(edge.from,edge.fromSide||sides.from),anchor(edge.to,edge.toSide||sides.to)));$('edge-lines').append(line);
  }
}
function nodeRect(id){
  const el=document.querySelector(`.node[data-id="${id}"]`),box=el.getBoundingClientRect(),area=canvas.getBoundingClientRect();
  return {x:box.left-area.left-canvas.clientLeft,y:box.top-area.top-canvas.clientTop,w:box.width,h:box.height};
}
function anchor(id,side){
  const r=nodeRect(id);
  const positions={top:[r.x+r.w/2,r.y,0,-1],right:[r.x+r.w,r.y+r.h/2,1,0],bottom:[r.x+r.w/2,r.y+r.h,0,1],left:[r.x,r.y+r.h/2,-1,0]};
  const [x,y,dx,dy]=positions[side];return {x,y,dx,dy};
}
function defaultSides(from,to){
  const a=nodeRect(from),b=nodeRect(to),dx=b.x+b.w/2-a.x-a.w/2,dy=b.y+b.h/2-a.y-a.h/2;
  return Math.abs(dx)>=Math.abs(dy)?{from:dx>=0?'right':'left',to:dx>=0?'left':'right'}:{from:dy>=0?'bottom':'top',to:dy>=0?'top':'bottom'};
}
function connectionPath(a,b){
  const bend=Math.max(35,Math.min(130,Math.hypot(b.x-a.x,b.y-a.y)*.4));
  return `M ${a.x} ${a.y} C ${a.x+a.dx*bend} ${a.y+a.dy*bend}, ${b.x+b.dx*bend} ${b.y+b.dy*bend}, ${b.x} ${b.y}`;
}
function makeLine(){
  const line=document.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('fill','none');line.setAttribute('stroke','#8b9893');line.setAttribute('stroke-width','1.5');line.setAttribute('marker-end','url(#arrow)');return line;
}
function connectionTarget(x,y,from){
  const bounds=canvas.getBoundingClientRect();if(x<bounds.left||x>bounds.right||y<bounds.top||y>bounds.bottom)return null;
  let best=null,distance=Infinity;
  for(const el of document.querySelectorAll('.node')){
    if(el.dataset.id===from)continue;
    const r=el.getBoundingClientRect(),gap=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
    if(gap>18)continue;
    const sides=[['left',Math.hypot(x-r.left,y-(r.top+r.height/2))],['right',Math.hypot(x-r.right,y-(r.top+r.height/2))],['top',Math.hypot(x-(r.left+r.width/2),y-r.top)],['bottom',Math.hypot(x-(r.left+r.width/2),y-r.bottom)]];
    sides.sort((a,b)=>a[1]-b[1]);const score=gap*1000+sides[0][1];
    if(score<distance){distance=score;best={id:el.dataset.id,side:sides[0][0]};}
  }
  return best;
}
function addConnection(from,to,fromSide,toSide){
  if(from===to)return '서로 다른 박스를 연결하세요';
  if(board.edges.some(edge=>edge.from===from&&edge.to===to))return '이미 연결되어 있어요';
  checkpoint();board.edges.push({from,to,fromSide,toSide});return '화살표가 연결됐어요';
}
function startConnection(event,from,side,port){
  if(event.button!==0)return;
  event.preventDefault();event.stopPropagation();cancelConnection?.();setMode('select');selected=from;highlight();
  const line=makeLine();line.classList.add('connection-preview');$('edges').append(line);canvas.classList.add('connecting');
  const pointerId=event.pointerId;let target=null,ended=false;
  port.setPointerCapture(pointerId);
  function update(e){
    if(e.pointerId!==pointerId)return;
    target=connectionTarget(e.clientX,e.clientY,from);
    document.querySelectorAll('.node').forEach(el=>{el.classList.toggle('connection-target',el.dataset.id===target?.id);el.querySelectorAll('.connection-port').forEach(p=>p.classList.toggle('snap-port',el.dataset.id===target?.id&&p.dataset.side===target?.side));});
    const area=canvas.getBoundingClientRect(),a=anchor(from,side),b=target?anchor(target.id,target.side):{x:e.clientX-area.left-canvas.clientLeft,y:e.clientY-area.top-canvas.clientTop,dx:-a.dx,dy:-a.dy};
    line.setAttribute('d',connectionPath(a,b));line.classList.toggle('snapped',!!target);
    $('board-status').textContent=target?(board.edges.some(edge=>edge.from===from&&edge.to===target.id)?'이미 연결되어 있어요':'놓으면 연결돼요'):'다른 박스로 끌어 놓으세요 · Esc 취소';
  }
  function cleanup(){
    if(ended)return;ended=true;cancelConnection=null;
    port.removeEventListener('pointermove',update);port.removeEventListener('pointerup',finish);port.removeEventListener('pointercancel',cancel);port.removeEventListener('lostpointercapture',cancel);document.removeEventListener('keydown',escape);window.removeEventListener('blur',cancel);
    if(port.hasPointerCapture(pointerId))port.releasePointerCapture(pointerId);
    line.remove();canvas.classList.remove('connecting');document.querySelectorAll('.connection-target,.snap-port').forEach(el=>el.classList.remove('connection-target','snap-port'));
  }
  function cancel(){cleanup();$('board-status').textContent='연결 취소됨';}
  function escape(e){if(e.key==='Escape'){e.preventDefault();cancel();}}
  function finish(e){if(e.pointerId!==pointerId)return;update(e);const destination=target;cleanup();const status=destination?addConnection(from,destination.id,side,destination.side):'연결 취소됨';draw();$('board-status').textContent=status;}
  cancelConnection=cancel;port.addEventListener('pointermove',update);port.addEventListener('pointerup',finish);port.addEventListener('pointercancel',cancel);port.addEventListener('lostpointercapture',cancel);document.addEventListener('keydown',escape);window.addEventListener('blur',cancel);update(event);
}
function startDrag(event,node,el){
  if(mode!=='select'||event.button!==0)return;selected=node.id;highlight();const before=copy(board),sx=event.clientX,sy=event.clientY,ox=node.x,oy=node.y;let moved=false;el.setPointerCapture(event.pointerId);
  const move=e=>{const {w,h}=dimensions();if(Math.hypot(e.clientX-sx,e.clientY-sy)>3)moved=true;node.x=Math.max(0,Math.min(1,ox+(e.clientX-sx)/w));node.y=Math.max(0,Math.min(1,oy+(e.clientY-sy)/h));el.style.left=(node.x*w+4)+'px';el.style.top=(node.y*h+40)+'px';drawEdges();};
  const end=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);if(moved){history.push(before);future=[];$('undo').disabled=false;$('redo').disabled=true;$('board-status').textContent='보드 수정됨';}};
  el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
}
function setMode(value){mode=value;source=null;$('select-tool').classList.toggle('selected',value==='select');$('connect-tool').classList.toggle('selected',value==='connect');$('select-tool').setAttribute('aria-pressed',String(value==='select'));$('connect-tool').setAttribute('aria-pressed',String(value==='connect'));$('tool-tip').textContent=value==='connect'?'출발 컴포넌트 → 도착 컴포넌트 순서로 클릭':'가장자리 점을 끌어 연결 · 박스를 끌어 이동';}
function connect(id){selected=id;highlight();if(!source){source=id;$('board-status').textContent='도착 컴포넌트를 선택하세요';return;}if(source!==id&&!board.edges.some(e=>e.from===source&&e.to===id)){checkpoint();board.edges.push({from:source,to:id});}source=null;draw();$('board-status').textContent='연결 모드';}
function rename(id,name){editing=id;$('node-name').value=name;$('name-dialog').showModal();$('node-name').focus();$('node-name').select();}
$('name-dialog').addEventListener('close',()=>{if($('name-dialog').returnValue!=='save')return;const name=$('node-name').value.trim();if(!name)return;checkpoint();if(editing){board.nodes.find(n=>n.id===editing).name=name;}else{addNode(name,false);}draw();});
$('cancel-name').onclick=()=>$('name-dialog').close('cancel');
function addNode(name,save=true){if(save)checkpoint();const index=board.nodes.length;const node={id:'n'+nextId++,name,x:.12+(index%3)*.27,y:.13+(Math.floor(index/3)%3)*.25};board.nodes.push(node);selected=node.id;setMode('select');draw();}
document.querySelectorAll('[data-add]').forEach(button=>button.onclick=()=>{if(button.dataset.add==='컴포넌트')rename(null,'');else addNode(button.dataset.add);});
$('select-tool').onclick=()=>setMode('select');$('connect-tool').onclick=()=>setMode('connect');
$('undo').onclick=()=>{if(!history.length)return;future.push(copy(board));board=history.pop();selected=null;source=null;draw();};
$('redo').onclick=()=>{if(!future.length)return;history.push(copy(board));board=future.pop();selected=null;source=null;draw();};
$('delete-node').onclick=()=>{if(!selected)return;checkpoint();board.nodes=board.nodes.filter(n=>n.id!==selected);board.edges=board.edges.filter(e=>e.from!==selected&&e.to!==selected);selected=null;source=null;draw();};
function message(role,text,context){const item=document.createElement('div');item.className='message '+role;const label=document.createElement('div');label.className='message-label';label.textContent=role==='user'?'나의 설명':'인터뷰어 · 예시 응답';const content=document.createElement('p');content.textContent=text;item.append(label,content);if(context){const note=document.createElement('div');note.className='message-context';note.textContent=context;item.append(note);}$('messages').append(item);$('messages').scrollTop=$('messages').scrollHeight;}
function welcome(){$('messages').replaceChildren();message('assistant','준비되셨나요?\n\n보드에 컴포넌트를 배치하고, 어떤 역할을 맡기는지 설명해 주세요. 선택한 구조의 이유도 함께 이야기해 주세요.');const divider=document.createElement('div');divider.className='conversation-divider';divider.textContent='당신의 생각에서 시작하세요';$('messages').append(divider);}
$('chat-form').onsubmit=event=>{event.preventDefault();const text=$('message').value.trim();if(!text)return;message('user',text,`전송 시점 보드 · 컴포넌트 ${board.nodes.length}개 / 연결 ${board.edges.length}개`);$('message').value='';const replies=['요청이 들어온 순간부터 응답이 돌아가기까지, 각 컴포넌트를 거치는 순서로 설명해 주시겠어요?','이 구조에서 한 컴포넌트가 응답하지 않는다면, 사용자에게 어떤 영향이 있을까요?','고려했던 다른 방법이 있나요? 지금 선택한 방식과 비교해서 설명해 주세요.'];message('assistant',replies[turn++%replies.length]);};
$('hint').onclick=()=>{message('assistant','힌트 예시: 하나의 요청을 따라가 보세요. 어디로 들어오고, 어떤 데이터를 읽거나 쓰며, 무엇을 반환하나요?','힌트 요청됨 · 실제 서비스에서는 도움받은 항목을 기록합니다.');};
function showReview(value){$('interview-view').hidden=value;$('review-view').hidden=!value;$('design-tab').classList.toggle('active',!value);$('review-tab').classList.toggle('active',value);if(!value)requestAnimationFrame(draw);window.scrollTo({top:0});}
$('finish').onclick=() =>showReview(true);$('review-tab').onclick=()=>showReview(true);$('design-tab').onclick=()=>showReview(false);$('back').onclick=()=>showReview(false);$('continue').onclick=()=>{showReview(false);$('message').focus();};
$('restart').onclick=()=>{if(!confirm('보드와 대화를 초기 예시 상태로 되돌릴까요?'))return;board=initial();history=[];future=[];selected=null;nextId=4;turn=0;setMode('select');$('message').value='';$('board-status').textContent='편집 가능';welcome();showReview(false);};
new ResizeObserver(()=>draw()).observe(canvas);welcome();draw();
