# MercadoLocal — Versión DEMO sin internet

Copia de [MercadoLocal](https://github.com/lautaroluna303-star/Mercado-local-) que **no usa Firebase ni internet**.
Todo (negocios, productos, stock, lista de espera, WhatsApp) se guarda en el navegador del dispositivo donde se usa.

- **Celular:** https://alanvergara765.github.io/Mercado-Local-Demo/ → menú del navegador → "Agregar a pantalla de inicio".
- **Pendrive / Windows:** descargar [MercadoLocal-Demo-pendrive.zip](https://github.com/alanvergara765/Mercado-Local-Demo/raw/main/MercadoLocal-Demo-pendrive.zip), extraerlo y copiar la carpeta al pendrive. Se abre con doble clic en `MercadoLocal.exe`, que la muestra en una ventana propia como un programa (Edge en modo aplicación; código en `launcher/`).
- **Usuario del panel:** demo@mercadolocal.com / demo1234

## Qué cambió respecto de la original
- `localdb.js` reemplaza a Firestore y a Firebase Auth (guarda en `localStorage`).
- La primera vez carga datos de ejemplo (3 negocios, 10 productos).
- Panel > Configuración > **Datos de la demo**: descargar/cargar copia, volver a los datos de ejemplo, borrar todo.
- Arreglado: el cartel invisible "Guardando..." tapaba los botones "+ Nuevo negocio/producto" en computadora.

Para regenerar el zip: `./build-pendrive.sh`
