/* Parametric interior furniture. Coordinates are millimetres, Z up.
   In plan the user faces the negative Y edge. Rings are counterclockwise. */
function interiorModel(type, style, dimensions) {
  const {width:w,depth:d,height:h}=dimensions;
  const id=type.id, pi=Math.PI, parts=[];
  const wood='timber', metal='metal', fabric='upholstery', stone='stone';
  let group='body';
  function loft(name,rings,mat) {
    const n=rings[0].length, f=[Array.from({length:n},(_,i)=>n-1-i)];
    for(let j=0;j<rings.length-1;j++) for(let i=0;i<n;i++){
      const k=(i+1)%n, off=j*n;
      f.push([off+i,off+k,off+n+k,off+n+i]);
    }
    f.push(Array.from({length:n},(_,i)=>(rings.length-1)*n+i));
    parts.push({name,v:rings.flat(),f,mat,group});
  }
  function outline(x,y,W,D,r,z){
    r=Math.min(W*.495,D*.495,Math.max(.1,r));
    const pts=[];
    for(let k=0;k<4;k++){
      const sx=k===0||k===3?1:-1,sy=k<2?1:-1;
      for(let i=0;i<=4;i++){
        const a=(k+i/4)*pi/2;
        pts.push([x+sx*(W/2-r)+r*Math.cos(a),y+sy*(D/2-r)+r*Math.sin(a),z]);
      }
    }
    return pts;
  }
  function plate(n,x,y,z,W,D,H,mat=wood,r=4,edge=1){
    const bevel=Math.min(edge,H*.24,W*.04,D*.04);
    loft(n,[[bevel,0],[0,bevel],[0,H-bevel],[bevel,H]].map(([v,t])=>outline(x,y,W-2*v,D-2*v,r,z+t)),mat);
  }
  function turned(n,x,y,z,W,D,H,profile,mat){
    loft(n,profile.map(([t,r])=>Array.from({length:32},(_,i)=>{
      const a=2*pi*i/32;return [x+W*.5*r*Math.cos(a),y+D*.5*r*Math.sin(a),z+t*H];
    })),mat);
  }
  function edging(name,x,y,z,W,D,H,r,wall,mat){
    const rim=(inset,at)=>outline(x,y,W-2*inset,D-2*inset,Math.max(1,r-inset),at);
    const rings=[rim(0,z),rim(0,z+H),rim(wall,z+H),rim(wall,z)],N=rings[0].length,faces=[];
    for(let k=0;k<4;k++)for(let i=0;i<N;i++){
      const next=(i+1)%N,row=k*N,after=(k+1)%4*N;
      faces.push([row+i,row+next,after+next,after+i]);
    }
    parts.push({name,v:rings.flat(),f:faces,mat,group});
  }
  function rod(n,a,b,r,mat=metal,tip=r,segments=12){
    const delta=b.map((v,i)=>v-a[i]),len=Math.hypot(...delta),axis=delta.map(v=>v/len);
    const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const v=cross(Math.abs(axis[2])<.9?[0,0,1]:[0,1,0],axis),u=v.map(t=>t/Math.hypot(...v)),q=cross(axis,u);
    loft(n,[a,b].map((pt,j)=>Array.from({length:segments},(_,i)=>pt.map((value,k)=>value+(j?tip:r)*(u[k]*Math.cos(2*pi*i/segments)+q[k]*Math.sin(2*pi*i/segments))))),mat);
  }
  function transform(start,fn){for(const p of parts.slice(start))p.v=p.v.map(fn);}
  function cushion(n,x,y,z,W,D,H,mat=fabric){
    const r=Math.min(W,D)*Math.min(.32,style.round), crown=Math.min(H*.14,W*.055,D*.055);
    const contour=(inset,at)=>outline(x,y,W-2*inset,D-2*inset,r,z+at);
    loft(n,[contour(crown,0),contour(2,H*.13),contour(0,H*.45),contour(2,H*.78),contour(crown,H*.95),contour(crown*1.9,H)],mat);
    const old=group;if(group==='body')group='trim';
    loft(n+'_welt',[contour(1,H*.70),contour(-.8,H*.72),contour(1,H*.745)],mat);group=old;
  }
  function back(n,x,y,z,W,rise,thickness){
    const start=parts.length, angle=style.rake*pi/180;
    cushion(n,0,0,0,W,rise/Math.cos(angle),thickness);
    transform(start,([X,Y,Z])=>{const t=Y+rise/(2*Math.cos(angle));return [x+X,y+t*Math.sin(angle)-Z*Math.cos(angle),z+t*Math.cos(angle)+Z*Math.sin(angle)];});
  }
  function base(n,x,y,z,W,D,H){
    const leg=Math.min(36,W*.08,D*.085), styleId=style.base;
    const spread=.35+style.round*.19;
    const X=W*spread,Y=D*(.34+style.rake*.003);
    if(styleId==='drum'){
      const twins=W>D*1.8, dia=twins?W*.35:W*.72;
      for(const [i,offset] of (twins?[-W*.245,W*.245]:[0]).entries()){
        turned(n+'_pedestal_'+i,x+offset,y,z,dia,D*.76,H,[[0,.93],[.06,1],[.12,.98],[.88,.55+style.round*.65],[1,.82]],wood);
        turned(n+'_collar_'+i,x+offset,y,z+H*.06,dia,D*.76,4,[[0,1],[1,1]],metal);
      }
    }else if(styleId==='plinth'){
      plate(n+'_recess',x,y,z,W*.84,D*.78,H*.23,metal,10);
      plate(n+'_plinth',x,y,z+H*.23,W*.91,D*.84,H*.77,wood,Math.min(W,D)*style.round);
    }else if(styleId==='blade'||styleId==='trestle'){
      for(const side of [-1,1]){
        const cx=x+side*W*(.25+style.round*.22);
        if(styleId==='blade'){
          plate(n+'_blade_'+side,cx,y,z,Math.min(W*.115,80),D*.77,H,wood,10);
        }else{
          plate(n+'_shoe_'+side,cx,y,z,leg*2.4,D*.80,Math.min(20,H*.14),wood,12);
          for(const t of [-1,1])rod(n+'_brace_'+side+'_'+t,[cx,y+t*D*.33,z+H*.05],[cx,y+t*D*.12,z+H],leg*.65,wood,leg*.92);
        }
      }
      rod(n+'_stretcher',[x-W*(.25+style.round*.22),y,z+H*.41],[x+W*(.25+style.round*.22),y,z+H*.41],leg*.48,metal);
    }else for(const side of [-1,1]){
      if(styleId==='sled')rod(n+'_runner_'+side,[x+side*X,y-Y,z+leg*.43],[x+side*X,y+Y,z+leg*.43],leg*.43);
      for(const end of [-1,1]){
        const px=x+side*X,py=y+end*Y,suffix=side+'_'+end;
        if(styleId==='turned'){
          turned(n+'_leg_'+suffix,px,py,z,leg*2,leg*2,H,[[0,.54],[.07,.58],[.10,.81],[.16,.85],[.21,.59],[.68,.89],[.77,1],[.86,.78],[1,.89]],wood);
        }else{
          rod(n+'_leg_'+suffix,[px,py,z+H*.045],[x+side*X*.90,y+end*Y*.88,z+H],styleId==='sled'?leg*.43:leg*.49,styleId==='sled'?metal:wood,styleId==='sled'?leg*.43:leg*.87);
          turned(n+'_glide_'+suffix,px,py,z,leg,leg,H*.06,[[0,.9],[1,1]],metal);
        }
      }
    }
  }
  function seats(){
    const low=['ottoman','footstool','bed-bench','daybed','recamier'].includes(id);
    const noBack=low&&id!=='recamier', club=['club-chair','wing-chair','loveseat','salon-sofa','chaise-sectional'].includes(id);
    const heightFraction={ 'counter-stool':.69,'dining-chair':.54,'wing-chair':.415,'slipper-chair':.54,'banquette':.50,daybed:.70,recamier:.52,ottoman:.91 };
    const seat=h*(heightFraction[id]??(low?1:.54)),c=Math.min(seat*.34,d*.22),deck=seat-c,frame=Math.min(85,deck*.42);
    const L=id==='chaise-sectional'?d*.58:d, y=(d-L)/2, widths=id==='salon-sofa'||id==='chaise-sectional'?3:id==='loveseat'||id==='banquette'?2:1;
    base('Underframe',0,y,0,w*.97,L*.96,deck-frame);
    plate('Seat_rail',0,y,deck-frame,w,L,frame,wood,Math.min(w,L)*style.round,5);
    const aw=club?w*(widths===1?.116:.063):0;
    for(let i=0;i<widths;i++){
      const W=(w-2*aw)/widths,x=(i+.5-widths/2)*W;
      const extension=id==='chaise-sectional'&&i===widths-1?d-L:0;
      if(extension){
        base('Chaise_base',x,-d/2+extension/2,0,W*.97,extension*.97,deck-frame);
        plate('Chaise_rail',x,-d/2+extension/2,deck-frame,W,extension,frame,wood,15);
      }
      if(id==='recamier'){
        const points=[[-.5,.65],[-.47,.89],[-.41,1],[-.34,.91],[-.20,.64],[-.10,.55],[.08,.55],[.22,.60],[.38,.55],[.50,.52]];
        const sections=[];
        for(let k=0;k<points.length-1;k++)for(let j=0;j<5;j++){
          const a=points[k],b=points[k+1],t=j/5,ease=(1-Math.cos(t*pi))/2;
          sections.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*ease]);
        }
        sections.push(points.at(-1));
        const thick=h*.105;
        loft('Contoured_chaise',sections.map(([u,v])=>{const X=u*w,Z=h*v;
          return [[X,-d*.43,Z-thick],[X,d*.43,Z-thick],[X,d*.48,Z-thick*.68],[X,d*.485,Z-thick*.34],[X,d*.44,Z-4],[X,d*.32,Z],[X,-d*.32,Z],[X,-d*.44,Z-4],[X,-d*.485,Z-thick*.34],[X,-d*.48,Z-thick*.68]];
        }),fabric);
        for(const side of [-1,1])for(const [k,[u,v]] of [points[2],points[5],points[8]].entries())
          rod('Shell_stay_'+side+'_'+k,[u*w,d*.30*side,deck],[u*w,d*.30*side,h*v-thick*.75],12,wood);
      }else cushion('Seat_cushion_'+i,x,y-extension/2,deck,W-5,L+extension-4,c);
      if(!noBack&&id!=='recamier'){
        group='backrest';
        const rise=(h-seat)*.98, depth=Math.min(112,L*.155), by=d*.48-rise*Math.tan(style.rake*pi/180);
        for(const side of [-1,1]){
          const px=x+side*W*.30;
          rod('Back_stile_'+i+'_'+side,[px,d*.36,deck-frame*.50],[px,by+rise*.31*Math.tan(style.rake*pi/180)-6,seat+rise*.31],Math.min(17,W*.028),wood);
        }
        back('Raked_back_'+i,x,by,seat-12,W-5,rise,depth);
        if(['slat','channel','reed'].includes(style.detail)){
          const ribs=style.detail==='reed'?7:4;
          for(let k=0;k<ribs;k++){
            const offset=x+W*.76*((k+.5)/ribs-.5), a=style.rake*pi/180;
            rod('Back_'+style.detail+'_'+i+'_'+k,[offset,by+rise*.18*Math.tan(a)-depth+1,seat+rise*.18],[offset,by+rise*.84*Math.tan(a)-depth+1,seat+rise*.84],style.detail==='slat'?7:3,style.detail==='slat'?wood:fabric);
          }
        }
      }
      group='body';
    }
    if(club)for(const side of [-1,1]){
      group='arms';
      const tall=id==='wing-chair';
      cushion('Arm_'+side,side*(w-aw)/2,y+L*.04,deck,aw,L*.86,(h-seat)*(tall?.52:.49)+c);
      if(tall)cushion('Wing_'+side,side*(w-aw)/2,d*.27,seat+(h-seat)*.43,aw,d*.34,(h-seat)*.52);
    }
    group='body';
    if(id==='counter-stool'){
      rod('Footrest_crossbar',[-w*.37,-d*.33,seat*.41],[w*.37,-d*.33,seat*.41],10);
      for(const s of [-1,1])rod('Footrest_return_'+s,[s*w*.37,-d*.33,seat*.41],[s*w*.31,0,seat*.41],8);
    }
    if(id==='daybed'){group='accessories';for(const side of [-1,1])rod('Bolster_'+side,[side*w*.40,-d*.44,seat+(h-seat)/2],[side*w*.40,d*.44,seat+(h-seat)/2],(h-seat)/2,fabric,(h-seat)/2,40);}
    if(id==='recamier'){group='accessories';rod('Neck_roll',[-w*.37,-d*.35,h*.99],[-w*.37,d*.35,h*.99],d*.070,fabric,d*.070,40);}
    if(id==='ottoman'){group='accessories';plate('Serving_tray',w*.18,0,seat,w*.38,d*.62,h-seat,wood,16,4);}
  }
  function beds(){
    const canopy=id==='canopy-bed', wing=id==='wing-bed',wide=id==='panel-bed';
    const bedW=w*(wide?.75:wing?.91:.98),foot=canopy?h*.09:Math.min(h*.18,180), deck=foot+65;
    const mattressH=Math.min(245,d*.105),pillowH=85,head=canopy?h*.46:h;
    base('Bed_support',0,0,0,bedW*.96,d*.93,foot);
    plate('Upholstered_rail',0,0,foot,bedW,d*.97,65,wood,32,6);
    const hbDepth=Math.min(90,d*.045);
    const headW=wing?bedW:w;
    plate('Headboard_frame',0,d*.46,foot,headW,hbDepth,head-foot,wood,15,4);
    const panels=style.detail==='reed'?8:style.detail==='channel'?6:style.detail==='frame'?3:4;
    for(let i=0;i<panels;i++){
      const width=(headW-30)/panels;
      const start=parts.length;
      cushion('Head_panel_'+i,0,0,0,width-4,head-foot-30,hbDepth*.42);
      transform(start,([X,Y,Z])=>[(i+.5-panels/2)*width+X,d*.46-hbDepth/2-Z,foot+15+(head-foot-30)/2+Y]);
    }
    if(wing)for(const s of [-1,1])plate('Wing_return_'+s,s*(w*.5-30),d*.38,foot,60,d*.20,h-foot,fabric,22,6);
    if(canopy){
      group='canopy';
      for(const a of [-1,1])for(const b of [-1,1])plate('Post_'+a+'_'+b,a*(bedW/2-22),b*d*.46,deck,42,42,h-deck-36,wood,4);
      for(const s of [-1,1]){
        plate('Top_side_'+s,s*(bedW/2-22),0,h-36,42,d*.92+42,36,wood);
        plate('Top_cross_'+s,0,s*d*.46,h-36,bedW-86,42,36,wood);
      }
    }
    group='bedding';
    cushion('Mattress',0,-d*.035,deck,bedW-44,d*.88,mattressH,'linen');
    cushion('Folded_coverlet',0,-d*.29,deck+mattressH,bedW-36,d*.36,27,fabric);
    for(const s of [-1,1])cushion('Pillow_'+s,s*bedW*.238,d*.255,deck+mattressH,bedW*.426,d*.20,pillowH,'linen');
  }
  function tables(){
    const vanity=id==='dressing-table', isRound=id==='breakfast-table', nest=id==='nesting-tables';
    const topZ=vanity?h*.53:h, T=Math.min(48,topZ*.08);
    function surface(name,x,y,W,D,H,round,mat){
      const kneeSpace=['writing-desk','dressing-table','dining-table'].includes(id);
      if(kneeSpace&&style.base==='plinth'){
        for(const side of [-1,1]) base(name+'_end_'+side,x+side*W*.36,y,0,W*.15,D*.80,H-T-9);
      }else base(name+'_base',x,y,0,W*(round?.77:.96),D*(round?.77:.96),H-T-9);
      const r=round?Math.min(W,D)*.495:Math.min(W,D)*style.round;
      plate(name+'_bearer',x,y,H-T-9,W*(round?.86:.93),D*(round?.86:.93),9,wood,r,1);
      const original=group;if(group==='body')group='trim';
      edging(name+'_underlip',x,y,H-T-9,W*.96,D*.96,9,r,3,metal);
      group=original;
      plate(name+'_top',x,y,H-T,W,D,T,mat,r,5);
    }
    if(nest){
      surface('High',-w*.19,d*.08,w*.62,d*.82,h,true,stone);
      group='companion';surface('Low',w*.23,-d*.16,w*.53,d*.65,h*.71,true,wood);return;
    }
    surface('Table',0,0,w,d,topZ,isRound,['coffee-table','end-table','hall-console','breakfast-table','dressing-table'].includes(id)?stone:wood);
    if(['writing-desk','dressing-table','hall-console'].includes(id)){
      group='drawer';const dx=id==='writing-desk'?w*.25:0,W=w*(id==='writing-desk'?.37:.61),dh=Math.min(88,topZ*.12);
      plate('Drawer_box',dx,0,topZ-T-9-dh,W,d*.73,dh,wood,6);
      plate('Drawer_front',dx,-d*.372,topZ-T-9-dh+2,W+5,18,dh-4,wood,4);
      rod('Drawer_pull',[dx-W*.10,-d*.402,topZ-T-dh*.5],[dx+W*.10,-d*.402,topZ-T-dh*.5],5);
    }
    if(vanity){
      group='mirror';const diameter=Math.min(w*.69,h-topZ-50),cy=d*.34,z=h-diameter/2;
      for(const s of [-1,1])rod('Mirror_post_'+s,[s*diameter*.28,cy,topZ],[s*diameter*.28,cy,z],9);
      rod('Mirror_rim',[0,cy-8,z],[0,cy+14,z],diameter/2,metal,diameter/2,64);
      rod('Mirror_face',[0,cy-12,z],[0,cy-8,z],diameter*.478,'mirror',diameter*.478,64);
    }
  }
  function cabinets(){
    const foot=Math.min(155,h*.18),T=Math.min(27,w*.038,d*.061),z=foot+T, top=h-T,inner=top-z;
    const shelfStyle=['vitrine','bookcase','bar-cabinet'].includes(id),media=id==='media-cabinet';
    base('Cabinet_base',0,0,0,w*.95,d*.93,foot);
    plate('Bottom',0,0,foot,w,d,T);
    plate('Crown',0,0,top,w,d,T,['sideboard','nightstand','entry-cabinet'].includes(id)?stone:wood,Math.min(16,d*style.round),3);
    for(const s of [-1,1])plate('Side_'+s,s*(w-T)/2,0,z,T,d,inner);
    plate('Back',0,(d-T)/2,z,w-2*T,T,inner,wood);
    const cols=media?3:id==='sideboard'?4:shelfStyle||id==='entry-cabinet'?2:1;
    const bay=(w-(cols+1)*T)/cols;
    for(let i=1;i<cols;i++)plate('Partition_'+i,-w/2+T/2+i*(bay+T),0,z,T,d-T*2,inner);
    const rows=id==='tallboy'?5:id==='nightstand'?2:1;
    for(let i=0;i<cols;i++){
      const cx=-w/2+T+bay/2+i*(bay+T);
      if(rows>1)for(let j=0;j<rows;j++){
        const bottom=z+j*inner/rows+5,sideH=inner/rows*.65;
        plate('Drawer_floor_'+i+'_'+j,cx,0,bottom,bay-9,d*.78,9);
        for(const side of [-1,1])plate('Drawer_side_'+i+'_'+j+'_'+side,cx+side*(bay/2-10),0,bottom+9,10,d*.78,sideH);
        plate('Drawer_back_'+i+'_'+j,cx,d*.38,bottom+9,bay-28,9,sideH);
      }else if(!shelfStyle&&!(media&&i===1)){
        plate('Adjustable_shelf_'+i,cx,0,z+inner*.50,bay,d*.84,T*.7);
      }
      if(id==='bar-cabinet')for(let k=0;k<3;k++)
        plate('Glass_rack_'+i+'_'+k,cx+bay*(k-1)*.27,0,top-32,20,d*.70,32,wood);
      if(shelfStyle||media&&i===1){
        const shelves=id==='bookcase'||id==='vitrine'?4:id==='bar-cabinet'?3:1;
        group='shelves';
        for(let k=1;k<=shelves;k++)plate('Shelf_'+i+'_'+k,cx,0,z+k*inner/(shelves+1),bay,d-T*2,T*.70,id==='vitrine'?'glass':wood);
        group='body';
        if(id!=='vitrine')continue;
      }
      const old=group;group='fronts';
      for(let j=0;j<rows;j++){
        const Z=z+j*inner/rows+3,H=inner/rows-6,Y=-d/2+8;
        if(id==='vitrine'){
          plate('Glazing_'+i,cx,Y,Z+23,bay-44,6,H-46,'glass');
          for(const s of [-1,1]){
            plate('Door_stile_'+i+'_'+s,cx+s*(bay/2-12),Y,Z,24,19,H,wood);
            plate('Door_rail_'+i+'_'+s,cx,Y,Z+(s>0?H-25:0),bay-47,19,25,wood);
          }
        }else{
          plate('Front_'+i+'_'+j,cx,Y,Z,bay-2,18,H,wood,4);
          if(['reed','slat','channel'].includes(style.detail)){
            const ribs=style.detail==='reed'?11:style.detail==='slat'?6:4;
            for(let k=0;k<ribs;k++)plate('Reed_'+i+'_'+j+'_'+k,cx+bay*.91*((k+.5)/ribs-.5),Y-11,Z+8,Math.min(12,bay/(ribs*3)),5,H-16,wood,2,.5);
          }else if(style.detail==='frame')plate('Raised_panel_'+i+'_'+j,cx,Y-11,Z+15,bay-32,6,H-30,wood,9);
        }
        const handleY=Y-22, handleX=rows>1?cx:cx+bay*.34;
        const handleZ=Z+H*(rows>1?.62:.70);
        rod('Pull_'+i+'_'+j,[handleX-bay*.075,handleY,handleZ],[handleX+bay*.075,handleY,handleZ],5);
        for(const side of [-1,1])rod('Pull_pin_'+i+'_'+j+'_'+side,[handleX+side*bay*.075,handleY,handleZ],[handleX+side*bay*.075,Y-8,handleZ],3);
      }
      group=old;
    }
  }
  function trolley(){
    const wheel=Math.min(48,h*.06),post=10;
    for(const s of [-1,1])for(const t of [-1,1]){
      const x=s*w*.425,y=t*d*.40;
      rod('Caster_'+s+'_'+t,[x-10,y,wheel],[x+10,y,wheel],wheel,'rubber');
      rod('Hub_'+s+'_'+t,[x-12,y,wheel],[x+12,y,wheel],wheel*.31,metal);
      rod('Upright_'+s+'_'+t,[x,y,wheel],[x,y,h*(s>0?.985:.82)],post,metal);
    }
    for(const [j,z] of [h*.18,h*.78].entries()){
      group=j?'body':'lowerTray';plate('Tray_'+j,0,0,z,w*.93,d*.93,22,wood,style.round*d,3);
      for(const s of [-1,1])plate('Tray_lip_'+j+'_'+s,0,s*d*.44,z+22,w*.88,9,18,wood);
    }
    group='body';rod('Push_handle',[w*.425,-d*.40,h-post],[w*.425,d*.40,h-post],post,wood);
  }
  function valet(){
    const t=Math.min(w*.05,20),X=w*.32;
    base('Stand_foot',0,0,0,w,d,h*.10);
    plate('Base_plate',0,0,h*.10,w*.94,d*.89,t*1.2,wood,d*style.round);
    const shoulder=.96-style.rake/135;
    const jointZ=h*(.95+(shoulder+.035-.95)*(.32-style.round*.60)/(.39-style.round*.60));
    for(const s of [-1,1])rod('Post_'+s,[s*X,0,h*.10],[s*X,0,jointZ],t*.65,wood);
    const pts=[[-.48,shoulder],[-.39,shoulder+.035],[-style.round*.60,.95],[0,.99],[style.round*.60,.95],[.39,shoulder+.035],[.48,shoulder]];
    for(let i=1;i<pts.length;i++)rod('Hanger_'+i,[pts[i-1][0]*w,0,pts[i-1][1]*h],[pts[i][0]*w,0,pts[i][1]*h],t,wood);
    rod('Trouser_bar',[-X,0,h*.55],[X,0,h*.55],t*.65);
    group='accessories';plate('Watch_tray',0,-d*.10,h*.72,w*.69,d*.49,20,wood,d*style.round*.4,3);
  }
  ({seat:seats,bed:beds,table:tables,case:cabinets,trolley,valet})[type.form]();
  return parts;
}
if(typeof module!=='undefined')module.exports=interiorModel;
