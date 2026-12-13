/* Dimensions are millimetres. Each named solid goes to both the viewer and exporters. */
function buildReferenceFurniture(id, p, g, familyType) {
  const {width:w, depth:d, height:h, seat:s, thick:t=35, count:n=4}=p;
  const {box,beam,ellipse,sweep}=g;
  const pi=Math.PI;
  function block(name,x,y,z,width,depth,height,material='main'){
    if(/worktop|study_desk|book_shelf|writing_tablet|side_panel|table_top/i.test(name)){
      const r=Math.min(4,width*.035,depth*.035,height*.16);
      const layers=[[0,r],[r,0],[height-r,0],[height,r]];
      sweep(name,layers.map(([level,inset])=>{
        const X=width/2-inset,Y=depth/2-inset;
        return [[-X+r,-Y],[X-r,-Y],[X,-Y+r],[X,Y-r],[X-r,Y],[-X+r,Y],[-X,Y-r],[-X,-Y+r]].map(([u,v])=>[x+u,y+v,z+level]);
      }),material);return;
    }
    box(name,x-width/2,y-depth/2,z,width,depth,height,material);
  }
  function pad(name,x,y,z,width,depth,height,material='main'){
    const upholstered=/cushion|pillow|backrest|chair_back|chair_seat|folding_seat|tier_|seat_pad|raised_back/i.test(name);
    // A crowned top, rolled edge and a shallow welt share the same closed
    // surface so that switching a cushion off also removes its seam.
    const profile=upholstered?
      [[0,.86],[.05,.92],[.16,.973],[.29,.992],[.32,1],[.35,.992],[.53,.991],[.73,.966],[.87,.88],[.96,.64],[1,.23]]:
      [[0,.91],[.16,.985],[.48,1],[.84,.98],[1,.89]];
    const segments=upholstered?48:32;
    sweep(name,profile.map(([level,size])=>Array.from({length:segments},(_,i)=>{
      const a=2*pi*i/segments;
      const rounded=v=>Math.sign(v)*Math.pow(Math.abs(v),.38);
      return [x+width*.5*size*rounded(Math.cos(a)),y+depth*.5*size*rounded(Math.sin(a)),z+level*height];
    })),material);
  }
  function caster(name,x,y,r){
    const center=r,halfAxle=r*.65;
    beam(name+'_spindle',[x,y,center],[x,y,2*r],r*.21,'support');
    for(const side of [-1,1]){
      const axle=x+side*halfAxle;
      const tyre=[[-.27,.82],[-.21,.95],[-.12,1],[.12,1],[.21,.95],[.27,.82]];
      sweep(name+'_wheel_'+side,tyre.map(([offset,radius])=>Array.from({length:18},(_,i)=>{
        const a=2*pi*i/18;
        return [axle+offset*r,y+r*radius*Math.cos(a),center+r*radius*Math.sin(a)];
      })),'support');
    }
    beam(name+'_axle',[x-halfAxle,y,center],[x+halfAxle,y,center],r*.24,'support');
  }
  function spray(name,x,y,z,r,seed){
    // Each folded leaf has two skins and a ridge. Merge the leaves of a shoot
    // into one named component for part selection and file size.
    const vertices=[],faces=[];
    for(let i=0;i<15;i++){
      const a=i*2.39996+seed,length=r*(.62+.36*Math.sin(i*1.36+seed));
      const reach=.3+.6*i/15,tipZ=z+r*(.38+.72*(1-reach));
      const root=[x+Math.cos(a)*r*reach*.5,y+Math.sin(a)*r*reach*.5,z+r*.4];
      const end=[root[0]+length*Math.cos(a),root[1]+length*Math.sin(a),tipZ];
      const mid=root.map((v,k)=>(v+end[k])/2),side=[-Math.sin(a)*r*.13,Math.cos(a)*r*.13,0];
      const leaf=[root,mid.map((v,k)=>v+side[k]),end,mid.map((v,k)=>v-side[k]),[mid[0],mid[1],mid[2]+r*.10],[mid[0],mid[1],mid[2]-r*.023]];
      const start=vertices.length;vertices.push(...leaf);
      for(let j=0;j<4;j++){faces.push([start+j,start+(j+1)%4,start+4],[start+(j+1)%4,start+j,start+5]);}
    }
    g.add(name,vertices,faces,seed%2?'leaf':'sage');
  }
  function sled(name,x,y,z,width,depth,top){
    for(const side of [-1,1]) {
      const X=x+side*width*.45;
      block(name+'_foot_'+side,X,y,z,38,depth,32,'support');
      for(const end of [-1,1])block(name+'_leg_'+side+'_'+end,X,y+end*(depth/2-19),z+32,38,38,top-z-32,'support');
    }
  }
  function shell(name,W,D,H,wall,shape){
    // Sweep a U shaped strip over the two jambs and roof. An elliptical crown
    // produces the cocoon, a smaller corner radius produces the cabinet hood.
    const radiusX=shape==='egg'?W*.49:Math.min(W*.16,H*.16);
    const radiusZ=shape==='egg'?H*.55:radiusX;
    const stations=[[-W/2,0,1,0]];
    for(let i=0;i<=32;i++){
      const angle=pi*i/32, sign=i<16?-1:1;
      stations.push([sign*(W/2-radiusX)-radiusX*Math.cos(angle),H-radiusZ+radiusZ*Math.sin(angle),Math.cos(angle),-Math.sin(angle)]);
    }
    stations.push([W/2,0,-1,0]);
    sweep(name,stations.map(([x,z,nx,nz])=>[[x,-D/2,z],[x,D/2,z],[x+wall*nx,D/2,z+wall*nz],[x+wall*nx,-D/2,z+wall*nz]]),'accent');
  }
  function chair(){
    const swivel=id==='swivel-study-stool', perch=id==='perching-lean-stool', tub=id==='soft-pod-chair', hood=id==='acoustic-study-pod-seat';
    const wing=id==='privacy-wing-chair', lounge=id==='reading-lounge-chair', tablet=id==='tablet-arm-study-chair'||id==='compact-exam-chair'||hood;
    const highBack=id==='high-back-quiet-study-chair', exam=id==='compact-exam-chair';
    const H=h, seatWidth=w*(hood||wing||tub?.82:.94);
    if(swivel){
      beam('Swivel_column',[0,0,80],[0,0,s-t],25);
      for(let i=0;i<5;i++){
        const a=2*pi*i/5, x=w*.48*Math.cos(a), y=d*.52*Math.sin(a);
        beam('Base_spoke_'+i,[0,0,110],[x,y,40],16);
        caster('Caster_'+i,x,y,24);
      }
    }else if(tub||hood){
      ellipse('Recessed_plinth',0,0,0,w*.40,d*.40,s*.22,'accent');
      pad('Seat_base',0,0,s*.22,w*.88,d*.86,s*.78-t);
    }else if(exam){
      // Compact cantilever-style sled frame, with closed side runners.
      const R=12, X=w*.39, Y=d*.40, Z=s-t-12;
      for(const side of [-1,1]){
        const x=side*X;
        beam('Exam_runner_'+side,[x,-Y,R],[x,Y,R],R);
        beam('Exam_front_stile_'+side,[x,-Y,R],[x,-d*.30,Z],R);
        beam('Exam_rear_stile_'+side,[x,Y,R],[x,d*.30,Z],R);
        beam('Exam_seat_rail_'+side,[x,-d*.30,Z],[x,d*.30,Z],R);
      }
      beam('Exam_crossbrace',[-X,Y,R],[X,Y,R],R);
    }else{
      for(const side of [-1,1]) for(const end of [-1,1]){
        beam('Leg_'+side+'_'+end,[side*w*.46,end*d*.46,0],[side*w*.37,end*d*.34,s-t],perch||lounge?24:15,perch||lounge?'accent':'support');
      }
      if(perch)beam('Footrest',[-w*.43,-d*.44,s*.30],[w*.43,-d*.44,s*.30],12);
    }
    pad('Seat_cushion',0,-d*.055,s-t,seatWidth,d*.86,t);
    if(tub||wing){
      const sections=[];
      for(let i=0;i<=36;i++){
        const a=-.45+ (pi+.9)*i/36, c=Math.cos(a),b=Math.sin(a);
        const top=s+H*(wing?.78+.22*Math.max(0,b):.38+.62*Math.max(0,b));
        sections.push([[w*.49*c,d*.47*b,s-t],[w*.41*c,d*.37*b,s-t],[w*.41*c,d*.37*b,top-10],[w*.49*c,d*.47*b,top]]);
      }
      sweep('Wraparound_shell',sections,wing?'accent':'main');
    }
    const backHeight=perch?H*.60:H*(hood?.55:highBack?.76:1);
    const before=g.out.length;
    pad('Back_cushion',0,0,0,seatWidth*.95,backHeight,Math.min(d*.17,85));
    if(perch||lounge){
      const a=p.angle*pi/180, rise=backHeight/Math.cos(a), bottom=s+8;
      const backPoint=(x,v,q)=>[x,d*.29+v*Math.sin(a)+q*Math.cos(a),bottom+v*Math.cos(a)-q*Math.sin(a)];
      g.out[before].v=g.out[before].v.map(([x,y,z])=>backPoint(x,(y/backHeight+.5)*rise,-z));
      const railsZ=s-t-16-(perch?12:4);
      for(const side of [-1,1]){
        const x=side*w*.37;
        block('Side_apron_'+side,x,0,railsZ-18,28,d*.72,34,'accent');
        block('Seat_rail_'+side,0,side*d*.33,railsZ-18,w*.74-28,25,34,'accent');
        const end=backPoint(side*w*.30,rise*.32,5);
        beam('Back_stile_'+side,[side*w*.30,d*.29,railsZ],end,12,'support');
        beam('Back_fastener_'+side,end,[end[0],end[1]+9,end[2]],7,'support');
      }
      if(lounge){
        block('Front_stretcher',0,-d*.416,s*.32,w*.86-24,24,32,'accent');
        for(const side of [-1,1])block('Side_stretcher_'+side,side*w*.43,0,s*.32,24,d*.85,32,'accent');
        for(let j=0;j<6;j++)block('Seat_webbing_'+j,0,(j/5-.5)*(d*.66-50),railsZ+16,w*.74,25,4,'support');
      }else{
        pad('Saddle_shell',0,-d*.055,s-t-12,seatWidth,d*.85,12,'accent');
        block('Back_shell',0,0,0,seatWidth*.91,18,rise*.84,'accent');
        const shellPart=g.out[g.out.length-1];
        shellPart.v=shellPart.v.map(([X,Y,Z])=>backPoint(X,Z+rise*.04,Y+12));
      }
    }else g.out[before].v=g.out[before].v.map(([x,y,z])=>[x,d*.32+z+y*.10,s+y+backHeight/2]);
    if(!wing&&!tub&&!hood&&!perch&&!lounge)for(const side of [-1,1])
      beam('Back_support_'+side,[side*w*.29,d*.25,s-t],[side*w*.29,d*.38,s+backHeight*.28],15,'support');
    if(highBack){
      // Separate padded headrest, supported by continuous rear uprights.
      pad('Headrest',0,0,0,seatWidth*.70,H*.22,Math.min(d*.19,90));
      const head=g.out[g.out.length-1];
      head.v=head.v.map(([x,y,z])=>[x,d*.32+z+y*.10+H*.086,s+H*.87+y]);
      for(const side of [-1,1])beam('Headrest_stile_'+side,[side*w*.23,d*.42,s+backHeight*.26],[side*w*.23,d*.42+H*.085,s+H*.95],12,'support');
    }
    if(hood){
      shell('Acoustic_hood',w,d,s+H+75,Math.min(35,w*.05),'round');
      pad('Rear_lining',0,d*.43,0,w*.90,d*.12,s+H*.95);
    }
    if(lounge)for(const a of [-1,1]){
      beam('Armrest_'+a,[a*w*.47,-d*.42,s+H*.31],[a*w*.47,d*.37,s+H*.4],20,'accent');
      beam('Front_post_'+a,[a*w*.37,-d*.34,s-t],[a*w*.47,-d*.42,s+H*.31],18,'accent');
      beam('Rear_post_'+a,[a*w*.37,d*.34,s-t],[a*w*.47,d*.37,s+H*.4],18,'accent');
    }
    if(tablet){
      const tabletZ=exam?s+Math.max(170,Math.min(260,H*.48)):s+H*.42;
      if(exam){
        beam('Exam_tablet_post',[-w*.39,-d*.30,s-t-12],[-w*.39,-d*.30,tabletZ-10],12);
        beam('Exam_tablet_bracket',[-w*.39,-d*.30,tabletZ-10],[-w*.13,-d*.30,tabletZ-10],10);
        block('Exam_writing_surface',-w*.22,-d*.32,tabletZ,w*.58,d*.56,22,'accent');
      }else{
        beam('Writing_arm',[-w*.43,-d*.20,s-t],[-w*.43,-d*.20,tabletZ],14);
        pad('Writing_tablet',-w*.31,-d*.23,tabletZ,w*.48,d*.40,25,'accent');
      }
    }
  }
  function nook(){
    const egg=id==='reading-cocoon-chair'||id==='acoustic-nest-chair';
    const window=id==='window-reading-perch', gable=id==='book-nook-daybed', study=id==='semi-enclosed-study-nook';
    const slats=study||id==='alcove-bench-with-side-panels', canopy=id==='canopy-reading-lounger';
    const inner=w-2*t, opening=gable?inner*.75:inner, center=gable?inner*.125:0;
    if(gable||slats){
      for(const side of [-1,1])block('Side_panel_'+side,side*(w-t)/2,0,0,t,d,gable?h*.76:h,'accent');
      if(gable){
        for(const side of [-1,1])sweep('Pitched_roof_'+side,[0,1].map(end=>{
          const x=end?side*w/2:0,z=end?h*.76:h;
          return [[x,-d/2,z-t],[x,d/2,z-t],[x,d/2,z],[x,-d/2,z]];
        }),'accent');
      }else for(let i=0;i<9;i++)block('Canopy_slat_'+i,0,-d*.45+i*d*.1125,h-t,inner,d*.065,t,'accent');
    }else if(canopy){
      // Open reading pavilion: four posts, two beams and a ventilated slatted roof.
      const post=Math.min(65,t), X=w/2-post/2, Y=d*.43;
      for(const side of [-1,1]){
        for(const end of [-1,1])block('Canopy_post_'+side+'_'+end,side*X,end*Y,0,post,post,h-2*t,'support');
        block('Canopy_side_beam_'+side,side*X,0,h-2*t,post,d,t,'support');
      }
      for(let i=0;i<9;i++)block('Open_canopy_slat_'+i,0,(i/8-.5)*d*.90,h-t,w,d*.065,t,'accent');
    }else shell('Enclosure',w,d,h,t,egg?'egg':'round');
    if(!slats&&!gable&&!canopy){
      const radius=Math.min(w,d)*.032;
      ellipse('Recessed_light_trim',0,-d*.16,h-t-7,radius,radius,8,'support');
      ellipse('Warm_diffuser',0,-d*.16,h-t-9,radius*.81,radius*.81,3,'diffuser');
    }
    if(!window&&!canopy){
      const radiusX=egg?w*.49:Math.min(w*.16,h*.16),radiusZ=egg?h*.55:radiusX;
      const outline=[[-inner/2,0],[inner/2,0]];
      if(gable)outline.push([inner/2,h*.76-t],[0,h-t],[-inner/2,h*.76-t]);
      else if(slats)outline.push([inner/2,h-t],[-inner/2,h-t]);
      else for(let i=0;i<=32;i++){
        const a=i*pi/32;
        outline.push([(i<16?1:-1)*(w/2-radiusX)+(radiusX-t)*Math.cos(a),h-radiusZ+(radiusZ-t)*Math.sin(a)]);
      }
      sweep('Acoustic_back',[d/2-t,d/2].map(Y=>outline.map(([X,Z])=>[X,Y,Z])),'main');
    }
    if(window||gable){
      const side=-w*.36;
      for(let i=1;i<=3;i++)block('Book_shelf_'+i,side,0,s+(h*.70-s)*i/3,w*.20,d*.77,t,'accent');
      block('Shelf_upright',-w*.25,0,s,t,d*.77,h*.70-s,'accent');
    }
    if(study){
      block('Study_desk',0,d*.17,s*1.60,inner,d*.51,t,'accent');
      pad('Chair_seat',0,-d*.19,s-65,w*.35,d*.32,65);
      sled('Chair_frame',0,-d*.19,0,w*.31,d*.28,s-65);
      pad('Chair_back',0,-d*.34,s,w*.31,65,h*.20);
      return;
    }
    block('Seat_plinth',center,-d*.035,0,opening*.88,d*.77,s*.7,'support');
    pad('Seat_cushion',center,-d*.035,s*.70,opening*.88,d*.77,s*.30);
    if(!window)pad('Backrest',center,d*.24,s,opening*.85,d*.21,Math.min(s*.9,(h-s)*.49));
    const pillowHeight=Math.min(s*.62,opening*.33),pillowWidth=Math.min(s*.75,opening*.31);
    pad('Loose_pillow',0,0,0,pillowWidth,pillowHeight,Math.min(115,d*.12));
    const pillow=g.out[g.out.length-1];
    pillow.v=pillow.v.map(([u,v,thickness])=>[
      center-opening*.25+u+.09*v,d*.16+.22*v-thickness,s+pillowHeight*.51+v-.08*u
    ]);
    if(['privacy-booth-seat','acoustic-nest-chair','canopy-reading-lounger'].includes(id)){
      beam('Table_stem',[opening*.34,-d*.29,0],[opening*.34,-d*.29,s*1.44],15);
      ellipse('Side_table',opening*.34,-d*.29,s*1.44,opening*.17,d*.14,24,'accent');
    }
    if(id==='curtained-quiet-seat')for(const side of [-1,1]){
      const folds=Array.from({length:45},(_,i)=>{
        const x=side*(inner*.48-inner*.20*i/44),y=-d*.46+Math.sin(i*pi/4)*22;
        return [[x,y,20],[x,y+7,20],[x,y+7,h*.91],[x,y,h*.91]];
      });
      sweep('Pleated_curtain_'+side,folds,'main');
    }
  }
  function lounge(){
    if(id==='nesting-ottoman-set'){
      const weights=Array.from({length:n},(_,i)=>1-.55*i/(n-1));
      const sum=weights.reduce((a,b)=>a+b,0);let left=-w/2;
      weights.forEach((weight,i)=>{
        const span=w*weight/sum,r=Math.min(span*.48,d*.48),top=(s+.20*h)*weight;
        ellipse('Timber_base_'+i,left+span/2,0,0,r*.90,r*.90,top*.10,'accent');
        sweep('Upholstered_drum_'+i,[[.10,.92],[.13,.97],[.20,1],[.84,1],[.88,.988],[.90,.998],[.965,.94],[1,.76]].map(([z,k])=>
          Array.from({length:40},(_,j)=>[left+span/2+r*k*Math.cos(j*pi/20),r*k*Math.sin(j*pi/20),z*top])),'main');
        left+=span;
      });return;
    }
    if(id==='terraced-soft-seating'){
      for(let i=0;i<n;i++){
        const W=w/n,x=(i+.5)*W-w/2;
        for(let row=0;row<3;row++){
          const y=d*((row+.5)/3-.5),rise=s*.50*(row+1);
          const base=30+row*s*.5;
          block('Timber_riser_'+row+'_'+i,x,y,15,W-3,d/3,base-15,'accent');
          block('Fabric_riser_'+row+'_'+i,x,y,base,W-3,d/3,rise-base,'main');
          pad('Tier_cushion_'+row+'_'+i,x,y,rise-1,W-3,d/3,Math.min(48,h*.14),'main');
          if(row===2)block('Back_cushion_'+i,x,y+d*.10,rise+Math.min(48,h*.14)-1,W-5,d*.13,h*.70,'support');
        }
        for(const side of [-1,1])ellipse('Leveling_foot_'+i+'_'+side,x+side*W*.34,0,0,13,13,15,'support');
      }return;
    }
    const circular=id==='circular-social-bench', serpentine=id==='s-shape-collaboration-bench';
    const ribbon=id==='ribbon-lounge-bench', double=id==='double-sided-waiting-bench';
    const depth=circular?Math.min(w*.22,d):d*.76;
    const radius=(w-depth)/2,halfArc=pi*.38;
    function point(u,v,z){
      if(circular||id==='curved-conversation-sofa'){
        const a=(u-.5)*(circular?2*pi-p.angle*pi/180:2*halfArc);
        const R=circular?radius:w/(2*Math.sin(halfArc))-depth/2;
        return [(R+v)*Math.sin(a),(R+v)*Math.cos(a),z];
      }
      let y=0,derivative=0;
      if(serpentine||id==='island-soft-seating'){
        y=d*.31*Math.sin(2*pi*u);derivative=d*.62*pi*Math.cos(2*pi*u)/w;
      }
      if(id==='boomerang-lounge-seat'){
        const a=2*u-1;y=d*.63*(1-Math.sqrt(a*a+.014));derivative=-d*1.26*a/(Math.sqrt(a*a+.014)*w);
      }
      const scale=1/Math.hypot(1,derivative);
      return [(u-.5)*w-v*derivative*scale,y+v*scale,z];
    }
    function strip(name,i,profile,mat,rounded=false){
      const steps=16;
      const sections=Array.from({length:steps+1},(_,j)=>{
        const u=(i+.003+.994*j/steps)/n;
        const inset=rounded&&(j===0||j===steps)?.033:0;
        const midY=profile.reduce((a,q)=>a+q[0],0)/profile.length,midZ=profile.reduce((a,q)=>a+q[1],0)/profile.length;
        return profile.map(([y,z])=>point(u,y+(midY-y)*inset,z+(midZ-z)*inset));
      });
      sweep(name+'_'+i,sections,mat);
    }
    function band(name,i,y1,y2,z1,z2,mat){strip(name,i,[[y1,z1],[y2,z1],[y2,z2],[y1,z2]],mat);}
    function upholstery(name,i,y1,y2,z1,z2,lean,mat){
      const profile=[[.08,0],[.92,0],[.985,.07],[1,.20],[1,.71],[.995,.78],[1,.81],[.974,.90],[.895,.98],[.55,1],[.12,.98],[.035,.91],[0,.76],[0,.20],[.018,.08]];
      const round=profile.flatMap(([v,q],j)=>{
        const [nextV,nextQ]=profile[(j+1)%profile.length];
        return [.20,.80].map(f=>[v+(nextV-v)*f,q+(nextQ-q)*f]);
      });
      strip(name,i,round.map(([v,q])=>[y1+(y2-y1)*v+q*lean,z1+(z2-z1)*q]),mat,true);
    }
    const thickness=Math.min(30,depth*.07);
    for(let i=0;i<n;i++){
      if(ribbon||double){
        // Fabricate the curved plywood section with constant normal thickness.
        // Stations blend the seat, lumbar bend and rolled back on the one-sided model.
        function panel(name,curve,mirror=1){
          const edge=curve.map(([y,z],j)=>{
            const a=curve[Math.max(0,j-1)],b=curve[Math.min(curve.length-1,j+1)],dy=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dy,dz);
            return [y+thickness*dz/len,z-thickness*dy/len];
          });
          strip(name,i,[...curve,...edge.reverse()].map(([y,z])=>[mirror*y,z]),'accent');
        }
        if(ribbon){
          panel('Moulded_plywood',[[-.49*depth,s-8],[-.46*depth,s],[-.22*depth,s+4],[.04*depth,s],[.14*depth,s+7],[.21*depth,s+24],[.26*depth,s+h*.18],[.33*depth,s+h*.76],[.36*depth,s+h*.95],[.40*depth,s+h],[.44*depth,s+h*.94],[.48*depth,s+h*.59],[.54*depth,s+h*.28]]);
        }else{
          for(const sign of [-1,1])panel('Seat_leaf_'+sign,[[-.50*depth,s-8],[-.47*depth,s],[-.23*depth,s+4],[-.07*depth,s]],sign);
          band('Upright_back',i,-thickness/2,thickness/2,s+22,s+h,'accent');
          const u=(i+.5)/n;
          beam('Backstay_'+i,point(u,0,s-65),point(u,0,s+h*.76),11,'support');
        }
        for(const sign of [-1,1])band('Underseat_rail_'+sign,i,sign*depth*.23-12,sign*depth*.23+12,s-thickness-36,s-thickness,'support');
        const u=(i+.50)/n;
        beam('Crossmember_'+i,point(u,-depth*.3,s-thickness-16),point(u,depth*.30,s-thickness-16),14,'support');
        if(i===0||i===n-1){
          const x=(i===0?-.42:.42)*w;
          if(double)sled('End_frame_'+i,x,0,0,58,depth*.76,s-thickness);
          else{
            const path=[[depth*.29,s-thickness],[0,s-thickness],[-depth*.20,s-thickness-12],[-depth*.27,s-thickness-38],[-depth*.27,48],[-depth*.24,25],[-depth*.18,14],[depth*.32,14]];
            sweep('Bent_steel_foot_'+i,path.map(([y,z],j)=>{
              const A=path[Math.max(0,j-1)],B=path[Math.min(path.length-1,j+1)],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ny=(B[1]-A[1])/L*8,nz=(A[0]-B[0])/L*8;
              return [[x-38,y+ny,z+nz],[x+38,y+ny,z+nz],[x+38,y-ny,z-nz],[x-38,y-ny,z-nz]];
            }),'support');
          }
        }
        continue;
      }
      for(const side of [-1,1]){
        const [X,Y]=point((i+.5)/n,side*depth*.34,0);
        ellipse('Glide_'+i+'_'+side,X,Y,0,15,15,12,'support');
      }
      if(circular||serpentine){
        band('Recessed_plinth',i,-depth*.44,depth*.44,12,s*.78,'support');
        band('Steel_subframe',i,-depth*.46,depth*.46,s*.78,s*.92,'support');
        const slats=Math.max(5,Math.round((circular?(2*pi-p.angle*pi/180)*radius:w)/n/38));
        for(let j=0;j<slats;j++){
          const u=(i+(j+.5)/slats)/n,v=circular?-depth*.39:depth*.40;
          const board=(name,y1,y2,z1,z2)=>sweep(name+'_'+i+'_'+j,[-.45,.45].map(offset=>{
            const station=u+offset/(slats*n);
            return [[y1,z1],[y2,z1],[y2,z2-3],[y2-3,z2],[y1+3,z2],[y1,z2-3]].map(([y,z])=>point(station,y,z));
          }),'accent');
          board('Seat_slat',-depth/2,depth/2,s*.92,s);
          board('Back_slat',v-13,v+13,s,s+h);
        }
        const rear=circular?-depth*.39:depth*.40;
        for(const z of [s+h*.22,s+h*.78])band('Back_rail_'+Math.round(z),i,rear-12,rear+12,z,z+14,'support');
      }else{
        const deck=s*(id==='boomerang-lounge-seat'?.41:.23);
        band('Timber_base',i,-depth*.47,depth*.47,12,deck,id==='island-soft-seating'?'support':'accent');
        upholstery('Seat_cushion',i,-depth*.50,depth*.50,deck,s,0,'main');
        if(id!=='modular-lounge-blocks'||(i!==0&&i!==n-1))
          upholstery('Back_cushion',i,depth*.16,depth*.44,s,s+h,depth*.065,id==='boomerang-lounge-seat'?'support':id==='island-soft-seating'?'accent':'main');
      }
    }
  }

  // The side elevation defines the panels and fittings. The back of the
  // tapered case stays plumb and each horizontal shelf meets both end panels.
  function displayShelves(){
    const tapered=id==='angled-feature-bookcase', magazines=id==='magazine-display-rack';
    const a=p.angle*pi/180, rear=d/2,base=55, inner=w-2*t;
    const front=z=>rear-d-(h-z)*Math.tan(a);
    const finish='support';
    function sidePlate(name,x,thickness,outline,mat){
      sweep(name,[x,x+thickness].map(X=>outline.map(([y,z])=>[X,y,z])),mat);
    }
    for(const side of [-1,1]){
      const x=side*(w/2-t/2),Y=tapered?front(base):-d/2;
      for(const y of [Y+t,rear-t]){
        ellipse('Leveling_pad_'+side+'_'+Math.sign(y),x,y,0,t*.64,t*.64,7,finish);
        beam('Leveling_stem_'+side+'_'+Math.sign(y),[x,y,7],[x,y,base],5,finish);
      }
      if(tapered){
        sidePlate('Tapered_end_'+side,x-t/2,t,[[Y,base],[rear,base],[rear,h],[front(h),h]],finish);
      }else if(!magazines){
        for(const end of [-1,1])block('End_post_'+side+'_'+end,x,end*(d-t)/2,base,t,t,h-base,finish);
        for(const level of [base,h-t])block('End_rail_'+side+'_'+level,x,0,level,t,d-2*t,t,finish);
      }else{
        const R=Math.min(d*.12,44),F=-d/2+t/2,B=d/2-t/2,H=h-t/2;
        const loop=[[x,F,base],[x,F,H-R]];
        for(let j=1;j<=8;j++){let q=pi*j/16;loop.push([x,F+R*(1-Math.cos(q)),H-R+R*Math.sin(q)]);}
        for(let j=0;j<=8;j++){let q=pi*j/16;loop.push([x,B-R+R*Math.sin(q),H-R+R*Math.cos(q)]);}
        loop.push([x,B,base],[x,F,base]);
        for(let j=0;j<loop.length-1;j++)beam('End_frame_'+side+'_'+j,loop[j],loop[j+1],t*.49,finish);
        if(magazines)sidePlate('Timber_infill_'+side,x-t*.24,t*.48,[[F+t,base+18],[B-t,base+18],[B-t,H-R],[F+t,H-R*2]],'main');
      }
    }
    if(tapered){
      block('Back_panel',0,rear-t/2,base,inner,t,h-base,'main');
      block('Recessed_plinth',0,(rear+front(base))/2,12,inner-28,rear-front(base)-20,base-12,finish);
      for(let i=0;i<=n;i++){
        const z=base+(h-base-t)*i/n,F=front(z+t),B=rear-t;
        block('Book_shelf_'+i,0,(B+F)/2,z,inner,B-F,t,'main');
        for(const side of [-1,1])for(const [end,y] of [F+(B-F)*.16,B-(B-F)*.18].entries()){
          const x=side*(inner/2-7);
          block('Shelf_cleat_'+i+'_'+side+'_'+end,x,y,z-13,14,29,13,finish);
          beam('End_fastener_'+i+'_'+side+'_'+end,[side*w/2,y,z-7],[side*(w/2+2),y,z-7],4,finish);
        }
      }return;
    }
    const step=(h-base-2*t)/n;
    if(!magazines){
      block('Top_cap',0,0,h-t,inner,d,t,'main');
      block('Base_shelf',0,0,base,inner,d,t,'main');
    }
    for(let i=0;i<n;i++){
      const z=base+i*step+(magazines?8:t), F=-d*.39;
      // Angle is from horizontal: v runs up the inclined display board,
      // q measures true thickness normal to its face.
      const lip=Math.min(step*.22,55);
      const length=Math.min(d*.85/Math.cos(a),(step-12-(lip+t*.64)*Math.cos(a))/Math.sin(a));
      const point=(v,q)=>[F+v*Math.cos(a)-q*Math.sin(a),z+v*Math.sin(a)+q*Math.cos(a)];
      const outline=[point(0,0),point(length,0),point(length,t*.64),point(0,t*.64)];
      sidePlate('Display_tray_'+i,-inner/2,inner,outline,'main');
      sidePlate('Retaining_lip_'+i,-inner/2,inner,[point(0,0),point(t*.52,0),point(t*.52,lip),point(0,lip)],magazines?finish:'accent');
      const back=point(length,0);
      for(const side of [-1,1]){
        const x=side*inner/2-(side>0?t*.6:0);
        sidePlate('Tray_cheek_'+i+'_'+side,x,t*.6,[point(0,t*.64),point(length,t*.64),point(length,lip+t*.64)],magazines?finish:'accent');
        const X=side*(inner/2-8);
        beam('Frame_bracket_'+i+'_'+side,[side*(w-t)/2,rear-t/2,back[1]-12],[X,back[0],back[1]],9,finish);
        beam('Front_bracket_'+i+'_'+side,[side*(w-t)/2,-rear+t/2,z],[X,F,z],8,finish);
      }
      block('Tray_crossrail_'+i,0,back[0],back[1]-14,inner,16,14,finish);
    }
  }

  function librarySeat(){
    const stepped=id==='step-bookshelf-seating',side=t,inner=w-2*side;
    const levels=stepped?3:1,rise=Math.min(stepped?175:385,h*(stepped?.13:.22));
    const deck=levels*rise,run=stepped?d*.70:d*.94,front=-d/2-run*levels;
    for(let i=0;i<levels;i++){
      const z=(i+1)*rise,F=front+i*run,B=-d/2;
      block('Timber_carcass_'+i,0,(F+B)/2,i*rise,inner,B-F,rise,'accent');
      block('Recessed_shadow_line_'+i,0,F-2.5,z-t*.80,inner*.985,5,t*.30,'support');
      block('Tread_nosing_'+i,0,F+(run-10)/2,z,inner,run+10,2,'accent');
      pad('Seat_cushion_'+i,stepped?(i%2-.5)*w*.43:0,F+run*.49,z+2,inner*(stepped?.34:.91),run*.80,Math.min(48,rise*.20),'main');
    }
    if(!stepped){
      block('Power_plate',w*.34,front-4,rise*.36,w*.11,8,48,'support');
      for(const sign of [-1,1])beam('Outlet_'+sign,[w*.34+sign*w*.028,front-9,rise*.36+24],[w*.34+sign*w*.028,front-11,rise*.36+24],8,'accent');
    }
    for(const sign of [-1,1]){
      const x=sign*(w-side)/2;
      if(stepped){
        const elevation=[[front,0],[d/2,0],[d/2,h],[-d/2,h],[-d/2,deck]];
        for(let level=levels-1;level>=0;level--){
          const y=front+level*run;
          elevation.push([y,(level+1)*rise]);
          if(level)elevation.push([y,level*rise]);
        }
        sweep('Stepped_end_'+sign,[x-side/2,x+side/2].map(X=>elevation.map(([y,z])=>[X,y,z])),'support');
      }else{
        for(const end of [-1,1])block('Frame_post_'+sign+'_'+end,x,end*(d-t)/2,0,t,t,h,'support');
        for(const z of [0,h-t])block('End_frame_rail_'+sign+'_'+z,x,0,z,t,d-2*t,t,'support');
      }
    }
    const bottom=deck+Math.min(80,rise*.31),gap=(h-t-bottom)/n;
    block('Shelf_backing',0,d/2-t*.27,deck,inner,t*.54,h-deck,'accent');
    for(let i=0;i<=n;i++){
      const z=bottom+i*gap;
      block('Book_shelf_'+i,0,-t*.27,z,inner,d-t*.54,t,'accent');
      if(i===n)continue;
      if(stepped)block('Centre_divider_'+i,0,-t*.27,z+t,t,d-t*.54,gap-t,'accent');
      for(const side of [-1,1]){
        const x=side*inner*.24;
        for(let j=0;j<7;j++){
          const W=Math.min(27,inner*.014),D=Math.min(d*.56,(gap-t)*.61);
          block('Books_'+i+'_'+side+'_'+j,x+(j-3)*(W+4),-d*.055,z+t,W,D,(gap-t)*(.53+.33*((j+i)%4)/3),j%4===0?'support':j%2?'accent':'main');
        }
        block('Shelf_bracket_'+i+'_'+side,side*(inner/2-8),0,z-11,16,d*.55,11,'support');
      }
    }
    const plantSize=Math.min(gap*.29,d*.32,inner*.12),X=-inner*.37,Y=d*.03,Z=h-gap;
    ellipse('Planter',X,Y,Z,plantSize*.56,plantSize*.56,plantSize*.65,'support');
    for(let j=0;j<4;j++)spray('Shelf_foliage_'+j,X,Y,Z+plantSize*.62,plantSize,j);
    if(!stepped){
      const pillowH=Math.min(w*.20,gap*.58);
      pad('Loose_pillow',inner*.31,-d*.48-run*.15,deck+Math.min(48,rise*.20),pillowH*1.13,run*.38,pillowH,'main');
    }
  }

  function shelving(){
    if(id==='integrated-shelf-bench'||id==='step-bookshelf-seating')return librarySeat();
    if(["angled-feature-bookcase","magazine-display-rack","freestanding-book-display-shelf"].includes(id))return displayShelves();
    const tower=id==='feature-book-tower', display=id==='new-arrivals-display-table',cart=id==='mobile-book-cart';
    const curved=id==='curved-library-shelf';
    const open=id==='double-faced-bookstack'||cart||display||tower;
    const base=display||tower?h*.22:cart?55:50;
    const D=d;
    function section(u,Y,z){
      return [(u-.5)*w,Y+(curved?d*.60*(1-(2*u-1)**2):0),z];
    }
    function shelf(name,z,height,depth,mat){
      sweep(name,Array.from({length:curved?19:2},(_,i)=>{
        const inset=id==='double-faced-bookstack' && name.startsWith('Shelf_') ? t/w : 0;
        const u=inset+(1-2*inset)*i/(curved?18:1);
        return [section(u,-depth/2,z),section(u,depth/2,z),section(u,depth/2,z+height),section(u,-depth/2,z+height)];
      }),mat);
    }
    shelf('Base_cabinet',cart?45:0,base-(cart?45:0),d,display||tower?'main':'support');
    for(let i=0;i<n;i++){
      const z=base+(h-base-t)*i/Math.max(1,n-1);
      shelf('Shelf_'+i,z,t,D,'main');
    }
    if(tower){
      const pitch=(h-base-t)/Math.max(1,n-1);
      for(let i=0;i<n-1;i++)block(i?'Central_column_'+i:'Central_column',0,0,base+t+i*pitch,w*.27,D*.45,pitch-t,'support');
    }
    else for(const side of [-1,1]){
      const u=side===1?1:0;
      if(open && id!=='double-faced-bookstack'){
        for(const end of [-1,1])beam('Upright_'+side+'_'+end,section(u,end*D*.40,base),section(u,end*D*.40,h),16,'support');
        if(cart)beam('Cart_handle_'+side,section(u,-D*.4,h),section(u,D*.4,h),18,'support');
      }else sweep('Side_panel_'+side,[u,u-side*t/w].map(a=>[section(a,-D/2,base),section(a,D/2,base),section(a,D/2,h),section(a,-D/2,h)]),'main');
    }
    if(!open){
      sweep('Bookcase_back',Array.from({length:curved?19:2},(_,i)=>{
        const u=i/(curved?18:1);
        return [section(u,D/2,base),section(u,D/2+t,base),section(u,D/2+t,h),section(u,D/2,h)];
      }),'main');
    }
    if(cart)for(const side of [-1,1])for(const end of [-1,1])caster('Caster_'+side+'_'+end,side*w*.45,end*d*.37,25);
  }
  function desk(){
    const power=(x,y,i)=>block('Cable_module_'+i,x,y,h,w*.10,Math.min(60,d*.08),5,'support');
    if(id==='triangular-link-table'){
      const span=Math.min(w*.49,d*.89),D=span*.42;
      g.poly('Centre_connector',Array.from({length:3},(_,i)=>[D*.61*Math.sin(2*pi*i/3),D*.61*Math.cos(2*pi*i/3)]),h-t,t,'accent');
      for(let i=0;i<3;i++){
        const before=g.out.length, a=2*pi*i/3+pi/3, y=D*.30+span/2;
        block('Worktop_'+i,0,y,h-t,D,span,t);
        sled('Outer_frame_'+i,0,y+span*.38,0,D*.95,76,h-t);
        for(const o of g.out.slice(before))o.v=o.v.map(([x,y,z])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z]);
      }return;
    }
    if(id==='hexagon-team-table'){
      const corners=Array.from({length:6},(_,i)=>[w*.5*Math.cos(pi*i/3),d*.5*Math.sin(pi*i/3)]);
      g.poly('Hexagonal_top',corners,h-t,t);
      const feet=corners.map(([x,y])=>[x*.82,y*.82,18]);
      feet.forEach((a,i)=>{beam('Foot_rail_'+i,a,feet[(i+1)%6],18);beam('Leg_'+i,a,[a[0],a[1],h-t],20);});
      power(0,0,0);return;
    }
    if(id==='mobile-flip-top-table'){
      const a=p.angle*pi/180,pin=h-t-36;
      // Offset the pin toward the downward-travelling edge on deep tops
      // so even a low table can fold without passing through the floor.
      const axisY=-Math.max(0,d/2-(pin-80)),before=g.out.length;
      block('Worktop',0,0,h-t,w,d,t);
      for(const side of [-1,1]){
        const x=side*w*.38;
        block('Mounting_plate_'+side,x,axisY,h-t-7,72,100,7,'support');
        for(const offset of [-22,22]){
          const X=x+offset;
          block('Hinge_ear_'+side+'_'+offset,X,axisY,pin,8,32,29,'support');
          beam('Hinge_boss_'+side+'_'+offset,[X-4,axisY,pin],[X+4,axisY,pin],16);
        }
      }
      for(const part of g.out.slice(before))part.v=part.v.map(([x,y,z])=>[x,axisY+(y-axisY)*Math.cos(a)-(z-pin)*Math.sin(a),pin+(y-axisY)*Math.sin(a)+(z-pin)*Math.cos(a)]);
      block('Modesty_panel',0,axisY,pin*.44,Math.min(w*.73,w*.76-32),18,pin*.24,'support');
      block('Frame_transom',0,axisY,pin*.71,w*.76-32,42,36,'support');
      for(const side of [-1,1]){
        const x=w*.38*side;
        block('Wheel_rail_'+side,x,0,48,46,d*.80,30,'support');
        block('Column_'+side,x,axisY,78,32,38,pin-78,'support');
        beam('Pivot_axle_'+side,[x-34,axisY,pin],[x+34,axisY,pin],9);
        const X=x+side*32;
        beam('Lock_lever_'+side,[X,axisY,pin],[X,axisY-34,pin-19],5);
        g.ball('Lock_knob_'+side,X,axisY-34,pin-19,9,'support');
        for(const end of [-1,1])caster('Caster_'+side+'_'+end,x,end*d*.36,24);
      }return;
    }
    block('Worktop',0,0,h-t,w,d,t);
    if(id==='height-adjustable-study-table'){
      for(const side of [-1,1]){
        const x=w*.39*side;
        block('Foot_'+side,x,0,0,55,d*.81,34,'support');
        block('Column_'+side,x,0,34,55,70,h*.55-34,'support');
        block('Telescoping_post_'+side,x,0,h*.55,44,56,h*.45-t,'support');
      }return;
    }
    if(id==='media-review-table'){
      for(const side of [-1,1])block('Panel_leg_'+side,w*.4*side,0,0,75,d*.80,h-t,'support');
    }else sled('Desk_frame',0,0,0,w*.93,d*.87,h-t);
    if(id==='double-study-desk')sled('Centre_frame',0,0,0,46,d*.87,h-t);
    if(['single-study-desk','double-study-desk','media-review-table','power-integrated-desk'].includes(id))
      block('Modesty_panel',0,d*.30,h*.30,w*.80-75,t,h*.70-t,'main');
    if(id==='cluster-study-table')pad('Power_spine',0,0,h,w*.74,d*.13,h*.18,'accent');
    if(!id.includes('single')&&!id.includes('double'))for(const side of [-1,1])power(side*w*.23,-d*.12,side);
  }
  function team(){
    const booth=['discussion-booth-set','mobile-collaboration-pod','screened-meeting-sofa'].includes(id);
    if(booth){
      const roof=id!=='screened-meeting-sofa',H=h*(roof?1.9:1.15),seat=h*.43;
      if(roof)shell('Meeting_enclosure',w,d,H,t,'round');
      pad('Acoustic_back',0,d*.43,0,w*.94,d*.09,H*.93);
      for(const side of [-1,1]){
        const x=w*.34*side;
        pad('Bench_base_'+side,x,0,0,w*.23,d*.85,seat*.79,'accent');
        pad('Bench_cushion_'+side,x,0,seat*.79,w*.24,d*.85,seat*.21);
        pad('Side_backrest_'+side,w*.44*side,0,seat,w*.09,d*.85,H*.42);
        if(id==='mobile-collaboration-pod')for(const end of [-1,1])caster('Caster_'+side+'_'+end,x,end*d*.43,35);
      }
      pad('Meeting_table',0,0,h*.72,w*.32,d*.51,t,'accent');sled('Table_frame',0,0,0,w*.22,d*.32,h*.72);
      if(roof)block('Ceiling_light',0,0,H-t-10,w*.42,30,10,'main');
      return;
    }
    if(id==='semicircular-team-bench'){
      const seats=n;
      for(let i=0;i<seats;i++){
        const span=pi/seats;
        const stations=(r1,r2,z,Z)=>Array.from({length:11},(_,j)=>{
          const a=(i+j/10)*span,x=Math.cos(a)*w/2,y=Math.sin(a)*d;
          return [[x*r1,y*r1,z],[x*r2,y*r2,z],[x*r2,y*r2,Z],[x*r1,y*r1,Z]];
        });
        sweep('Curved_desk_'+i,stations(.58,.96,h*.72,h*.72+t),'accent');
        sweep('Timber_apron_'+i,stations(.94,1,25,h*.72),'accent');
        sweep('Privacy_screen_'+i,stations(.96,1,h*.72,h*1.29),'main');
        sweep('Curved_transom_'+i,stations(.70,.74,h*.72-36,h*.72),'support');
        const a=(i+.5)*span,c=Math.cos(a),b=Math.sin(a),x=w*.21*c,y=d*.42*b;
        beam('Desk_post_'+i,[w*.36*c,d*.72*b,8],[w*.36*c,d*.72*b,h*.72],15);
        ellipse('Leveler_'+i,w*.36*c,d*.72*b,0,22,22,8,'support');
        const size=Math.min(w/(n+1)*.76,d*.30),first=g.out.length;
        pad('Task_chair_cushion_'+i,0,0,h*.41,size,size*.82,h*.08,'main');
        pad('Chair_back_'+i,0,-size*.38,h*.48,size*.89,50,h*.27,'main');
        for(const side of [-1,1]){
          beam('Backstay_'+i+'_'+side,[side*size*.30,-size*.28,h*.41],[side*size*.30,-size*.38,h*.56],7);
        }
        beam('Chair_column_'+i,[0,0,45],[0,0,h*.41],15,'support');
        for(let j=0;j<5;j++){
          const angle=j*2*pi/5,X=size*.43*Math.cos(angle),Y=size*.43*Math.sin(angle);
          beam('Chair_spoke_'+i+'_'+j,[0,0,61],[X,Y,28],9,'support');
          caster('Task_caster_'+i+'_'+j,X,Y,14);
        }
        for(const o of g.out.slice(first))o.v=o.v.map(([X,Y,Z])=>[x+X*b+Y*c,y-X*c+Y*b,Z]);
        const X=w*.43*c,Y=d*.86*b;
        block('Cable_inlet_'+i,X,Y,h*.72+t,size*.30,25,4,'support');
        if(i>0){
          const angle=i*span;
          sweep('Desk_divider_'+i,[-.007,.007].map(off=>[[.66,h*.72+t],[.94,h*.72+t],[.94,h*1.09],[.66,h*.99]].map(([rad,Z])=>[w*.5*rad*Math.cos(angle+off),d*rad*Math.sin(angle+off),Z])),'main');
        }
      }return;
    }
    if(id==='peer-learning-bench-system'){
      const step=Math.min(w*.14,340),planter=Math.min(w*.15,360),bay=(w-step-planter)/n;
      for(let i=0;i<3;i++){
        const D=d*(.75-.19*i);
        block('Access_step_'+i,-(w-step)/2,d*.38-D/2,i*h*.14,step,D,h*.14,'accent');
      }
      for(let i=0;i<n;i++){
        const X=-w/2+step+(i+.5)*bay;
        block('Lower_carcass_'+i,X,-d*.03,18,bay-3,d*.70,h*.28-18,'accent');
        block('Upper_carcass_'+i,X,d*.20,h*.28,bay-3,d*.32,h*.23,'accent');
        pad('Seat_cushion_'+i,X,d*.19,h*.51,bay*.96,d*.29,55,'main');
        pad('Back_cushion_'+i,X,d*.33,h*.51+52,bay*.93,d*.09,h*.25,'main');
        block('Front_edge_'+i,X,-d*.38-6,h*.28-15,bay-5,12,15,'accent');
      }
      const px=(w-planter)/2;
      block('Planter_box',px,d*.13,0,planter,d*.46,h*.55,'accent');
      block('Planting_bed',px,d*.13,h*.55,planter*.84,d*.39,12,'support');
      for(let j=0;j<7;j++)spray('Foliage_'+j,px+planter*.22*Math.cos(j*2.4),d*.13+d*.11*Math.sin(j*2.4),h*.55+6,Math.min(planter*.43,d*.15),j);
      const tableWidth=(w-step-planter)*.95,tableX=(step-planter)/2;
      block('Work_ledge',tableX,-d*.45,h*.57,tableWidth,d*.16,t,'accent');
      for(const side of [-1,1]){
        const X=tableX+side*tableWidth*.40;
        ellipse('Pedestal_foot_'+side,X,-d*.45,0,53,53,10,'support');
        beam('Table_pedestal_'+side,[X,-d*.45,10],[X,-d*.45,h*.57],15);
      }return;
    }
    if(id==='u-shape-workshop-table'){
      block('Rear_counter',0,d*.34,h-t,w,d*.30,t);
      for(const side of [-1,1]){
        block('Return_'+side,side*w*.38,-d*.15,h-t,w*.24,d*.68,t);
        block('End_panel_'+side,side*w*.38,-d*.46,0,w*.24,t,h-t,'support');
      }
      for(let i=0;i<=n;i++)block('Shelf_divider_'+i,(i/n-.5)*w*.92,d*.34,0,t,d*.28,h-t,'accent');
      for(let i=0;i<n;i++)block(i?'Rear_shelf_'+i:'Rear_shelf',((i+.5)/n-.5)*w*.92,d*.34,h*.45,w*.92/n-t,d*.28,t);return;
    }
    const split=id==='split-team-table', review=id==='project-review-table';
    for(let i=0;i<(split?2:1);i++){
      const W=split?w*.495:w,x=split?(i-.5)*w*.5:0;
      pad('Worktop_'+i,x,0,h-t,W,d,t,id==='brainstorm-table-with-writable-top'?'accent':'main');
    }
    const legCount=split?3:2;
    for(let i=0;i<legCount;i++)block('Panel_leg_'+i,(i/(legCount-1)-.5)*w*.87,0,0,t*1.35,d*.80,h-t,'support');
    const span=w*.87/(legCount-1);
    for(let i=0;i<legCount-1;i++)block(i?'Stretcher_'+i:'Stretcher',-w*.435+(i+.5)*span,0,h*.39,span-t*1.35,t,h*.61-t);
    if(review){
      // Dedicated presentation screen, rear risers and drawing review ledge.
      const screenW=w*.64, screenH=Math.min(520,screenW*.56), Y=d*.39, base=h+Math.min(170,h*.20);
      for(const side of [-1,1])block('Review_screen_riser_'+side,side*screenW*.32,Y,h,35,45,base-h,'support');
      block('Review_display_frame',0,Y,base,screenW,38,screenH,'support');
      block('Review_display_glass',0,Y-22,base+12,screenW-24,6,screenH-24,'display');
      block('Drawing_ledge',0,-d*.40,h,w*.52,Math.min(110,d*.14),12,'accent');
    }
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*w*.92;
      if(split||id==='standing-huddle-table')pad('Desk_screen_'+i,x,d*.30,h,w*.91/n,t,h*.29,'accent');
      block('Power_inlet_'+i,x,-d*.06,h,w*.05,40,4,'support');
    }
  }
  function waveBench(){
    const modules=p.count, sculpted=id==='sculptural-landmark-bench';
    const first=g.out.length;
    const ribCount=Math.max(5,Math.round(w/modules/29)), moduleWidth=w/modules;
    function elevation(u,v){
      const crest=sculpted?.18+.58*Math.exp(-((u-.55)**2)/.014)+.23*Math.exp(-((u-.21)**2)/.005)+.18*Math.exp(-((u-.92)**2)/.004):
        .12+.88*(.5+.5*Math.sin(u*2*pi*(modules*.52)-.8))**1.5*(.40+.60*u);
      const rise=Math.max(0,(v-.18)/.82);
      return s+(h-s)*crest*(sculpted?rise*rise*(3-2*rise):.81+.19*v);
    }
    for(let m=0;m<modules;m++){
      const left=-w/2+m*moduleWidth;
      block('Recessed_plinth_'+m,left+moduleWidth/2,0,0,moduleWidth*.93,d*.76,sculpted?s*.54-25:45,'support');
      if(sculpted){
        block('Underside_light_'+m,left+moduleWidth/2,-d*.38-4.5,s*.54-41,moduleWidth*.89,9,16,'diffuser');
        for(const side of [-1,1])block('Subframe_rail_'+m+'_'+side,left+moduleWidth/2,side*d*.33,s*.54-25,moduleWidth*.97,32,25,'support');
      }else{
        for(const side of [-1,1]){
          const y=side*d*.36,v=.5+y/(d*.96);
          const rail=Array.from({length:19},(_,i)=>{
            const x=left+i*moduleWidth/18,z=elevation((x+w/2)/w,v)-s*.28;
            return [[x,y-12,z-18],[x,y+12,z-18],[x,y+12,z+8],[x,y-12,z+8]];
          });
          sweep('Curved_bearer_'+m+'_'+side,rail,'support');
          const [X,Y,Z]=rail[9][0];
          beam('Frame_post_'+m+'_'+side,[X,Y,44],[X,Y,Z],12,'support');
        }
        const path=Array.from({length:31},(_,i)=>{
          const x=left+moduleWidth*i/30;
          return [x,-d*.46,elevation((x+w/2)/w,.02)-s*.28+7];
        });
        g.path('Wave_diffuser_'+m,path,6,'diffuser');
      }
      for(let i=0;i<ribCount;i++){
        const x=left+(i+.5)*moduleWidth/ribCount,breadth=moduleWidth/ribCount*.84;
        const sections=[];
        for(let j=0;j<=12;j++){
          const v=j/12,y=(v-.5)*d*.96,top=elevation((x+w/2)/w,v);
          const L=x-breadth/2,R=x+breadth/2,r=Math.min(3,breadth*.12);
          const low=sculpted?s*.54:top-s*.28;
          sections.push([[L,y,low],[R,y,low],[R,y,top-r],[R-r,y,top],[L+r,y,top],[L,y,top-r]]);
        }
        sweep('Timber_rib_'+m+'_'+i,sections,'main');
      }
    }
    // For the sculptural bench only, make the actual finished envelope equal
    // the advertised overall dimensions while preserving seat datum and shape.
    if(sculpted){
      const parts=g.out.slice(first),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
      for(const o of parts)for(const v of o.v)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}
      const sx=w/(hi[0]-lo[0]),sy=d/(hi[1]-lo[1]),sz=(h-s)/(hi[2]-s);
      for(const o of parts)for(const v of o.v){v[0]=(v[0]-(hi[0]+lo[0])/2)*sx;v[1]=(v[1]-(hi[1]+lo[1])/2)*sy;if(v[2]>s)v[2]=s+(v[2]-s)*sz;}
    }
  }
  function media(){
    const podcast=id==='podcast-interview-furniture-set',gaming=id==='gaming-lounge-station',rotating=id==='rotating-display-seat';
    function loungeChair(prefix,x,y,W,D,turn){
      const first=g.out.length;
      pad(prefix+'_cushion',0,0,s*.62,W,D,s*.38);
      const stations=Array.from({length:27},(_,i)=>{
        const a=-.3+(pi+.6)*i/26,c=Math.cos(a),b=Math.sin(a),top=s+(h-s)*(.13+.25*Math.max(0,b));
        return [[W*.51*c,D*.53*b,s*.62],[W*.42*c,D*.43*b,s*.62],[W*.42*c,D*.43*b,top-15],[W*.51*c,D*.53*b,top]];
      });sweep(prefix+'_upholstered_shell',stations);
      pad(prefix+'_back',0,D*.25,s,W*.72,D*.22,(h-s)*(gaming?.51:.31));
      if(gaming){
        pad(prefix+'_headrest',0,D*.27,s+(h-s)*.43,W*.49,D*.22,(h-s)*.15);
        for(const side of [-1,1]){
          beam(prefix+'_arm_post_'+side,[side*W*.44,0,s*.68],[side*W*.44,0,s*1.18],10);
          pad(prefix+'_arm_pad_'+side,side*W*.44,-D*.06,s*1.18,W*.10,D*.43,15,'support');
        }
      }
      const floor=rotating?s*.17:0;
      beam(prefix+'_pivot',[0,0,floor+40],[0,0,s*.62],24);
      const feet=gaming?5:4;
      for(let i=0;i<feet;i++){
        const a=pi*2*i/feet+pi/4,X=W*.46*Math.cos(a),Y=D*.45*Math.sin(a);
        beam(prefix+'_foot_'+i,[0,0,floor+65],[X,Y,floor+(gaming?36:14)],14);
        if(gaming)caster(prefix+'_caster_'+i,X,Y,18);
      }
      for(const o of g.out.slice(first))o.v=o.v.map(([X,Y,Z])=>[x+X*Math.cos(turn)-Y*Math.sin(turn),y+X*Math.sin(turn)+Y*Math.cos(turn),Z]);
    }
    if(rotating){
      const R=Math.min(w*.49,d*.48);
      ellipse('Rotating_dais',0,0,0,R,R,s*.17,'support');
      g.ring('Dais_diffuser',0,0,12,R-4,5,'diffuser');
      const stations=Array.from({length:49},(_,i)=>{
        const a=pi*i/48,x=-R*.88*Math.cos(a),y=R*(.22+.61*Math.sin(a));
        const u=(1-Math.cos(a))/2,Z=s*.24+(h-s*.24)*Math.sqrt(1-(1-u)**3);
        return [[x,y+20,s*.17],[x,y-20,s*.17],[x,y-20,Z],[x,y+20,Z]];
      });
      sweep('Curved_display_surround',stations,'accent');
      g.path('Surround_diffuser',stations.map(section=>{const [X,Y,Z]=section[2];return [X*.992,Y*.992,Z-13]}),5,'diffuser');
      for(let i=0;i<3;i++){
        const z=s*.48+i*(h-s)*.23;
        block('Display_shelf_'+i,-R*.40,R*.54,z,R*.53,R*.33,22,'accent');
        for(const side of [-1,1]){
          const X=R*(-.40+side*.17),back=R*.78*Math.sqrt(1-(X/(R*.83))**2);
          beam('Shelf_stay_'+i+'_'+side,[X,back,z-25],[X,R*.57,z],7,'support');
        }
      }
      block('Display_screen',R*.26,R*.61,h*.53,R*.69,R*.05,h*.27,'support');
      block('Screen_glass',R*.26,R*.583,h*.53+7,R*.69-14,3,h*.27-14,'display');
      beam('Monitor_bracket',[R*.26,R*.78,h*.66],[R*.26,R*.62,h*.66],10,'support');
      beam('Side_table_post',[R*.73,-R*.22,s*.17],[R*.73,-R*.22,s*1.1],10);
      ellipse('Side_table',R*.73,-R*.22,s*1.1,R*.17,R*.17,14,'accent');
      loungeChair('Swivel_chair',0,-R*.17,R*1.12,R*.85,0);
      const angle=(p.angle-35)*pi/180;
      for(const o of g.out)o.v=o.v.map(([x,y,z])=>[x*w/(2*R),y*d/(2*R),z]);
      for(const o of g.out)o.v=o.v.map(([x,y,z])=>[x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle),z]);
    }else if(podcast){
      const stations=Array.from({length:33},(_,i)=>{
        const u=i/32,x=(u-.5)*w*.9,y=d*(.26+.19*Math.sin(u*pi));
        return [[x,y,0],[x,y+35,0],[x,y+35,h*.82],[x,y,h*.82]];
      });sweep('Acoustic_wall',stations,'accent');
      for(let i=0;i<72;i++){
        const u=i/71,x=(u-.5)*w*.9,y=d*(.26+.19*Math.sin(u*pi));
        beam('Wood_flute_'+i,[x,y-9,0],[x,y-9,h*.82],10,'accent');
      }
      const R=Math.min(w*.33,d*.47);
      g.ring('Overhead_ring',0,0,h-24,R,21,'support');g.ring('Ring_diffuser',0,0,h-38,R,10,'accent');
      for(const side of [-1,1]){
        g.path('Arch_support_'+side,[[side*w*.46,0,0],[side*w*.46,0,h*.85],[side*w*.43,0,h*.94],[side*R,0,h-24]],22,'support');
        loungeChair('Interview_chair_'+(side+1),side*w*.26,-d*.13,w*.24,d*.56,side*-1.0);
      }
      ellipse('Studio_table',0,-d*.21,0,w*.10,d*.22,s*.91,'accent');
      for(let i=0;i<40;i++){
        const a=2*pi*i/40,X=w*.10*Math.cos(a),Y=-d*.21+d*.22*Math.sin(a);
        beam('Table_flute_'+i,[X,Y,7],[X,Y,s*.89],4,'support');
      }
      for(const side of [-1,1]){
        const X=side*w*.43;
        block('Wall_diffuser_'+side,X,d*.263,h*.12,9,9,h*.64,'diffuser');
        const tip=[side*w*.18,-d*.13,s*1.62];
        g.path('Mic_arm_'+side,[[side*w*.05,-d*.21,s*.91],[side*w*.06,-d*.21,s*1.64],[side*w*.13,-d*.15,s*1.85],tip],9,'support');
        g.ball('Microphone_'+side,...tip,24,'support',38);
      }
    }else if(gaming){
      shell('Gaming_canopy',w,d,h,45,'accent');
      for(const side of [-1,1]){
        for(let i=0;i<24;i++){
          const X=side*(w/2+3),Y=d*(-.455+i*.91/23);
          beam('Canopy_flute_'+side+'_'+i,[X,Y,26],[X,Y,h*.77],Math.min(9,d*.010),'accent');
        }
      }
      block('Media_backwall',0,d*.44,0,w*.95,60,h*.91,'support');
      block('Twin_desk',0,d*.14,s*1.39,w*.92,d*.43,45,'accent');
      for(const side of [-1,1]){
        const x=side*w*.23;
        block('Desk_support_'+side,x,d*.24,0,44,d*.24,s*1.39,'support');
        block('Monitor_'+side,x,d*.36,s*1.64,w*.36,30,(h-s)*.48,'support');
        block('Screen_glass_'+side,x,d*.36-19,s*1.64+12,w*.34,6,(h-s)*.44,'display');
        block('Keyboard_'+side,x,d*.06,s*1.39+45,w*.17,d*.08,12,'support');
        pad('Mouse_'+side,x+w*.115,d*.055,s*1.39+45,w*.033,d*.055,16,'support');
        loungeChair('Gaming_chair_'+(side+1),x,-d*.29,w*.19,d*.30,pi);
      }
      block('Canopy_light',0,d*.10,h-53,w*.73,30,8,'main');
    }
  }
  function featureSeat(){
    const kinetic=id==='kinetic-seating-wall',charging=id==='charging-lounge-hub',island=id==='biomorphic-lounge-island',mediaChair=id==='interactive-media-chair';
    if(mediaChair){
      const W=Math.min(w,d*.82);
      shell('Media_hood',W,d*.83,h,Math.min(65,W*.08),'round');
      pad('Seat_base',0,0,0,W*.83,d*.69,s*.76,'accent');
      pad('Padded_seat',0,0,s*.76,W*.84,d*.66,s*.24);
      pad('Chair_back',0,d*.22,s,W*.76,d*.18,(h-s)*.52);
      for(const side of [-1,1])pad('Armrest_'+side,side*W*.39,0,s,W*.13,d*.62,(h-s)*.24,'accent');
      block('Monitor',0,-d*.35,h*.62,W*.63,35,h*.22,'support');
      beam('Display_mount',[0,-d*.35,h-40],[0,-d*.35,h*.84],18);
      return;
    }
    if(island){
      function outline(u){return d*(.16*Math.sin(2*pi*u)-.03);}
      const sections=(D,Z,H)=>Array.from({length:43},(_,i)=>{
        const u=i/42,x=(u-.5)*w,y=outline(u),wide=D*(.82+.18*Math.sin(pi*u));
        return [[x,y-wide,Z],[x,y+wide,Z],[x,y+wide,Z+H],[x,y-wide,Z+H]];
      });
      sweep('Curved_plinth',sections(d*.30,0,s*.76),'accent');
      sweep('Upholstered_seat',sections(d*.34,s*.76,s*.24));
      for(const side of [-1,1]){
        pad('Raised_back_'+side,side*w*.28,d*.12,s,w*.22,d*.25,(h-s)*.23);
        ellipse('Side_table_'+side,side*w*.42,-d*.24,s*1.35,w*.06,d*.12,20,'accent');
        beam('Side_table_leg_'+side,[side*w*.42,-d*.24,0],[side*w*.42,-d*.24,s*1.35],15);
      }
      ellipse('Planter',0,d*.20,s,w*.13,d*.24,s*.34,'accent');
      beam('Tree_trunk',[0,d*.20,s*1.34],[0,d*.20,h*.86],20,'accent');
      for(let i=0;i<22;i++){
        const a=i*2.4,r=w*.12*Math.sqrt((i+.5)/22),X=r*Math.cos(a),Y=d*.20+r*Math.sin(a),Z=h*.86+h*.06*Math.cos(i);
        beam('Tree_branch_'+i,[0,d*.20,h*.73],[X,Y,Z],6,'accent');
        spray('Foliage_'+i,X,Y,Z-h*.03,Math.min(w*.065,d*.15),i);
      }return;
    }
    const modules=p.count||5,cell=w/modules;
    if(kinetic){
      block('Timber_backpanel',0,d*.30,0,w,d*.14,h,'accent');
      block('Steel_subframe',0,d*.08,50,w*.97,d*.20,80,'support');
      block('Front_plinth',0,-d*.04,6,w,d*.04,128,'accent');
      block('Plinth_light',0,-d*.06-4,12,w*.96,8,6,'diffuser');
      block('Header_light',0,d*.205,h-28,w*.97,14,9,'diffuser');
    }
    else block('Bench_plinth',0,0,0,w*.97,d*.74,s*.78,'accent');
    for(let i=0;i<modules;i++){
      const x=-w/2+(i+.5)*cell;
      if(kinetic){
        const angle=p.angle*pi/180,hinge=d*.04,projection=Math.min(d*.64,h-s-16);
        const before=g.out.length;
        pad('Folding_seat_'+i,x,hinge-projection/2,s-65,cell*.88,projection,65);
        g.out[before].v=g.out[before].v.map(([X,Y,Z])=>[X,hinge+(Y-hinge)*Math.cos(angle)+(Z-s)*Math.sin(angle),s-(Y-hinge)*Math.sin(angle)+(Z-s)*Math.cos(angle)]);
        beam('Hinge_'+i,[x-cell*.40,hinge,s],[x+cell*.40,hinge,s],15);
        for(const side of [-1,1]){
          const X=x+side*cell*.28;
          const pivot=[X,hinge,s],base=[X,hinge+18,110];
          beam('Pedestal_'+i+'_'+side,base,pivot,18);
          // The cylinder swivels at the base and its rod follows the seat.
          const v=-projection*.36,q=-52;
          const lug=[X,hinge+v*Math.cos(angle)+q*Math.sin(angle),s-v*Math.sin(angle)+q*Math.cos(angle)];
          const joint=base.map((u,j)=>u+.53*(lug[j]-u));
          beam('Damper_body_'+i+'_'+side,base,joint,13);
          beam('Piston_rod_'+i+'_'+side,joint,lug,7);
          beam('Clevis_pin_'+i+'_'+side,[X-12,lug[1],lug[2]],[X+12,lug[1],lug[2]],9);
        }
      }else pad('Seat_'+i,x,-d*.04,s*.78,cell*.98,d*.75,s*.22,charging?'main':'accent');
      if(kinetic||charging)pad('Back_cushion_'+i,x,d*.19,s,cell*.86,d*.16,(h-s)*.50);
      if(charging && i<modules-1)block('Charging_divider_'+i,x+cell*.49,-d*.0775,s,48,d*.595,75,'accent');
      for(let j=0;j<12;j++){
        const X=x+cell*((j+.5)/12-.5);
        if(kinetic||!charging)beam('Timber_flute_'+i+'_'+j,[X,kinetic?d*.21:-d*.38,0],[X,kinetic?d*.21:-d*.38,kinetic?h:s*.77],Math.min(cell/32,12),'accent');
      }
    }
    if(!kinetic){
      const W=w*.97,R=Math.min(w*.08,h*.17),Y=d*.29;
      const path=[[-W/2,Y,s],[-W/2,Y,h-R]];
      for(let i=1;i<=9;i++){const a=pi-pi*i/18;path.push([-W/2+R+R*Math.cos(a),Y,h-R+R*Math.sin(a)]);}
      for(let i=0;i<=9;i++){const a=pi/2-pi*i/18;path.push([W/2-R+R*Math.cos(a),Y,h-R+R*Math.sin(a)]);}
      path.push([W/2,Y,s]);
      g.path('Canopy_frame',path,32,'accent');g.path('Canopy_diffuser',path.map(([x,y,z])=>[x,y-18,z-12]),12,'main');
      if(!charging)for(let i=1;i<modules;i++){
        const x=(i/modules-.5)*W;
        beam('Suspension_rod_'+i,[x,Y,s],[x,Y,h-12],8,'support');
      }
      if(charging){
        block('Planter_trough',0,d*.32,s*.97,w*.95,d*.20,s*.35+(h-s)*.36,'accent');
        for(let i=0;i<modules*6;i++)spray('Plant_'+i,(i+.5)/(modules*6)*w*.92-w*.46,d*.32,s*1.32+(h-s)*.36-15,Math.min(87,cell*.22),i);
      }
    }
  }
  if(['charging-lounge-hub','biomorphic-lounge-island','interactive-media-chair','kinetic-seating-wall','lighted-feature-bench'].includes(id))featureSeat();
  else if(['sculptural-landmark-bench','parametric-wave-bench'].includes(id))waveBench();
  else if(['podcast-interview-furniture-set','gaming-lounge-station','rotating-display-seat'].includes(id))media();
  else ({chair,lounge,nook,desk,shelving,team})[familyType]();
  for(const part of g.out)if(/(?:_diffuser|Canopy_light|Underside_light)/i.test(part.name))part.mat='diffuser';
}
buildReferenceFurniture.detailColors={leaf:'#4e7041',sage:'#819653',display:'#223747',diffuser:'#ffe5a9'};
// Assembly switches use the existing saved component keys. Individual part
// switches, older JSON settings and exports therefore share one visibility state.
buildReferenceFurniture.assemblyControls=function(id,list,inputs,disabled,render){
  const families={
    'gaming-lounge-station':[
      ['Gaming chairs / كراسي الألعاب',/^Gaming_chair/],
      ['Screens and peripherals / الشاشات والملحقات',/^(Monitor|Screen_glass|Keyboard|Mouse)$/],
      ['Canopy / المظلة',/^(Gaming_canopy|Canopy_)/]],
    'podcast-interview-furniture-set':[
      ['Interview chairs / كراسي المقابلة',/^Interview_chair/],
      ['Microphones and arms / الميكروفونات وحواملها',/^(Mic_arm|Microphone)$/],
      ['Overhead light / الإضاءة العلوية',/^(Arch_support|Overhead_ring|Ring_diffuser)$/],
      ['Table / الطاولة',/^(Studio_table|Table_flute)$/]],
    'rotating-display-seat':[
      ['Swivel chair / الكرسي الدوار',/^Swivel_chair/],
      ['Side table / الطاولة الجانبية',/^Side_table/],
      ['Display shelves / رفوف العرض',/^(Display_shelf|Shelf_stay)$/],
      ['Display screen / شاشة العرض',/^(Display_screen|Screen_glass)$/]],
    'kinetic-seating-wall':[
      ['Fold-up seats and mechanisms / المقاعد وآليات الطي',/^(Folding_seat|Pedestal|Hinge|Damper_body|Piston_rod|Clevis_pin)$/],
      ['Lighting / الإضاءة',/^(Header_light|Plinth_light)$/]],
    'sculptural-landmark-bench':[['Base and light / القاعدة والإضاءة',/^(Recessed_plinth|Subframe_rail|Underside_light)$/]],
    'mobile-flip-top-table':[['Wheels / العجلات',/^Caster_/]],
    'semicircular-team-bench':[
      ['Task chairs / كراسي الدراسة',/^(Task_chair_cushion|Chair_back|Backstay|Chair_column|Chair_spoke|Task_caster)/],
      ['Privacy dividers / فواصل الخصوصية',/^Desk_divider$/]],
    'peer-learning-bench-system':[
      ['Work ledge and pedestals / الطاولة وحواملها',/^(Work_ledge|Pedestal_foot|Table_pedestal)$/],
      ['Planter and foliage / حوض الزرع والنبات',/^(Planter_box|Planting_bed|Foliage)$/]],
    'step-bookshelf-seating':[['Shelf accessories / إكسسوارات الرفوف',/^(Books|Planter|Shelf_foliage)$/]],
    'integrated-shelf-bench':[['Shelf accessories / إكسسوارات الرفوف',/^(Books|Planter|Shelf_foliage)$/]],
    'circular-social-bench':[['Backrest and rails / المسند ودعاماته',/^(Back_slat|Back_rail)$/]],
    's-shape-collaboration-bench':[['Backrest and rails / المسند ودعاماته',/^(Back_slat|Back_rail)$/]],
    'double-sided-waiting-bench':[['Centre backrest / المسند الأوسط',/^(Upright_back|Backstay)$/]],
  };
  const assembly=document.createElement('div'),updates=[];
  for(const [label,pattern] of families[id]||[]){
    const keys=[...inputs.keys()].filter(key=>pattern.test(key));
    if(!keys.length)continue;
    const control=document.createElement('label'),checkbox=document.createElement('input');
    checkbox.type='checkbox';
    const sync=()=>{
      const visible=keys.filter(key=>!disabled.has(key)).length;
      checkbox.checked=visible===keys.length;
      checkbox.indeterminate=visible>0&&visible<keys.length;
    };
    checkbox.onchange=()=>{
      if(!checkbox.checked&&[...inputs.keys()].every(k=>keys.includes(k)||disabled.has(k))){sync();return;}
      for(const key of keys){
        if(checkbox.checked)disabled.delete(key);else disabled.add(key);
        inputs.get(key).checked=checkbox.checked;
      }
      render();
    };
    control.append(checkbox,document.createTextNode(' '+label));assembly.append(control);
    sync();updates.push(sync);
  }
  if(updates.length){list.prepend(assembly);list.onchange=()=>updates.forEach(sync=>sync());}
};
buildReferenceFurniture.detailMTL=()=>Object.entries(buildReferenceFurniture.detailColors).map(([name,hex])=>{
  const rgb=[1,3,5].map(i=>(parseInt(hex.slice(i,i+2),16)/255).toFixed(5)).join(' ');
  return '\nnewmtl '+name+'\nKd '+rgb+(name==='diffuser'?'\nKe '+rgb:'')+'\nNs '+(name==='display'?85:12)+'\nd 1\nillum 2\n';
}).join('');
if(typeof module!=='undefined')module.exports=buildReferenceFurniture;
