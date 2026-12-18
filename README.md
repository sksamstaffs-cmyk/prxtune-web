# PRX Tune · prxtune.com

Web de PRX Tune: buscador público de stages, área de miembros (calendario por horas, archivo de trabajos, archivos privados), registro con validación del admin y quitador de DTC para EDC15P con checksum.

- `index.html`, `app.js`: la web.
- `config.js`: URL y clave pública de Supabase.
- `cars.js`: catálogo provisional de vehículos.
- `edc15dtc.js`: quitar DTC EDC15P + checksum (lógica de la app EDC15P mapswitch).
- `supabase-schema.sql`: base de datos, reglas de seguridad y almacenamiento. Ejecutar en Supabase > SQL Editor.
