// Run against the completed staging tree, including generated variant pages.
const {spawnSync}=require('node:child_process')
const path=require('node:path')
const stage=path.resolve(process.argv[2]||'_site')
for(const test of ['visual-qa.cjs','space-qa.cjs']){
 const run=spawnSync(process.execPath,[path.join(__dirname,test),stage],{stdio:'inherit',timeout:360000})
 if(run.error)throw run.error
 if(run.status!==0)throw Error(test+' blocked packaging: '+(run.signal||run.status))
}
