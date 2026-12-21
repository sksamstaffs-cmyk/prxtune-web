// Configuración de PRX Tune. Supabase > Project Settings > API.
// La clave "anon" es pública por diseño: la seguridad la ponen las reglas RLS de la base de datos.
const prxPublicConfig = { url: 'https://mhwrbrhboddupzwaujcy.supabase.co', anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1od3Jicmhib2RkdXB6d2F1amN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MjkxODQsImV4cCI6MjExMzIwNTE4NH0.DtfrJXMQce7FX3PQfQeq9xAirXQEvJCs5fXGo0-TuFw' };

if(typeof window!=='undefined') window.PRX_CONFIG=prxPublicConfig;
if(typeof module!=='undefined') module.exports=prxPublicConfig;
