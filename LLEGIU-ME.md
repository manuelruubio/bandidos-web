# BANDidos · versió 1.4 (v5)

Joc web de bases amb la baralla original, en valencià. Sense dependències externes.

## Jugar individualment

Obri el fitxer independent `BANDidos_juga_ara_v5.html` amb Chrome, Edge o Firefox. Les imatges i el motor estan incorporats al fitxer. No cal Internet. Tria entre dos i sis jugadors totals i comença la partida.

## Sales privades

Necessites Node.js 20 o posterior. Descomprimeix el ZIP, obri un terminal dins de `BANDidos-web-v5` i executa `npm start`. Obri `http://localhost:3000`. Per jugar amb persones de fora de la teua xarxa, publica aquest servidor en un allotjament Node.js (per exemple Render). Configura la comanda d'inici `npm start`; el servidor utilitza la variable `PORT`. Comparteix l'enllaç de la sala. No cal compte per als participants. Les sales són temporals, a la memòria del servidor; si aquest es reinicia, es perden les partides.

## Canvis

- Qui guanya una basa obri la següent. El jugador que obri cada mà rota en sentit horari.
- Si tens el pal inicial blau, groc o roig, només pots jugar eixe pal, negre o especials (també Silenci). Si no el tens, qualsevol carta. El negre és triomf i, si obri, no imposa obligació.
- El cap de corda mut sempre permet triar la funció abans de jugar-lo.
- Taula ovalada amb retrats originals, aposta gran per jugador i animació de les cartes des del seu propietari fins al centre i després fins al guanyador.
- Ritmes: ràpid (2,5 s per bot / 5 s per basa), pausat (4,5 s / 8 s) i molt pausat (6,5 s / 10 s). El jugador humà no té límit de temps.
- Efectes musicals sintetitzats opcionals.

## Proves

`npm test` executa les proves del motor, incloses 40 partides completes. El reglament dins de l'aplicació està actualitzat; el fitxer il·lustrat `public/reglament.pdf` és una versió anterior i no reflecteix les últimes regles. El full de puntuació es troba a `public/puntuacio.pdf`.

## Música
Tres pasdobles originals de banda amb instruments sintetitzats: Entrada a la plaça, La plaça major i Festa de la banda. Es reprodueixen en bucle i sense connexió. Controls de música, volum i pista següent; efectes independents. No són enregistraments de bandes reals.

## Publicar gratuïtament en Render
1. Puja el contingut de la carpeta BANDidos-web-v5 (package.json, server.js i public/) a l’arrel d’un repositori de GitHub.
2. En https://dashboard.render.com/ crea un Web Service i connecta el repositori.
3. Runtime Node; Build Command: `npm install`; Start Command: `npm start`; Instance Type: Free.
4. Comparteix l’adreça onrender.com que assigna Render. Les sales en memòria es perden si el servidor es reinicia; el pla gratuït s’adorm després de 15 minuts sense trànsit.
