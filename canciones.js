// ============================================================
//  AQUÍ EDITAS TODO EL CONTENIDO DEL SITIO
//  - Cambia los textos libremente (entre las comillas ` `).
//  - "id" es el ID de la canción en Spotify; no lo toques.
// ============================================================

const CONFIG = {
  nombre: "Naomi",
  firma: "Beto",
  // Fecha del primer beso (año, mes 1-12, día)
  inicio: { anio: 2026, mes: 10, dia: 23 },
  playlistId: "48McAkBJmohRMN2hFFQstB",
  palabraSecreta: "maki",

  cartaFinal: `Naomi:

Hice este jardín porque cada una de estas canciones, en algún momento, me hizo pensar en ti.

Desde el 23 de octubre las cosas se sienten distintas: más bonitas, más ligeras, más mías. Gracias por dejarme conocerte poquito a poquito.

No sé todo lo que viene, pero sí sé que quiero estar contigo y seguir agregando canciones contigo.

Feliz Navidad 🌷`,

  textoMaki: `Maki llegó a tu vida justo cuando yo también estaba empezando a conocerte. Desde entonces casi siempre que estamos juntos, ella anda por ahí. Así que este jardín también es un poquito suyo.`,
};

const CANCIONES = [
  { titulo: "Aprovéchate", artista: "Café Tacvba", id: "2GvI8j0DaIAGvubj5NinEF",
    texto: `aprovecha todo lo que soy porque día con día me esfuerzo para que te sientas amada` },

  { titulo: "Amor Amarillo", artista: "Gustavo Cerati", id: "0HX8RMVq75HxkY29P0mfWn",
    texto: `desde que me la enseñaste, pienso en ti cada que la escucho` },

  { titulo: "tendría que hablar de luz", artista: "Ed Maverick", id: "1bjRVX8tG5hgPhlr6TUNPn",
    texto: `cuando intento explicar qué se siente estar contigo, siempre termino hablando de luz` },

  { titulo: "Pinta Nomá'", artista: "Jaze", id: "7hKeOkbGPGwek3SNY4NOZu",
    texto: `esta canción la escuchaba cada que te iba a dejar a tu depa, con un sonrisota siempre` },

  { titulo: "Acurrucar", artista: "Ed Maverick", id: "1xYBeQ5u8uaJ3oBWktjGyJ",
    texto: `en tus brazos me quiero acurrucar siempre, me haces sentir tan querido` },

  { titulo: "Lo Que Siento", artista: "Cuco", id: "4CYeId6mLAasOb6o0NCz4Y",
    texto: `tu rola siempre` },

  { titulo: "contenta,", artista: "Ed Maverick", id: "1YlXMOHqJVWzFaaQLeekPt",
    texto: `esta la fui escuchando cuando me empezaste a gustar; no paraba de pensar en ti` },

  { titulo: "Mazas y Catapultas", artista: "Kase.O", id: "4QNZEiq8TTpXwJw7iRDVe6",
    texto: `poco a poco te fuiste metiendo en mí` },

  { titulo: "Te quiero", artista: "Liana Malva, Canserbero, Solo Soul", id: "6GsxczOZvDfjwHGsfIzdSl",
    texto: `te quiero, naomichan` },

  { titulo: "Darlin'", artista: "The Beach Boys", id: "4BcAcEbp6j6luowfAliUfW",
    texto: `pienso mucho en ti cuando escucho esta canción` },

  { titulo: "Surf", artista: "Mac Miller", id: "1kwnxJNVl7cwcU98RvMBaR",
    texto: `muak` },

  { titulo: "c", artista: "Ed Maverick", id: "1QwFkXOycJjWp4qsXnn5YR",
    texto: `en ti encuentro otro hogar, mi casa.` },

  { titulo: "Speechless", artista: "Michael Jackson", id: "1O1LkHTi3Lep9OHE8BvOVe",
    texto: `cuando apenas hablábamos más; no sabía ni qué decir, la verdad. me ponías bien nervioso` },

  { titulo: "I Want To Hold Your Hand", artista: "The Beatles", id: "5Qe7NHxeLAn8KoLTNLSdwe",
    texto: `esta canción la descubrí apenas cuando me dijiste que escuchara The Beatles y me gustó para dedicártela` },

  { titulo: "Jupiter", artista: "Matt Maltese", id: "3kg7A13eqXpZnnyXEVcGsj",
    texto: `cada que duermo, esta canción me hacía recordarte más y más` },

  { titulo: "Veo tan Dentro", artista: "Depresión Sonora", id: "72iP5oCnYyN3unguw4wMD1",
    texto: `soy esta canción` },

  { titulo: "Tocame", artista: "La Santa Grifa", id: "4dWY6RpM9zmYvwqxrNvwtV",
    texto: `algo naco tenía que ponerle` },

  { titulo: "Pideme la Luna", artista: "Edgardo Nuñez", id: "207mlKGuZM6YUFE9lyGSia",
    texto: `la cantaba muchas veces desde que nos besamos` },

  { titulo: "misa", artista: "Nsqk", id: "0sfpzvSPMTq14wpUyIQZvQ",
    texto: `alguna de nsqk tenía que poner` },

  { titulo: "Pregunta y respuesta", artista: "Brock Ansiolitiko, Clara", id: "6PZDodrOGSwTAKAYL0tsU0",
    texto: `esta canción me gusta mucho, así como me gustas tú` },
];
