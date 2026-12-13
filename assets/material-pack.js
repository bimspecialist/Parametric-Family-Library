/* Local multi-map imports. Source references are links, not bundled image assets. */
export const materialSources=[
 ...[['Wood001','Light wood 001','Wood'],['Fabric001','Woven fabric 001','Fabric'],['Concrete040','Concrete 040','Concrete'],['Metal010','Brushed steel 010','Metal']].map(([id,name,category])=>({id,name,category,provider:'ambientCG',license:'CC0-1.0',url:'https://ambientcg.com/view?id='+id})),
 {id:'WoodFloor001',name:'Wood Floor 001',category:'Wood',provider:'ambientCG',license:'CC0-1.0',url:'https://ambientcg.com/view?id=WoodFloor001'},
 {id:'Concrete034',name:'Concrete 034',category:'Concrete',provider:'ambientCG',license:'CC0-1.0',url:'https://ambientcg.com/view?id=Concrete034'},
 {id:'Marble006',name:'Marble 006',category:'Stone',provider:'ambientCG',license:'CC0-1.0',url:'https://ambientcg.com/view?id=Marble006'},
 {id:'Fabric030',name:'Fabric 030',category:'Fabric',provider:'ambientCG',license:'CC0-1.0',url:'https://ambientcg.com/view?id=Fabric030'}
];
export function classifyMap(name){const stem=String(name).split(/[\\/]/).at(-1).replace(/\.(png|jpe?g|webp)$/i,'');if(!/\.(png|jpe?g|webp)$/i.test(name))return null;
 const n=stem.toLowerCase();if(/(?:^|[_ .-])(?:normaldx|normal_dx|nor_dx|normal_directx)(?:$|[_ .-])/.test(n))return {key:'normal',flipY:true,rank:1};
 if(/(?:^|[_ .-])(?:normalgl|normal_gl|nor_gl|normal_opengl)(?:$|[_ .-])/.test(n))return {key:'normal',flipY:false,rank:3};
 const rules=[['base',/(?:^|[_ .-])(?:basecolor|base_color|albedo|color|colour|diffuse|diff)(?:$|[_ .-])/],['normal',/(?:^|[_ .-])(?:normal|nor)(?:$|[_ .-])/],['roughness',/(?:^|[_ .-])(?:roughness|rough)(?:$|[_ .-])/],['metalness',/(?:^|[_ .-])(?:metalness|metallic|metal)(?:$|[_ .-])/],['ao',/(?:^|[_ .-])(?:ambientocclusion|ambient_occlusion|ao)(?:$|[_ .-])/],['bump',/(?:^|[_ .-])(?:height|displacement|disp|bump)(?:$|[_ .-])/],['emissive',/(?:^|[_ .-])(?:emissive|emission|emit)(?:$|[_ .-])/]];
 for(const [key,re] of rules)if(re.test(n))return {key,flipY:false,rank:2};return null;
}
export function planMapImport(files){if(files.length>24)throw Error('Select up to 24 images from one material.');const maps={},ignored=[],duplicates=[];let total=0;for(const file of files){total+=file.size||0;const m=classifyMap(file.name);if(!m){ignored.push(file.name);continue}if(maps[m.key]){const old=maps[m.key];if(m.rank>old.rank){duplicates.push(old.file.name);maps[m.key]={...m,file};}else duplicates.push(file.name);}else maps[m.key]={...m,file};}if(total>160000000)throw Error('Selected files exceed 160 MB.');if(!maps.base)throw Error('Include a base color / albedo map.');return {maps,ignored,duplicates};}
export function sourceMetadata(value){if(!value||typeof value!=='object')return null;const known=materialSources.find(s=>s.id===value.id&&s.url===value.url);if(known)return {...known};return {provider:String(value.provider||'User supplied').slice(0,100),license:String(value.license||'Not verified').slice(0,100),url:/^https?:\/\//i.test(value.url||'')?String(value.url).slice(0,500):'',id:String(value.id||'').slice(0,100)};}
