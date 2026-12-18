export type SongbookLine =
  | { type: "lyric"; chordPro: string }
  | { type: "chords"; text: string }
  | { type: "note"; text: string }
  | { type: "tab"; text: string; caption?: string };

export interface SongbookSection {
  id: string;
  name: string;
  lines: SongbookLine[];
}

export interface SongbookSong {
  id: string;
  title: string;
  artist: string;
  year?: string;
  key: string;
  capo: number;
  bpm: number;
  timeSignature: string;
  youtubeId: string;
  youtubeUrl: string;
  notes: string[];
  sources: string[];
  sections: SongbookSection[];
}

const lyric = (chordPro: string): SongbookLine => ({ type: "lyric", chordPro });
const chords = (text: string): SongbookLine => ({ type: "chords", text });
const note = (text: string): SongbookLine => ({ type: "note", text });
const tab = (text: string, caption?: string): SongbookLine => ({
  type: "tab",
  text: text.trim(),
  caption,
});

export const SONGBOOK_SONGS: SongbookSong[] = [
  {
    id: "tratame-suavemente",
    title: "Trátame Suavemente",
    artist: "Soda Stereo",
    year: "1984",
    key: "D",
    capo: 0,
    bpm: 120,
    timeSignature: "4/4",
    youtubeId: "UPVfQKUHTSc",
    youtubeUrl: "https://www.youtube.com/watch?v=UPVfQKUHTSc",
    notes: [
      "Versión basada en el chart de “El Último Concierto” con la variación final del estribillo.",
      "C y G funcionan como acordes mayores; C aparece como bVII dentro de D.",
    ],
    sources: ["Tratame Suavemente.pdf", "LaCuerda"],
    sections: [
      {
        id: "intro",
        name: "Intro",
        lines: [chords("D   F#m   C   Bm   A   (x2)")],
      },
      {
        id: "verso-1",
        name: "Verso 1",
        lines: [
          lyric("[D]Alguien me ha dicho que la [F#m]soledad, [C]se esconde tras tus [Bm]ojos [A]"),
          lyric("[D]y que tu blusa atora [F#m]sentimientos, [C]que [Bm]respiras [A]"),
          lyric("[D]tenés que comprender que [F#m]no puse tus miedos [C]donde están [Bm]guardados [A]"),
          lyric("[D]y que no podré [F#m]quitártelos [C]si al hacerlo [Bm]me [A]desgarras"),
        ],
      },
      {
        id: "estribillo-1",
        name: "Estribillo 1",
        lines: [
          lyric("[G]No quiero soñar mil [A]veces las [F#m]mismas [E]cosas"),
          lyric("[G]ni [A]contemplarlas [F#m]sabiamente [Bm]"),
          lyric("[G]quiero que me [A]trates [C]suavemente"),
          note("(Solo de guitarra al final del primer estribillo)"),
        ],
      },
      {
        id: "verso-2",
        name: "Verso 2",
        lines: [
          lyric("[D]Te comportas de [F#m]acuerdo, [C]con lo que te dicta cada [Bm]momento [A]"),
          lyric("[D]y esa inconstancia [F#m]no es algo heroico, [C]es más bien algo [Bm]enfermo [A]"),
        ],
      },
      {
        id: "estribillo-2",
        name: "Estribillo 2",
        lines: [
          lyric("[G]No quiero soñar mil [A]veces las [F#m]mismas [E]cosas"),
          lyric("[G]ni [A]contemplarlas [F#m]sabiamente [Bm]"),
          lyric("[G]quiero que me [A]trates [Bm]suavemente [C]"),
        ],
      },
      {
        id: "solo",
        name: "Solo de guitarra",
        lines: [
          chords("Bm   C   (x4)   |   D   E   G   C   |   Bm   E   (x2)"),
        ],
      },
      {
        id: "estribillo-final",
        name: "Estribillo final (variación)",
        lines: [
          lyric("[G]No quiero soñar mil [A]veces las [D]mismas [E]cosas"),
          lyric("[G]ni [A]contemplarlas [D]sabiamente [E]"),
          lyric("[G]quiero que me [A]trates [Bm]suavemente [Em] [F#m]"),
          lyric("[Bm]suavemente [Em] [F#m]"),
          lyric("[Bm]suavemente [Em] [F#m]"),
          lyric("[Bm]suavemente [Em] [F#m] [Bm]"),
        ],
      },
    ],
  },
  {
    id: "escapar",
    title: "Escapar",
    artist: "Kudai",
    year: "2004",
    key: "C",
    capo: 1,
    bpm: 120,
    timeSignature: "4/4",
    youtubeId: "qA_v6ycJiR4",
    youtubeUrl: "https://www.youtube.com/watch?v=qA_v6ycJiR4",
    notes: [
      "Cejilla en traste 1: los acordes son formas en C; suenan en Db.",
      "El chart usa A mayor en el estribillo y Fm como préstamo del modo paralelo.",
    ],
    sources: ["Escapar.pdf", "LaCuerda"],
    sections: [
      {
        id: "intro",
        name: "Intro",
        lines: [chords("C   G   F   F   (x2)")],
      },
      {
        id: "verso-1",
        name: "Verso 1",
        lines: [
          lyric("[C]Veo sombras que se [G]apagan [F]"),
          lyric("[C]De mil fotos del [G]ayer [F]"),
          lyric("[C]Mil recuerdos que se [G]acaban [F]"),
          lyric("[C]Quedan sueños aún por [G]ver [F]"),
        ],
      },
      {
        id: "estribillo-1",
        name: "Estribillo 1",
        lines: [
          lyric("[C]Quiero escapar y des[Em]pertar"),
          lyric("[A]Sin saber del tiempo"),
          lyric("[F]Quiero respirar [Fm]"),
          lyric("[Fm]Sin nunca regresar"),
          lyric("[C]Y quiero vivir, quiero e[Em]xistir"),
          lyric("[A]Sentir el silencio"),
          lyric("[F]Ya no quiero hablar [Fm]"),
          lyric("[Fm]Solo quiero encontrar"),
          lyric("[C]Un día de [G]Paz [F] [Fm]"),
        ],
      },
      {
        id: "interlude-1",
        name: "Interlude",
        lines: [chords("C   G   F   Fm")],
      },
      {
        id: "verso-2",
        name: "Verso 2",
        lines: [
          lyric("[C]Veo las calles del ma[G]ñana [F]"),
          lyric("[C]Veo la ausencia del a[G]yer [F]"),
          lyric("[C]Y mil sueños, que se [G]fueron"),
          lyric("[F]Mil historias que se hundieron"),
          lyric("[C]Como barcos, que se [G]pierden en el [F]mar [Fm]"),
        ],
      },
      {
        id: "estribillo-2",
        name: "Estribillo 2",
        lines: [
          lyric("[C]Quiero escapar y des[Em]pertar"),
          lyric("[A]Sin saber del tiempo"),
          lyric("[F]Quiero respirar [Fm]"),
          lyric("[Fm]Sin nunca regresar"),
          lyric("[C]Y quiero vivir, quiero e[Em]xistir"),
          lyric("[A]Sentir el silencio"),
          lyric("[F]Ya no quiero hablar [Fm]"),
          lyric("[Fm]Solo quiero encontrar"),
          lyric("[C]Un día de [G]Paz [F] [Fm]"),
        ],
      },
      {
        id: "interlude-2",
        name: "Interlude",
        lines: [chords("C   G   F   Fm   (x2)")],
      },
      {
        id: "estribillo-final",
        name: "Estribillo final",
        lines: [
          lyric("[C]Quiero escapar y des[Em]pertar"),
          lyric("[A]Sin saber del tiempo"),
          lyric("[F]Ya no quiero hablar [Fm]"),
          lyric("[Fm]Solo quiero encontrar"),
          lyric("[C]Un día de [G]Paz [F] [Fm]"),
          lyric("[C]Un día de [G]Paz [F] [Fm]"),
        ],
      },
      {
        id: "outro",
        name: "Outro",
        lines: [
          lyric("[C]Yo solo quiero escapar [G](Quiero escapar)"),
          lyric("[F]Nunca regresar [Fm](y ya no quiero nunca regresar)"),
          lyric("[C]Y quiero escapar [G](ya nos aleja más del tiempo)"),
          lyric("[F]Y no regresar [Fm](solo quiero estar en silencio)"),
          chords("C   G   F   Fm   (x2)   |   C"),
        ],
      },
    ],
  },
  {
    id: "la-calle-es-su-lugar",
    title: "La Calle es su Lugar (Ana)",
    artist: "GIT",
    year: "1984",
    key: "Bm",
    capo: 0,
    bpm: 155,
    timeSignature: "4/4",
    youtubeId: "Qajo1FtFwnE",
    youtubeUrl: "https://www.youtube.com/watch?v=Qajo1FtFwnE",
    notes: [
      "Chart basado en el PDF para el pre-estribillo y el estribillo; los versos usan Bm–A–Em–F#m.",
      "El PDF llama “Pre-Estribillo” al bloque de A7sus4 / G/A; aquí se mantiene esa armonía.",
      "Incluye tablaturas de riff de intro, bajada del estribillo, solo y break.",
    ],
    sources: ["La Calle es su Lugar.pdf", "LaCuerda", "Rock.com.ar"],
    sections: [
      {
        id: "intro",
        name: "Intro",
        lines: [
          chords("Bm   A   F#m   Em   F#m"),
          tab(`e|---------------0-----2--|
B|----3-2-------3-----2---|
G|---4---------0-----2----|
D|--4----4-5-2------4-----|
A|-2----------------------|
E|------------------------|`, "Riff de intro (arpegio Bm · Em · F#m)"),
        ],
      },
      {
        id: "verso-1",
        name: "Verso 1",
        lines: [
          lyric("[Bm]Ella es amiga de un [A]pordiosero [Em] [F#m]"),
          lyric("[Bm]y toma anfetas cuando [A]está mal [Em] [F#m]"),
          lyric("[Bm]si su cuna fue un [A]triste agujero [Em] [F#m]"),
          lyric("[Bm]cuál es la culpa que [A]debe pagar [Em] [F#m]"),
        ],
      },
      {
        id: "verso-2",
        name: "Verso 2",
        lines: [
          lyric("[Bm]Nadie le dijo qué ve[A]nía primero [Em] [F#m]"),
          lyric("[Bm]a qué teléfono [A]contestar [Em] [F#m]"),
          lyric("[Bm]gente sucia encontró en su [A]ruta [Em] [F#m]"),
          lyric("[Bm]y a hierro y fuego apren[A]dió a jugar [Em] [F#m]"),
        ],
      },
      {
        id: "pre-estribillo-1",
        name: "Pre-estribillo",
        lines: [
          lyric("[A7sus4]La calle es su lugar"),
          lyric("[G/A]ella sabe bien"),
          lyric("[A7sus4]no va a volver atrás"),
          lyric("[Bm]ni por uno, [A7/C#]ni por veinte, [Dsus4]ni por cien"),
        ],
      },
      {
        id: "estribillo-1",
        name: "Estribillo",
        lines: [
          lyric("[Bm]Ana, Ana, Ana"),
          lyric("[G]puede ser feliz igual"),
          lyric("[Bm]Ana, Ana, Ana"),
          lyric("[G]puede ser feliz igual"),
          tab(`e|----0---0---0---0--|
B|---0---0---0---0---|
G|--6---4---2---0----|
D|-7---5---4---2-----|
A|-------------------|
E|-------------------|`, "Bajada de “puede ser feliz igual”"),
        ],
      },
      {
        id: "verso-3",
        name: "Verso 3",
        lines: [
          lyric("[Bm]No, no me hablen del [A]camino del diablo [Em] [F#m]"),
          lyric("[Bm]de la búsqueda del [A]placer [Em] [F#m]"),
          lyric("[Bm]ella lucha por su di[A]nero [Em] [F#m]"),
          lyric("[Bm]vende su tiempo sin mi[A]rar a quién [Em] [F#m]"),
        ],
      },
      {
        id: "pre-estribillo-2",
        name: "Pre-estribillo",
        lines: [
          lyric("[A7sus4]La calle es su lugar"),
          lyric("[G/A]ella sabe bien"),
          lyric("[A7sus4]no va a volver atrás"),
          lyric("[Bm]ni por uno, [A7/C#]ni por veinte, [Dsus4]ni por cien"),
        ],
      },
      {
        id: "estribillo-2",
        name: "Estribillo",
        lines: [
          lyric("[Bm]Ana, Ana, Ana"),
          lyric("[G]puede ser feliz igual"),
          lyric("[Bm]Ana, Ana, Ana"),
          lyric("[G]puede ser feliz igual"),
          tab(`e|----0---0---0---0--|
B|---0---0---0---0---|
G|--6---4---2---0----|
D|-7---5---4---2-----|
A|-------------------|
E|-------------------|`, "Bajada de “puede ser feliz igual”"),
        ],
      },
      {
        id: "solo",
        name: "Solo de guitarra",
        lines: [
          note("Solo con armónicos naturales, tapping y vibrato (usa palanca si tienes)."),
          tab(`e|-----12*----------------|
B|--7*-----5*---7*---7*V--|
G|----7*-----------7*-----|
D|------------------------|
A|------------------------|
E|------------------------|`, "Armónicos naturales"),
          tab(`e|------------------------------------------------|
B|-10p2h3h5-10p2h3h5h10-10p2h3h5h10--10p5---------|
G|------------------------------------------------|
D|------------------------------------------------|
A|------------------------------------------------|
E|------------------------------------------------|`, "Tapping en cuerda B"),
          tab(`e|-----9-10-12-14p10h14p10h14p10h14p10V--|
B|--10-----------------------------------|
G|---------------------------------------|
D|---------------------------------------|
A|---------------------------------------|
E|---------------------------------------|`, "Línea descendente con vibrato"),
          tab(`e|-----9-10-12-9h10p9V--|
B|--10------------------|
G|----------------------|
D|----------------------|
A|----------------------|
E|----------------------|`, "Resolución"),
        ],
      },
      {
        id: "break",
        name: "Break",
        lines: [
          tab(`e|---------------------------------|
B|---------------------------------|
G|----4-4-2----4------4-4-2--------|
D|-2-2------4-5---2-2-------4-5-2--|
A|---------------------------------|
E|---------------------------------|`, "Break · repetir varias veces"),
        ],
      },
      {
        id: "pre-estribillo-3",
        name: "Pre-estribillo final",
        lines: [
          lyric("[A7sus4]La calle es su lugar"),
          lyric("[G/A]ella sabe bien"),
          lyric("[A7sus4]no va a volver atrás"),
          lyric("[Bm]ni por uno, [A7/C#]ni por veinte, [Dsus4]ni por cien"),
        ],
      },
      {
        id: "outro",
        name: "Outro",
        lines: [chords("Bm   A   F#m   Em   F#m   (x2)   |   Bm")],
      },
    ],
  },
  {
    id: "quien-fuera",
    title: "Quién Fuera",
    artist: "Silvio Rodríguez",
    year: "1992",
    key: "F",
    capo: 0,
    bpm: 84,
    timeSignature: "4/4",
    youtubeId: "LoRWOIivICc",
    youtubeUrl: "https://www.youtube.com/watch?v=LoRWOIivICc",
    notes: [
      "Los dos PDFs (Quién Fuera y Armonía Quién Fuera) corresponden a la misma canción; se unificaron.",
      "Versión en F basada en el chart del PDF, con el puente post-solo y los acordes disminuidos.",
    ],
    sources: ["Quien Fuera.pdf", "Armonia Quien Fuera.pdf", "LaCuerda"],
    sections: [
      {
        id: "intro",
        name: "Intro",
        lines: [chords("F   Dm   F   Dm   Bb   Gm   Am   Bb   C")],
      },
      {
        id: "verso-1",
        name: "Verso 1",
        lines: [
          lyric("[F]Estoy buscando una palabra"),
          lyric("[F]en el umbral de tu [Dm]misterio"),
          lyric("[Bb]quien fuera Ali [Gm]Baba"),
          lyric("[Am]quien fuera el mítico [Bb]Simbad [C]"),
          lyric("[F]quien fuera un poderoso sortilegio"),
          lyric("[F]quien fuera encantador"),
        ],
      },
      {
        id: "verso-2",
        name: "Verso 2",
        lines: [
          lyric("[F]Estoy buscando una escafandra"),
          lyric("[Dm]al pie del mar de los delirios"),
          lyric("[Bb]quien fuera Jacques [Gm]Cousteau"),
          lyric("[Am]quien fuera Nemo el [Bb]capitán [C]"),
          lyric("[F]quien fuera el batiscafo de tu abismo"),
          lyric("[F]quien fuera explorador"),
        ],
      },
      {
        id: "corazon-1",
        name: "Corazón",
        lines: [
          lyric("[F]Corazón, corazón oscuro"),
          lyric("[Dm]corazón, corazón con muros"),
          lyric("[F]corazón, que se esconde"),
          lyric("[Dm]corazón, que está donde"),
          lyric("[Bb]corazón, corazón en fuga"),
          lyric("[Gm]herido de dudas y [C]amor"),
        ],
      },
      {
        id: "verso-3",
        name: "Verso 3",
        lines: [
          lyric("[F]Estoy buscando melodía"),
          lyric("[Dm]para tener como llamarte"),
          lyric("[Bb]quien fuera ruiseñor [Bdim7]"),
          lyric("[F]quien fuera Lennon y [C#dim7]McCartney [Dm]"),
          lyric("[Dm]Sindo Garay, Violeta, [Bb]Chico Buarque"),
          lyric("[Gm]quien fuera tu [C/E]trovador [F]"),
        ],
      },
      {
        id: "corazon-2",
        name: "Corazón",
        lines: [
          lyric("[F]Corazón, corazón oscuro"),
          lyric("[Dm]corazón, corazón con muros"),
          lyric("[F]corazón, que se esconde"),
          lyric("[Dm]corazón, que está donde"),
          lyric("[Bb]corazón, corazón en fuga"),
          lyric("[Gm]herido de dudas y [C]amor"),
        ],
      },
      {
        id: "puente",
        name: "Puente post-solo (instrumental)",
        lines: [
          chords("F   Dm   F   Dm   Bb   Bdim7   C   C#dim7   Dm   Dm   C   Bb   Gm   C"),
        ],
      },
    ],
  },
];
