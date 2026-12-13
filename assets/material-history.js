/* Material-only undo/redo. Assignment objects are immutable. */
export function createMaterialHistory(limit=30){
 const undo=[],redo=[];let last=null;
 const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
 return {
  record(before,after,group='',now=0){
   const ids=Object.keys(after).filter(id=>Object.hasOwn(before,id)&&!same(before[id],after[id]));
   if(!ids.length)return false;
   const key=group?group+'|'+ids.slice().sort().join(','):'';
   const entry={before:Object.fromEntries(ids.map(id=>[id,before[id]])),after:Object.fromEntries(ids.map(id=>[id,after[id]]))};
   if(key&&last?.key===key&&now>=last.time&&now-last.time<450&&undo.length&&redo.length===0){undo.at(-1).after=entry.after;}
   else{undo.push(entry);if(undo.length>limit)undo.shift();}
   redo.length=0;last=key?{key,time:now}:null;return true;
  },
  undo(){last=null;const item=undo.pop();if(!item)return null;redo.push(item);return item.before;},
  redo(){last=null;const item=redo.pop();if(!item)return null;undo.push(item);return item.after;},
  clear(){undo.length=redo.length=0;last=null;},
  endGroup(){last=null;},
  get canUndo(){return undo.length>0;},get canRedo(){return redo.length>0;}
 };
}
