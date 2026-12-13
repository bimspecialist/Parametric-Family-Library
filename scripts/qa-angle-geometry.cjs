const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const buildReferenceFurniture = require('../assets/reference-furniture.js');

function near(actual, expected) {
  assert(Math.abs(actual - expected) < 1e-6, `expected ${expected}, measured ${actual}`);
}
function centre(vertices) {
  return [0, 1, 2].map(k => vertices.reduce((sum, v) => sum + v[k], 0) / vertices.length);
}
function ends(part) {
  return [centre(part.v.slice(0, part.v.length / 2)), centre(part.v.slice(part.v.length / 2))];
}
function distance(a, b) {
  return Math.hypot(...a.map((v, k) => v - b[k]));
}
function limits(vertices, axis) {
  const values = vertices.map(v => v[axis]);
  return [Math.min(...values), Math.max(...values)];
}
function tray(get, p) {
  const [a,b] = get('Display_tray_0').v;
  near(Math.atan2(b[2]-a[2],b[1]-a[1])*180/Math.PI, p.angle);
  get('Retaining_lip_0');
}
function chair(get, p) {
  const shell = get('Back_cushion');
  const bottom = shell.v.slice(0,48);
  const front = bottom[36], rear = bottom[12];
  near(Math.atan2(rear[1]-front[1],rear[2]-front[2])*180/Math.PI,p.angle);
}
const checks = {
  'circular-social-bench'(get,p) {
    const first = get('Recessed_plinth_0').v[0];
    const last = get('Recessed_plinth_' + (p.count - 1)).v.at(-4);
    const bearing = point => Math.atan2(point[0], point[1]) * 180 / Math.PI;
    // The end joint is inset by 0.3 percent of a module at each end.
    near(bearing(last) - bearing(first), (360 - p.angle) * (1 - 0.006 / p.count));
  },
  'angled-feature-bookcase'(get,p) {
    const [a,b,c,d] = get('Tapered_end_1').v;
    near(c[1],b[1]);
    near(Math.atan2(d[1]-a[1],d[2]-a[2])*180/Math.PI,p.angle);
    near(limits(get('Book_shelf_1').v,2)[1]-limits(get('Book_shelf_1').v,2)[0],p.thick);
  },
  'magazine-display-rack': tray,
  'freestanding-book-display-shelf': tray,
  'reading-lounge-chair': chair,
  'perching-lean-stool': chair,
  'mobile-flip-top-table'(get,p) {
    const v = get('Worktop').v;
    near(Math.atan2(v[3][2]-v[2][2],v[3][1]-v[2][1])*180/Math.PI,p.angle);
    assert(limits(v,2)[0]>0);
    const [axle] = ends(get('Pivot_axle_1')), [boss] = ends(get('Hinge_boss_1_22'));
    near(axle[1],boss[1]); near(axle[2],boss[2]);
  },
  'kinetic-seating-wall'(get,p) {
    const seat = get('Folding_seat_0').v;
    near(Math.atan2(seat[36][2]-seat[12][2],seat[12][1]-seat[36][1])*180/Math.PI,p.angle);
    near(distance(ends(get('Damper_body_0_1'))[1],ends(get('Piston_rod_0_1'))[0]),0);
  },
  'giant-pendulum'(get,p) {
    const [a,b] = ends(get('Pendulum'));
    near(distance(a,b),p.depth);
    near(Math.atan2(b[1]-a[1],a[2]-b[2])*180/Math.PI,p.angle);
    assert(limits(get('Bob').v,2)[0]>=0);
  },
  'kinetic-rings'(get,p) {
    const outer=get('Ring_0'),inner=get('Ring_1');
    const axis=centre(inner.v.slice(0,12)),top=centre(inner.v.slice(240,252));
    near(Math.atan2(top[1]-axis[1],top[2]-axis[2])*180/Math.PI,p.angle);
    const ys=limits(outer.v,1);near(ys[1]-ys[0],p.thick/2);
  },
  'foldable-study-station'(get,p) {
    const [a,b] = get('Desk').v;
    near(distance(a,b),p.depth);
    near(Math.atan2(a[1]-b[1],b[2]-a[2])*180/Math.PI,p.angle);
    const left=ends(get('Wall_stay_1')), right=ends(get('Desk_stay_1'));
    near(distance(...left),distance(...right)); near(distance(left[1],right[0]),0);
  },
  'gravity-illusion'(get,p) {
    let previous=50;
    for(let i=0;i<p.count;i++){
      const v=get('Block_'+i).v, [low,high]=limits(v,2);
      near(low,previous); previous=high;
      if(i && p.angle>0){
        const before=get('Block_'+(i-1)).v;
        near(v.find(q=>Math.abs(q[2]-low)<1e-6)[0],before.find(q=>Math.abs(q[2]-low)<1e-6)[0]);
      }
    }
    near(previous,p.height);
  },
  'robotic-drawing-station'(get,p) {
    const [a,b]=ends(get('Upper_arm')), [c,d]=ends(get('Forearm'));
    near(distance(a,b),p.depth); near(distance(c,d),p.depth); near(distance(b,c),0);
    near(2*Math.asin(distance(a,d)/(2*p.depth))*180/Math.PI,p.angle);
    near(limits(get('Paper').v,2)[1],ends(get('Nib'))[1][2]);
  },
  'solar-learning-station'(get,p) {
    const [a,,c]=get('Panel_backsheet').v;
    near(Math.atan2(c[2]-a[2],c[1]-a[1])*180/Math.PI,p.angle);
    get('Trunnion_1');get('Cell_5_'+(p.count-1));
  },
  'transforming-bench'(get,p) {
    const [a,b]=get('Backrest').v;
    near(Math.atan2(b[2]-a[2],b[1]-a[1])*180/Math.PI,p.angle);
    near(distance(a,b),p.width);get('Pivot_pin_3');
    const seatRear=Math.max(...get('Seat').v.map(v=>v[1]));
    const backFront=Math.min(...get('Backrest').v.map(v=>v[1]));
    assert(backFront-seatRear>=2-1e-6,'Backrest cuts into the seat');
  },
  'accordion-wall'(get,p) {
    const [a,,,b]=get('Leaf_0').v;
    near(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,p.angle);
    const [left,right]=limits(get('Head_track').v,0);
    near(right-left,p.width+48);
  }
};
let cases=0;
for(const [id,check] of Object.entries(checks)){
  const html=fs.readFileSync('families/'+id+'/index.html','utf8');
  const inline=html.split('<script>')[1].split('</script>')[0];
  const {d,g}=vm.runInNewContext('((d,g)=>({d,g}))'+inline.slice(inline.indexOf('})({')+2),{buildReferenceFurniture});
  const angles=d.controls.find(c=>c[0]==='angle');
  for(const size of [2,4,3])for(const angle of [angles[2],angles[4],angles[3]]){
    const p=Object.fromEntries(d.controls.map(c=>[c[0],c[size]]));
    p.angle=angle;
    const parts=g(id,p,d.mounts[0]);
    try{
      const byName=new Map(parts.map(o=>[o.name,o]));
      assert.equal(byName.size,parts.length,'duplicate part name');
      for(const o of parts)assert(o.v.every(q=>q.every(Number.isFinite)),o.name);
      check(name=>{assert(byName.has(name),name);return byName.get(name)},p);
    }catch(e){throw new Error(id+' '+JSON.stringify(p)+': '+e.message);}
    cases++;
  }
}
console.log('PASS '+cases+' dimensional and joint checks across '+Object.keys(checks).length+' families');
