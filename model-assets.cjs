const fs=require('node:fs')
module.exports=JSON.stringify(['Warga-A','Warga-A-Hijab','Starter'].map(n=>fs.readFileSync(__dirname+'/Avatar-Lab/models/'+n+'.glb').toString('base64')))
