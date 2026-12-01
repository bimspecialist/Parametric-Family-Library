const fs=require('node:fs'),path=require('node:path');
let changed=0;
for(const family of fs.readdirSync('families',{withFileTypes:true})){
 if(!family.isDirectory())continue;
 const file=path.join('families',family.name,'index.html');let html=fs.readFileSync(file,'utf8');
 const marker='function render(){mesh=geometry(d.id,p,$("mount").value);';
 if(!html.includes(marker)||html.includes('optionalComponentGroups'))continue;
 const setup=`const disabledComponents=new Set(),optionalComponentGroups=new Map();
const componentPanel=document.createElement("details"),componentList=document.createElement("div");
componentPanel.className="optional-components";componentPanel.innerHTML="<summary>Components / المكونات</summary><small>Untick a group to remove it from the preview and exported geometry. / أزل التحديد لاستبعاد المجموعة من المعاينة والتصدير.</small>";
componentList.style.cssText="max-height:220px;overflow:auto;padding:6px 0";componentPanel.append(componentList);document.querySelector("aside").append(componentPanel);
const componentGroup=name=>String(name).replace(/_(?:-?\\d+(?:\\.\\d+)?)(?:_-?\\d+(?:\\.\\d+)?)*$/," ").trim();
function updateComponentChoices(parts){const groups=[...new Set(parts.map(o=>componentGroup(o.name)))];
 if(groups.join("|")===componentPanel.dataset.groups)return;componentPanel.dataset.groups=groups.join("|");componentList.replaceChildren();optionalComponentGroups.clear();
 for(const group of groups){const label=document.createElement("label"),checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.checked=!disabledComponents.has(group);checkbox.onchange=()=>{if(!checkbox.checked&&groups.every(g=>g===group||disabledComponents.has(g))){checkbox.checked=true;return}checkbox.checked?disabledComponents.delete(group):disabledComponents.add(group);render()};label.style.cssText="display:flex;align-items:center;gap:7px";label.append(checkbox,document.createTextNode(group.replaceAll("_"," ")));componentList.append(label);optionalComponentGroups.set(group,checkbox)}
 componentPanel.hidden=groups.length<2;
}
`;
 html=html.replace(marker,setup+'function render(){const allParts=geometry(d.id,p,$("mount").value);updateComponentChoices(allParts);mesh=allParts.filter(o=>!disabledComponents.has(componentGroup(o.name)));');
 html=html.replace('mount:$("mount").value,colors:', 'mount:$("mount").value,disabledComponents:[...disabledComponents],colors:');
 html=html.replace('if(d.mounts.includes(q.mount))$("mount").value=q.mount;', 'if(d.mounts.includes(q.mount))$("mount").value=q.mount;disabledComponents.clear();for(const group of q.disabledComponents||[])if(typeof group==="string")disabledComponents.add(group);componentPanel.dataset.groups="";');
 fs.writeFileSync(file,html);changed++;
}
console.log('Optional component groups added to '+changed+' generators');
