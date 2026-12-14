function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};}
export function patternCanvas(pattern,normal=false,size=128){const n=size,c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d'),im=ctx.createImageData(n,n),rnd=random(8731),height=new Float32Array(n*n);const clamp=x=>Math.max(0,Math.min(1,x));for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,noise=rnd()-.5;let h=.83;switch(pattern){case'wood':{
 const a=2*Math.PI,drift=.009*Math.sin(a*v)+.004*Math.sin(a*(3*v+2*u))+.0015*Math.sin(a*(9*v+u));
 const grain=a*(u+drift);
 const rings=.5+.5*Math.sin(19*grain+2*Math.sin(4*grain)+.6*Math.sin(7*grain));
 h=.84-.16*rings**6+.045*Math.sin(5*grain)+.025*Math.sin(83*grain)+noise*.1;
 break;}case'stone':h=.87-.38*Math.pow(Math.max(0,Math.sin(14*(u+v)+2*Math.sin(12*v)+1.4*Math.sin(9*u))),17)+noise*.06;break;case'concrete':h=.82+noise*.23+.04*Math.sin(u*35)*Math.cos(v*47);break;case'fabric':h=.79+.09*Math.cos(u*256*Math.PI)*Math.cos(v*256*Math.PI)+noise*.08;break;case'metal':h=.85+.09*Math.sin(v*768*Math.PI)+noise*.055;break;case'tiles':h=(u*4%1<.025||v*4%1<.025)?.46:.94+noise*.025;break;}height[y*n+x]=clamp(h);}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,p=i*4;if(normal){const h=(a,b)=>height[((b+n)%n)*n+(a+n)%n],dx=(h(x+1,y)-h(x-1,y))*.8*n/512,dy=(h(x,y+1)-h(x,y-1))*.8*n/512,len=Math.hypot(dx,dy,1);im.data[p]=Math.round((-.5*dx/len+.5)*255);im.data[p+1]=Math.round((-.5*dy/len+.5)*255);im.data[p+2]=Math.round((.5/len+.5)*255);}else im.data[p]=im.data[p+1]=im.data[p+2]=Math.round(height[i]*255);im.data[p+3]=255;}
 ctx.putImageData(im,0,0);return c;}
