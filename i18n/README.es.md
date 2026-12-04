<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/kwy404/howlden@4dfbdbaa4ad0f17231a3b8f7fe80e2777161d428/assets/banner-dark.svg">
    <img src="https://cdn.jsdelivr.net/gh/kwy404/howlden@4dfbdbaa4ad0f17231a3b8f7fe80e2777161d428/assets/banner.svg" width="880" alt="Banner de howlden: la loba Luna aúlla en el micrófono de su audífono">
  </picture>
</p>

<h1 align="center">howlden</h1>

<p align="center">Chat grupal, voz y video entre navegadores, para hasta 5 amigos. Sin cuenta y sin ningún servidor nuestro de por medio.</p>

<p align="center">
  <a href="https://github.com/kwy404/howlden/actions/workflows/ci.yml"><img src="https://github.com/kwy404/howlden/actions/workflows/ci.yml/badge.svg" alt="Estado del CI"></a>
  <a href="https://github.com/kwy404/howlden/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-a33a24" alt="Licencia MIT"></a>
</p>

<p align="center">
  <a href="https://kwy404.github.io/howlden/app/"><b>Abrir la app</b></a> &middot;
  <a href="https://kwy404.github.io/howlden/es/">Sitio</a> &middot;
  <a href="https://github.com/kwy404/howlden/blob/main/README.md">English</a> &middot;
  <a href="https://github.com/kwy404/howlden/blob/main/i18n/README.pt-BR.md">Português</a> &middot;
  <a href="https://github.com/kwy404/howlden/blob/main/i18n/README.ja.md">日本語</a>
</p>

howlden es un chat grupal pequeño que corre por completo en el navegador: dens con canales de texto, canales de voz, video y pantalla compartida. Eliges un nombre y un avatar, le pasas seis palabras a un amigo y ya están hablando. Los mensajes, las llamadas y los archivos van directo entre los navegadores por WebRTC, con cifrado de extremo a extremo.

## Inicio rápido

1. Abre **[kwy404.github.io/howlden/app](https://kwy404.github.io/howlden/app/)** y elige un nombre y un avatar.
2. Crea un den y haz clic en **Invitar**. Léele las seis palabras a un amigo o envíalas por el mensajero que ya usan.
3. Tu amigo escribe, pega o escanea las palabras y entra. No hay un segundo paso.

No hay que instalar nada. Funciona en las versiones actuales de Chrome, Edge, Firefox y Safari, en computadora y en celular, y puedes instalarlo como app desde el navegador.

## Funciones

- **Dens** con canales de texto, canales de voz y lista de miembros, para hasta 5 personas.
- **Chat de texto** con formato, respuestas, menciones, ediciones con historial, reacciones y stickers de Luna que se animan al llegar.
- **Hilos, mensajes fijados, encuestas y mensajes de voz**, además de búsqueda con filtros, una galería de archivos por canal, reenvío y comandos como /poll y /roll.
- **Mensajes guardados y recordatorios** que se quedan en tu dispositivo, marcadores de lectura y estados que se borran solos.
- **Un menú para todo**: clic derecho, pulsación larga o Shift+F10 sobre un mensaje, una persona, un canal, un archivo o un cuadro de la llamada. Ctrl+K te lleva a cualquier lugar y Ctrl+/ muestra todos los atajos.
- **Volumen y silencio por persona**, una ventana de llamada desprendible, niveles de notificación por den, horario de silencio y confirmaciones de lectura que puedes activar.
- **Voz, video y pantalla compartida** dentro de los canales de voz, con silenciar, ensordecer y supresión de ruido.
- **Llamar a un amigo** desde la pantalla de inicio: un toque crea las seis palabras y abre el menú de compartir.
- **Pulsar para hablar**, con un botón grande de Mantén para hablar en el celular.
- **Modo música**: sin filtros de ruido ni de eco, estéreo donde el dispositivo lo tenga, hasta 128 kbps.
- **Grabación local** de una llamada, guardada solo en tu dispositivo, con un aviso de Grabando y un sonido para todos en la llamada.
- **Archivos** enviados directo de navegador a navegador.
- **Un perfil local**: un nombre, un avatar y una llave de identidad creada en tu dispositivo. Bloquéalo con un PIN o llévalo a otro dispositivo con un archivo de respaldo cifrado.
- **Invitaciones de seis palabras** con un código QR. Sin enlaces que copiar y sin nada técnico que pegar.
- **Privacidad extra**: una frase secreta opcional para el den y una huella de la conexión que puedes comparar.
- **Fechas especiales**: en Halloween, Navidad, Carnaval y algunas otras fechas, Luna y la manada se disfrazan, con stickers y reacciones de temporada. Un interruptor lo apaga todo.

## Privacidad y límites

- Ningún servidor nuestro ve jamás tus mensajes, tu voz, tu video ni tus archivos. El sitio y la app son archivos estáticos.
- WebRTC cifra cada conexión con DTLS, y el audio y el video con SRTP.
- Quien sepa las seis palabras puede entrar hasta que venzan, a los 10 minutos, así que compártelas solo con quien invites.
- Los amigos y los miembros del den quedan guardados y se reconectan solos cuando ambos abren la app, sin otra invitación.
- Tu perfil, tus ajustes, tus dens y tus mensajes viven en tu navegador. Borrar los datos del sitio los elimina, salvo que hayas guardado un respaldo.
- Privado no es anónimo: los miembros de un den se conectan directamente y pueden ver la dirección de red de los demás.
- Todos tienen que estar en línea al mismo tiempo. Los miembros que están en línea comparten lo que te perdiste.
- Cuando ambos lados están detrás de un NAT estricto, necesitas un relay TURN. howlden te lo dice con palabras simples y te deja agregar uno en Ajustes.

## Ejecútalo tú mismo

howlden son archivos estáticos. Sirve la carpeta `docs/` desde cualquier hosting estático con HTTPS (los navegadores solo permiten el micrófono y la cámara en páginas seguras):

```bash
git clone https://github.com/kwy404/howlden.git
cd howlden
npm install
npm run serve   # http://127.0.0.1:8080/
```

Los comandos de desarrollo están en el [README en inglés](https://github.com/kwy404/howlden/blob/main/README.md#development).

El sitio existe en inglés, portugués, español y japonés, y está hecho con [Monsoon](https://github.com/kwy404/monsoon), [Voodoo.js](https://github.com/kwy404/Voodoo.js) y [glyphfox](https://github.com/kwy404/glyphfox).

## Autor

Hecho por **Alexandre Kohler** ([GitHub](https://github.com/kwy404), [LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/)).

## Licencia

[MIT](https://github.com/kwy404/howlden/blob/main/LICENSE) 2026 Alexandre Kohler
