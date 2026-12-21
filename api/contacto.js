const {url,anonKey}=require('../config.js');
module.exports=async function contacto(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).end();
  if(!['https://www.prxtune.com','https://prxtune.com'].includes(req.headers.origin)) return res.status(403).end();
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type'])) return res.status(415).end();
  const data={};
  for(const [field,max] of Object.entries({nombre:120,email:200,telefono:40,coche:300,mensaje:2000})){
    const value=req.body?.[field]??'';
    if(typeof value!=='string'||value.length>max||value.includes('\0')) return res.status(400).end();
    data[field]=value.trim()||null;
  }
  if(!data.nombre||!data.email||!/^[^\s@<>;,]+@[^\s@<>;,]+$/.test(data.email)) return res.status(400).end();
  try{
    const saved=await fetch(url+'/rest/v1/solicitudes',{
      method:'POST',headers:{apikey:anonKey,Authorization:'Bearer '+anonKey,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify(data),signal:AbortSignal.timeout(6000)
    });
    if(!saved.ok) return res.status(502).json({saved:false});
  }catch{return res.status(502).json({saved:false});}
  let notified=false;
  if(process.env.RESEND_API_KEY){
    try{
      const mail=await fetch('https://api.resend.com/emails',{
        method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},
        body:JSON.stringify({from:'PRX Tune <noreply@prxtune.com>',to:['info@prxtune.com'],
          subject:'Nueva solicitud de presupuesto en PRX Tune',
          text:'Hay una nueva solicitud de presupuesto. Entra en Consultas del panel BOSS para ver los datos y responder.\n\nhttps://www.prxtune.com/#panel'}),
        signal:AbortSignal.timeout(4000)
      });
      notified=mail.ok;
    }catch{}
  }
  if(!notified) console.warn('Consulta guardada sin aviso de correo');
  return res.status(200).json({saved:true,notified});
};
