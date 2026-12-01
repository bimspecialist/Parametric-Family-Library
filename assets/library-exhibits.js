/* Local coordinates use millimetres. Ceiling families have positive local Z down. */
function buildLibraryExhibit(id,p,g){
  const {width:w,length:l,height:h,depth:d,radius:r,count:n,thick:t}=p;
  function books(name,x,y,z,span,depth,clearance,turn=0,up=1){
    const count=Math.min(17,Math.max(2,Math.floor(span/33))),pitch=span/count;
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*pitch,half=pitch*(.34+.08*Math.sin(i*2.3));
      const D=Math.min(depth,clearance*.69)*(1-.12*(i%3)),H=Math.min(clearance*.9,D*(1.25+.18*Math.cos(i*2.4)));
      const corners=[[u-half,-D/2],[u+half,-D/2],[u+half,D/2],[u-half,D/2]];
      g.sweep('Books_'+name+'_'+i,[0,H].map(level=>corners.map(([a,b])=>[x+a*Math.cos(turn)-b*Math.sin(turn),y+a*Math.sin(turn)+b*Math.cos(turn),z+up*level])),['accent','main','support','main'][i%4]);
    }
  }
  // Each folded leaf has a continuous midrib and two skins. Combine leaves per plant for selection/export.
  function plant(name,x,y,z,size,seed,up=1){
    const v=[],f=[];
    for(let i=0;i<22;i++){
      const a=i*2.39996+seed,reach=size*(.25+.62*(i%7)/6),tip=size*(.25+((i*5)%9)/9);
      const start=v.length,side=size*(.10+.045*(i%3));
      for(const [along,across,level] of [[0,0,0],[.39,side*.82,tip*.83],[.73,side,tip],[1,0,tip*.81],[.73,-side,tip],[.39,-side*.82,tip*.83],[.55,0,tip*1.11],[.55,0,tip*.95]]){
        v.push([x+reach*along*Math.cos(a)-across*Math.sin(a),y+reach*along*Math.sin(a)+across*Math.cos(a),z+up*level]);
      }
      for(let j=0;j<6;j++)f.push([start+j,start+(j+1)%6,start+6],[start+(j+1)%6,start+j,start+7]);
    }
    g.add('Foliage_'+name,v,f,'accent');
  }
  if(id==='floating-garden'){
    for(let i=0;i<n;i++){
      const a=i*2.39996,R=Math.sqrt((i+.5)/n),x=l*.42*R*Math.cos(a),y=w*.42*R*Math.sin(a),z=p.drop+120*(i%3);
      const size=Math.min(r,Math.min(w,l)/Math.sqrt(n)*.23);
      const profile=[[0,.95],[.06,1],[.15,.99],[.49,.86],[.77,.5],[.85,.24]];
      g.sweep('Bowl_'+i,profile.map(([v,q])=>Array.from({length:36},(_,k)=>[x+size*q*Math.cos(k*g.ta/36),y+size*q*Math.sin(k*g.ta/36),z+size*v])),'main');
      const eye=[x,y,z-size*1.6];
      g.beam('Drop_cable_'+i,[x,y,0],eye,4,'support');
      g.ellipse('Ceiling_rose_'+i,x,y,0,24,24,9,'support');
      for(let j=0;j<3;j++){
        const b=g.ta*j/3;
        g.beam('Sling_'+i+'_'+j,eye,[x+size*.96*Math.cos(b),y+size*.96*Math.sin(b),z+size*.05],3,'support');
      }
      plant(i,x,y,z,size*1.14,i,-1);
      for(let j=0;j<6;j++){
        const b=j*g.ta/6+i,X=x+size*.84*Math.cos(b),Y=y+size*.84*Math.sin(b);
        const end=[X+size*.23*Math.cos(b),Y+size*.23*Math.sin(b),z+size*(.7+.16*(j%3))];
        g.beam('Trailing_stem_'+i+'_'+j,[X,Y,z],end,3,'accent');
        plant(i+'_'+j,...end,size*.42,j,1);
      }
    }
  }else if(id==='aquaponic-tower'){
    const tank=r*1.24;
    g.ellipse('Reservoir_base',0,0,0,tank,tank,72,'main');
    g.sweep('Tank_glazing',Array.from({length:48},(_,i)=>{
      const a=g.ta*i/48;return [[tank,72],[tank-4,72],[tank-4,300],[tank,300]].map(([R,Z])=>[R*Math.cos(a),R*Math.sin(a),Z]);
    }),'glass',true);
    g.ring('Tank_rim',0,0,296,tank,9,'support');
    for(let i=0;i<5;i++)plant('tank_'+i,r*.64*Math.cos(i*2.4),r*.64*Math.sin(i*2.4),72,r*.4,i);
    g.ellipse('Column',0,0,72,r*.35,r*.35,h-72,'main');
    for(let j=0;j<n;j++)for(let i=0;i<p.rows;i++){
      const a=g.ta*i/p.rows+j*.35,x=r*.72*Math.cos(a),y=r*.72*Math.sin(a),z=350+(h-500)*j/(n-1),size=Math.min(r*.24,r/p.rows*1.7);
      g.beam('Feed_'+j+'_'+i,[x*.4,y*.4,z],[x,y,z],size*.30,'support');
      g.ellipse('Cup_'+j+'_'+i,x,y,z,size,size,76,'main');
      g.ring('Cup_rim_'+j+'_'+i,x,y,z+74,size,4,'main');
      plant(j+'_'+i,x,y,z+76,size*1.54,i+j);
    }
  }else if(id==='indoor-terrarium-pods'){
    const step=l/n,R=Math.min(r,step*.38);
    for(let i=0;i<n;i++){
      const x=-l/2+(i+.5)*step,z=h+45;
      g.ellipse('Foot_'+i,x,0,0,R*.58,R*.58,24,'support');g.ellipse('Pedestal_'+i,x,0,24,R*.14,R*.14,h-24,'support');
      g.ellipse('Growing_bed_'+i,x,0,h,R,R,45,'main');
      g.ring('Glazing_channel_'+i,x,0,z,R,8,'support');
      const profile=[];
      for(const inset of [0,3]){
        const meridian=Array.from({length:16},(_,j)=>{const a=j*Math.PI/31;return [(R-inset)*Math.cos(a),(R-inset)*Math.sin(a)];});
        profile.push(...(inset?meridian.reverse():meridian));
      }
      g.sweep('Glass_dome_'+i,Array.from({length:36},(_,k)=>profile.map(([q,Z])=>[x+q*Math.cos(k*g.ta/36),q*Math.sin(k*g.ta/36),z+Z])),'glass',true);
      g.ellipse('Crown_cap_'+i,x,0,z+R*.994,R*.075,R*.075,4,'support');
      for(let k=0;k<6;k++){
        const a=g.ta*k/6;
        const points=Array.from({length:19},(_,j)=>{const b=Math.PI*j/36;return [x+R*Math.cos(a)*Math.cos(b),R*Math.sin(a)*Math.cos(b),z+R*Math.sin(b)];});
        g.path('Dome_rib_'+i+'_'+k,points,3,'support');
      }
      for(let k=0;k<5;k++)plant(i+'_'+k,x+R*.43*Math.cos(k*2.4),R*.43*Math.sin(k*2.4),z,R*.48,i+k);
    }
  }else if(id==='spiral-bookshelf'||id==='book-tower'){
    const spiral=id==='spiral-bookshelf',base=70,step=(h-base-t)/(n-1),core=Math.min(r*.18,100);
    g.ellipse('Base',0,0,0,r*.81,r*.81,base,'support');
    g.ellipse('Spine',0,0,base,core,core,h-base,'support');
    for(let i=0;i<n;i++){
      const z=base+i*step,a=g.ta*i/n,inner=spiral?Math.max(core,r-d):core;
      if(spiral){
        const sector=Math.PI*1.13;
        const sections=Array.from({length:37},(_,k)=>{
          const b=a+k/36*sector;return [[inner,z],[r,z],[r,z+t],[inner,z+t]].map(([q,Z])=>[q*Math.cos(b),q*Math.sin(b),Z]);
        });g.sweep('Spiral_shelf_'+i,sections,'main');
        for(const b of [a+.22,a+sector-.22])g.beam('Cantilever_'+i+'_'+Math.round(b*100),[0,0,z-12],[r*.86*Math.cos(b),r*.86*Math.sin(b),z],11,'support');
      }else g.ellipse('Shelf_'+i,0,0,z,r,r,t,'main',48);
      if(i===n-1)continue;
      for(let j=0;j<(spiral?2:4);j++){
        const b=a+j*(spiral?1.45:Math.PI/2)+.55,R=(r+inner)/2,span=Math.min((r-inner)*1.05,r*.55);
        books(i+'_'+j,R*Math.cos(b),R*Math.sin(b),z+t,span,(r-inner)*.71,step-t,b+Math.PI/2);
        if(!spiral){
          const xy=[[core,-t*.35],[r*.93,-t*.35],[r*.93,t*.35],[core,t*.35]].map(([u,v])=>[u*Math.cos(b+.5)-v*Math.sin(b+.5),u*Math.sin(b+.5)+v*Math.cos(b+.5)]);
          g.poly('Partition_'+i+'_'+j,xy,z+t,step-t,'main');
        }
      }
      if(i%3===1){
        const b=a+.1,R=(r+inner)/2,X=R*Math.cos(b),Y=R*Math.sin(b),size=Math.min(step*.23,(r-inner)*.23);
        g.ellipse('Planter_'+i,X,Y,z+t,size,size,size,'main');plant('shelf_'+i,X,Y,z+t+size,size*1.6,i);
      }
    }
  }else if(id==='suspended-bookshelf'){
    for(let i=0;i<n;i++){
      const z=p.drop+i*400;
      g.box('Shelf_'+i,-l/2,-d/2,z,l,d,t,'main');
      for(const side of [-1,1])books(i+'_'+side,side*l*.23,0,z,l*.27,d*.65,Math.min(z-10,335),side*.04,-1);
    }
    for(const side of [-1,1])for(const end of [-1,1]){
      const x=side*l*.43,y=end*d*.39,low=p.drop+(n-1)*400+t;
      g.hang('Suspension_'+side+'_'+end,x,y,low);
      g.ellipse('Ceiling_plate_'+side+'_'+end,x,y,0,25,25,6,'support');
      for(let i=0;i<n;i++)g.ellipse('Retainer_'+side+'_'+end+'_'+i,x,y,p.drop+i*400+t,9,9,6,'support');
    }
  }else if(id==='book-tunnel'){
    const bay=l/n,interval=(h-100)/5,timber=24;
    for(const side of [-1,1]){
      const Y=side===1?w/2:-w/2-d;
      for(let j=0;j<=n;j++)g.box('Upright_'+side+'_'+j,-l/2+j*bay-(j===n?timber:0),Y,0,timber,d,h,'main');
      for(let i=0;i<n;i++)for(let k=0;k<5;k++){
        const x=-l/2+i*bay,z=60+k*interval;
        g.box('Shelf_'+side+'_'+i+'_'+k,x+timber,Y,z,bay-2*timber,d,24,'main');
        if((i+k)%3!==0)books(side+'_'+i+'_'+k,x+bay*.48,Y+d*.51,z+24,bay*.52,d*.72,interval-28);
      }
    }
    // Open passage below an overhead book bridge at each end.
    for(const side of [-1,1]){
      const x=side*(l/2-d/2),z=h-Math.min(310,h*.13);
      g.box('Bridge_shelf_'+side,x-d/2,-w/2,z,d,w,24,'main');
      g.box('Bridge_cap_'+side,x-d/2,-w/2-d,h,d,w+2*d,32,'main');
      for(let j=0;j<4;j++)books('bridge_'+side+'_'+j,x,(j/4-.375)*w,z+24,w*.18,d*.65,h-z-26,Math.PI/2);
    }
  }
}
if(typeof module!=='undefined')module.exports=buildLibraryExhibit;
