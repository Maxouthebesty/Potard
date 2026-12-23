/* Base de Potard.
   ARTISTES : nom | autres orthographes | style | gain graves médiums aigus micro | effets
   MORCEAUX : titre | gain graves médiums aigus micro | accordage | effets | conseil | source
   - valeurs de 0 à 10, comme sur un ampli classique ; l'app les adapte ensuite au matériel choisi
   - micro : 1 = chevalet, 2 = chevalet+milieu, 3 = milieu, 4 = milieu+manche, 5 = manche
   - effets : voir EFFETS plus bas
   - accordage : voir ACCORDAGES ; vide = standard ; ? = non vérifié ; c2 = capodastre case 2
   - source : voir SOURCES ; vide = estimation de Potard
   Pour ajouter un morceau, copie une ligne sous le bon artiste (lignes qui commencent par "-"). */

const SOURCES = {
  P: ["ProSoundHQ", "https://prosoundhq.com/amp-settings-for-popular-electric-guitar-songs-40-examples/"],
  PM: ["ProSoundHQ", "https://prosoundhq.com/how-to-sound-like-metallica-amp-settings-guide"],
  PF: ["ProSoundHQ", "https://prosoundhq.com/how-to-sound-like-pink-floyd-amp-settings-guide/"],
  PH: ["ProSoundHQ", "https://prosoundhq.com/amp-settings-for-metal-ultimate-guide-with-examples/"],
  K: ["MusicStrive", "https://musicstrive.com/mark-knopfler-guitar-tone"],
  F: ["MusicStrive", "https://musicstrive.com/john-frusciante-amp-settings"],
  U: ["Guitar Chalk", "https://www.guitarchalk.com/under-the-bridge-amp-settings/"],
  DC: ["Guitar Chalk", "https://www.guitarchalk.com/amp-settings-dani-california-rhcp/"],
  L1: ["Guitar Chalk", "https://www.guitarchalk.com/one-step-closer-amp-settings/"],
  L2: ["Guitar Chalk", "https://www.guitarchalk.com/numb-amp-settings/"]
};

const ACCORDAGES = {
  "": ["Standard", "Mi La Ré Sol Si Mi"],
  "?": ["Standard pour commencer", "Accordage d'origine non vérifié : joue avec le morceau pour contrôler"],
  Eb: ["Un demi-ton plus bas", "Mi♭ La♭ Ré♭ Sol♭ Si♭ Mi♭"],
  D: ["Un ton plus bas", "Ré Sol Do Fa La Ré"],
  Cs: ["Un ton et demi plus bas", "Do♯ Fa♯ Si Mi Sol♯ Do♯"],
  dD: ["Drop D", "Ré La Ré Sol Si Mi"],
  dCs: ["Drop C♯", "Do♯ Sol♯ Do♯ Fa♯ La♯ Ré♯"],
  dC: ["Drop C", "Do Sol Do Fa La Ré"],
  OG: ["Open de Sol", "Ré Sol Ré Sol Si Ré"],
  OE: ["Open de Mi", "Mi Si Mi Sol♯ Si Mi"],
  DADGAD: ["Ré La Ré Sol La Ré", "Accordage dit DADGAD"]
};

const EFFETS = {
  R: ["Réverbe", "Légère. Ton ampli n'en a peut-être pas : c'est l'ajout le plus utile."],
  D: ["Delay", "Environ 400 ms, 2 ou 3 répétitions, volume discret."],
  C: ["Chorus", "Vitesse lente, profondeur moyenne."],
  F: ["Fuzz", "Niveau à la moitié, fuzz aux deux tiers, ampli en son clair."],
  W: ["Wah-wah", "À balancer sur les solos ou à laisser fixe à mi-course."],
  O: ["Overdrive", "Gain bas, niveau haut : épaissit le son et pousse les solos."],
  X: ["Distorsion", "Gain à 6, niveau à la moitié, si le canal Drive manque de mordant."],
  K: ["Compresseur", "Léger : notes plus égales et plus longues."],
  P: ["Phaser", "Vitesse lente."],
  L: ["Flanger", "Vitesse lente, effet discret."],
  T: ["Trémolo", "Vitesse calée sur le tempo."],
  G: ["Noise gate", "Coupe le souffle entre les riffs."],
  S: ["Bottleneck", "Tube en verre ou en métal pour jouer en slide."],
  H: ["Talk box", "Effet vocal, difficile à remplacer par autre chose."],
  M: ["Whammy", "Pédale de pitch, une octave au-dessus."],
  V: ["Uni-Vibe", "Vitesse lente : son qui tourne, façon haut-parleur rotatif."]
};

/* style : nom | gain graves médiums aigus micro | effets */
const STYLES = {
  clair: ["Pop, son clair", "2 5 5 6 4", "R C"],
  folk: ["Folk, arpèges", "1 5 5 6 5", "R K"],
  blues: ["Blues", "4 5 7 5 5", "R O"],
  classique: ["Rock classique", "5 5 6 6 1", "R O"],
  hard: ["Hard rock", "7 5 6 6 1", "O R"],
  punk: ["Punk", "7 5 6 7 1", "X"],
  alt: ["Rock alternatif, grunge", "6 6 5 6 1", "X R"],
  metal: ["Metal", "9 7 4 7 1", "G O"],
  funk: ["Funk", "1 4 5 7 4", "K W"],
  reggae: ["Reggae, ska", "1 6 5 4 5", "R D"],
  jazz: ["Jazz", "1 6 6 3 5", "R"]
};

const BASE = `
Dire Straits|dire strait;mark knopfler;knopfler|classique|2 4 6 6 2|K R
- Sultans of Swing|2 3 6 5 2||K R|Joue aux doigts, sans médiator.|P
- Money for Nothing|4 9 8 3 1||W R|Wah laissée fixe à mi-course pour le son nasal.|K
- Brothers in Arms|5 9 9 5 5||K R D|Baisse un peu le volume de la guitare et joue doucement.|K
- Walk of Life|3 4 6 7 2||K R|
- Romeo and Juliet|1 4 6 6 2|OG|R|Joué à l'origine sur une guitare à résonateur. Capodastre à placer à l'oreille.
- Tunnel of Love|3 4 6 6 2||K R|
- Telegraph Road|4 5 6 6 1||K R D|
- So Far Away|2 5 6 5 4||K R|
Nirvana|kurt cobain|alt|7 6 5 6 1|X C
- Smells Like Teen Spirit|8 6 5 6 1||X C|Intro et couplets en canal clair, refrain en Drive.
- Come As You Are|2 5 5 6 5|D|C X|Chorus sur le riff, Drive au refrain et au solo.
- Lithium|7 7 5 5 1|D|X|Couplets en canal clair.
- In Bloom|8 7 5 5 1||X C|Couplets en canal clair.
- Heart-Shaped Box|7 6 6 5 1|dCs|X C|Couplets en canal clair.
- About a Girl|3 5 6 6 4||C|
- The Man Who Sold the World|4 5 7 5 5|Eb|F|
- Polly|1 5 5 5 5||R|
- Breed|8 7 5 6 1||X|
- Rape Me|7 6 5 6 1||X|Couplets en canal clair.
- All Apologies|3 5 6 5 4|dCs|O|
Led Zeppelin|led zepplin;led zep;ledzeppelin;jimmy page|classique|6 5 7 6 1|O R
- Whole Lotta Love|7 7 4 5 1||O W|Réduis le gain si le riff devient brouillon.|P
- Stairway to Heaven|2 6 4 8 5||R O|Arpèges en clair. Passe en Drive, gain vers 6, micro chevalet pour le solo.|P
- Black Dog|7 5 7 6 1||O|
- Rock and Roll|6 5 7 7 1||O|
- Kashmir|5 6 7 5 1|DADGAD|P|
- Immigrant Song|6 5 7 6 1||O|
- Heartbreaker|7 5 7 6 1||O|
- Since I've Been Loving You|4 5 7 5 5||R O|Dose la saturation avec le volume de la guitare.
- Ramble On|3 5 6 6 4||R|
- Good Times Bad Times|6 5 7 6 1||O|
- Moby Dick|6 6 7 5 1|dD|O|
- Over the Hills and Far Away|5 5 6 6 1||R|Intro en canal clair.
Metallica|metalica;james hetfield;kirk hammett|metal|9 8 3 7 1|G W
- Enter Sandman|10 8 3 7 1||W G|Intro en canal clair. Wah pour le solo.|PM
- Master of Puppets|10 9 4 8 1||G|Étouffe les cordes avec la paume.|PM
- Nothing Else Matters|1.5 6 4 4 5||R C|Aux doigts, son clair. Solo en Drive, gain vers 8.|PM
- One|9 7 4 7 1||G R|Première moitié en canal clair, micro manche.
- Fade to Black|8 7 4 7 1||G R|Intro en canal clair.
- For Whom the Bell Tolls|9 7 4 6 1||G|
- Seek & Destroy|9 7 4 7 1||G|
- The Unforgiven|7 7 5 5 1||R G|Couplets en Drive, refrains en clair.
- Sad But True|9 8 4 6 1|D|G|
- Whiskey in the Jar|8 6 5 6 1|Eb|G|
- Battery|10 7 3 8 1||G|
- Welcome Home (Sanitarium)|8 7 4 7 1||R G|Intro en canal clair.
Radiohead||alt|4 5 6 6 1|D R
- Creep|9 8 5 4 1||X R|Couplets en canal clair, refrain en Drive. Les coups secs se jouent cordes étouffées.|P
- Karma Police|1 5 5 5 5||R|
- Paranoid Android|7 6 6 6 1||X D|Début en canal clair.
- Street Spirit (Fade Out)|1 5 5 6 4||R|
- High and Dry|2 5 5 6 4||R|
- Fake Plastic Trees|1 5 5 6 5||R X|Drive sur la montée finale.
- Just|7 5 6 7 1||X M|
- No Surprises|1 4 5 7 4|?|R|
- My Iron Lung|8 5 6 7 1|?|X M|Riff en son clair.
- Weird Fishes / Arpeggi|1 5 5 6 4||R D|
Red Hot Chili Peppers|rhcp;red hot chilli peppers;red hot chili pepper;john frusciante|funk|2 5 6 7 5|O W
- Californication|2 10 6 6 5||O R|Drive léger pour le solo.|F
- Can't Stop|4 10 5 7 2||K O|Frappe franche, cordes inutiles étouffées.|F
- Scar Tissue|3 10 6 7 4||S K|Bottleneck pour les solos.|F
- Under the Bridge|1 5 7 7 5||R K|Aux doigts ou au médiator souple.|U
- Dani California|6 5 6 6 1||O|Couplets avec le volume de guitare baissé.|DC
- Otherside|3 5 6 6 5||O|
- Snow (Hey Oh)|2 4 6 7 4||K O|Drive au refrain.
- By the Way|5 4 6 7 1||O|Intro en canal clair.
- Give It Away|3 4 6 8 1||O|
- Soul to Squeeze|2 5 6 6 5||R W|
- Around the World|6 5 6 7 1||O X|Couplets en canal clair.
- Zephyr Song|2 5 6 6 4||P R|
AC/DC|acdc;ac dc;angus young|hard|5.5 4 6 7 1|O
- Back in Black|7 4 7 6 1||O|Moins de gain qu'on ne croit : attaque franchement.|P
- Thunderstruck|6 6 4 7 1||O|Intro en legato sur une corde.|P
- Highway to Hell|5 4 6 7 1||O|
- T.N.T.|5 4 6 7 1||O|
- You Shook Me All Night Long|5 4 6 7 1||O|
- Hells Bells|6 5 6 6 1||O|
- Whole Lotta Rosie|6 4 7 7 1||O|
- Dirty Deeds Done Dirt Cheap|5 4 6 7 1||O|
- It's a Long Way to the Top (If You Wanna Rock 'n' Roll)|5 4 7 6 1||O|
- Shoot to Thrill|6 4 6 7 1||O|
Lynyrd Skynyrd|lynyrd skynrd;lynard skynyrd;linyrd skynyrd|classique|3 5 6 7 2|O R
- Sweet Home Alabama|3 4 6 7 2||O|Très peu de saturation, les notes doivent claquer.
- Free Bird|2 5 6 7 5||S O R|Drive, gain vers 6 et micro chevalet pour le grand solo.|P
- Simple Man|3 6 5 6 5|Eb|R O|Arpèges en clair, Drive au refrain.
- Gimme Three Steps|4 5 6 6 1||O|
- Tuesday's Gone|2 5 6 6 5||S R|
Pink Floyd|pinkfloyd;david gilmour|classique|3 5 7 5 5|D R F
- Comfortably Numb|3 5 7 7 1||F D R|Pour le solo : Drive, gain vers 7, delay si possible.|PF
- Money|4 6 7 5 1||F D|Trémolo sur la rythmique.|P
- Wish You Were Here|1 5 5 6 5||R|Guitare acoustique à l'origine : reste en son très clair.
- Another Brick in the Wall, Pt. 2|1 4 6 7 4||K O|Solo : Drive léger, micro manche.
- Shine On You Crazy Diamond|2 5 6 6 4||R K D|
- Time|6 5 6 6 1||F D|Rythmique en canal clair.
- Breathe (In the Air)|2 5 6 5 5||V D R|
- Hey You|1 5 5 6 5||R|Première partie en accordage spécial (Nashville). En standard, le son est moins cristallin.
Queen|brian may|hard|6 4 8 6 4|P O
- Bohemian Rhapsody|6 4 8 6 4||O R|
- We Will Rock You|7 5 8 6 4||O|
- Crazy Little Thing Called Love|2 5 6 7 1||R|
- Another One Bites the Dust|1 4 5 7 4||L|
- Killer Queen|5 4 8 6 4||O D|
- Hammer to Fall|6 5 7 6 1||O|
- Fat Bottomed Girls|6 6 7 5 1|dD|O|
- Tie Your Mother Down|7 5 7 6 1||O|
- Don't Stop Me Now|6 4 8 6 4||O|
- I Want to Break Free|5 5 7 5 4||C|
Aerosmith|joe perry|hard|5 5 6 6 1|O H
- Walk This Way|6 6 4 4 1||O|Garde les notes courtes.|P
- I Don't Want to Miss a Thing|3 4 6 8 4||R||P
- Dream On|2 5 6 6 5||C R|Drive sur la fin.
- Sweet Emotion|5 5 6 6 1||H O|
- Cryin'|5 5 6 6 1||O R|
- Crazy|4 5 6 6 1||R|
- Love in an Elevator|7 5 6 6 1||O|
- Back in the Saddle|6 5 6 6 1||O|
Black Sabbath|sabbath;tony iommi|metal|7 6 7 5 1|O
- Iron Man|6 6 5 5 1||F O|Pour l'intro, essaie aussi le micro manche.|P
- Paranoid|7 5 7 6 1||O|
- War Pigs|7 6 7 5 1||O|
- N.I.B.|7 6 7 5 1||W O|
- Children of the Grave|7 7 6 5 1|Cs|O|
- Sweet Leaf|7 7 6 5 1|Cs|O|
- Heaven and Hell|7 5 7 6 1||O|
Eric Clapton|clapton;derek and the dominos;derek & the dominos|blues|5 5 7 5 5|R O
- Layla|6 5 7 6 1||O|
- Cocaine|5 5 7 5 1||O|
- Wonderful Tonight|2 5 6 5 4||R C|
- Tears in Heaven|1 5 5 5 5||R|Guitare nylon à l'origine : aux doigts, tonalité un peu baissée.
- Lay Down Sally|2 4 6 6 4||K|
- I Shot the Sheriff|2 5 6 5 4||R|
- Bad Love|7 5 7 6 1||O R|
Cream|jack bruce|blues|6 6 8 4 5|F W
- Sunshine of Your Love|7 6 8 4 5||F|Tonalité de la guitare presque fermée pour le solo.
- White Room|6 5 7 5 1||W F|
- Crossroads|6 5 7 6 1||O|
- Badge|4 5 6 5 5||V|
Green Day|greenday;billie joe armstrong|punk|7 5 7 6 1|X
- Basket Case|7 5 7 6 1|Eb|X|Tout en allers vers le bas, paume posée.
- American Idiot|7 6 6 6 1|Eb|X|
- Boulevard of Broken Dreams|6 6 5 6 1|c1|T R|Trémolo en intro, son clair pour les couplets.
- When I Come Around|6 5 7 6 1|Eb|X|
- Good Riddance (Time of Your Life)|1 5 5 6 5||R|Guitare acoustique à l'origine.
- Holiday|7 6 6 6 1|?|X|
- Wake Me Up When September Ends|6 6 5 6 1||X R|Intro en canal clair.
- Longview|7 5 7 6 1|Eb|X|
- 21 Guns|6 6 5 6 1||X R|Couplets en canal clair.
- Welcome to Paradise|7 5 7 6 1|Eb|X|
The Beatles|beatles;les beatles|classique|3 5 6 7 1|R K
- Day Tripper|3 6 6 7 1||O||P
- Come Together|3 6 6 5 5||R O|
- While My Guitar Gently Weeps|5 5 7 5 5||L R|
- Here Comes the Sun|1 4 5 7 4|c7|R|Guitare acoustique à l'origine.
- Let It Be|5 5 7 6 1||R O|Réglage du solo.
- Get Back|3 5 6 6 1||O|
- Something|2 5 7 5 5||R|
- Revolution|9 4 6 8 1||F|
- Ticket to Ride|2 4 6 7 1||K|
- I Want to Hold Your Hand|2 5 6 7 1||K|
- Blackbird|1 5 5 6 5||R|Aux doigts, son très clair.
- Helter Skelter|7 5 6 7 1||F|
- A Hard Day's Night|2 4 6 8 1||K|
- Twist and Shout|3 5 6 7 1||O|
- I Saw Her Standing There|3 5 6 7 1||R|
Guns N' Roses|guns n roses;guns and roses;gnr;guns'n roses;guns n' roses;guns roses;slash|hard|6 5 7 6 1|O D W
- Sweet Child O' Mine|5 4 6 8 5|Eb|D W|Intro au micro manche, solo final avec la wah.|P
- Welcome to the Jungle|7 4 6 6 1|Eb|D|Delay marqué sur l'intro.|P
- Paradise City|7 5 6 6 1|Eb|O|Intro en canal clair.
- November Rain|6 5 7 6 5|Eb|R D|Réglage des solos.
- Knockin' on Heaven's Door|5 5 6 6 5|Eb|C R|Arpèges en canal clair.
- Don't Cry|6 5 6 6 5|Eb|C R|Couplets en canal clair.
- Patience|1 5 5 6 5|Eb|R|
- Nightrain|7 5 6 6 1|Eb|O|
- Civil War|6 5 6 6 1|Eb|R|Couplets en canal clair.
The Cure|cure;robert smith|clair|2 5 5 7 4|C D R L
- Boys Don't Cry|1 4 5 7 2||R|
- Friday I'm in Love|2 5 5 7 4|?|C R|L'enregistrement est légèrement plus aigu que l'accordage standard.
- Just Like Heaven|2 5 5 7 1||C L D|
- A Forest|1 5 5 7 1||L D R|
- Lovesong|1 5 5 6 1||C R|
- Pictures of You|1 5 5 7 4||C D R|
- Lullaby|1 5 5 6 4||C R|
- Close to Me|1 4 5 6 4||R|
Scorpions|scorpion|hard|6 5 6 7 1|O R
- Rock You Like a Hurricane|6 6 6 8 1||O||P
- Still Loving You|7 5 6 6 1||R D C|Intro en canal clair, micro manche.
- Wind of Change|5 5 6 6 1||C R|Couplets en canal clair.
- No One Like You|7 5 6 7 1||O D|
- Send Me an Angel|2 5 5 6 4||C R|
- Big City Nights|6 5 6 7 1||O|
- Holiday|1 5 5 6 5||R|
Van Halen|eddie van halen|hard|8 5 6 6 1|P D L
- Eruption|9 5 6 6 1|Eb|P D|
- Panama|8 5 6 6 1|Eb|P|
- Ain't Talkin' 'Bout Love|8 5 6 6 1|Eb|L|
- Jump|7 5 6 6 1|?|D R|Morceau porté par le synthé : réglage du solo.
- You Really Got Me|8 5 6 6 1|Eb|P|
- Unchained|8 6 6 6 1|dCs|L|
- Hot for Teacher|8 5 6 6 1|Eb|P|
- Runnin' with the Devil|7 5 6 6 1|Eb|R|
Måneskin|maneskin;thomas raggi|alt|7 6 6 6 1|X W
- Zitti e buoni|7 6 6 6 1|?|X|
- Beggin'|4 5 6 6 4|?|W O|
- I Wanna Be Your Slave|7 6 6 6 1|?|F|
- Supermodel|5 5 6 6 1|?|O|
- The Loneliest|6 5 6 6 5|?|R D|Couplets en canal clair.
- Honey (Are U Coming?)|6 5 6 6 1|?|O|
- Gossip|6 5 6 6 1|?|O W|
Linkin Park|linkinpark;brad delson|metal|8 7 4 6 1|G D
- One Step Closer|10 7 3 6 1|?|O G|Joué plus bas que le standard, en drop.|L1
- Numb|6 6 5 6 1|dCs|X D|Accordage indiqué par MusicStrive pour la plupart des titres de Meteora.|L2
- In the End|8 6 5 6 1|dCs|X D|Harmoniques de l'intro en canal clair. Accordage indiqué par MusicStrive.
- Faint|9 7 4 7 1|dCs|G|Accordage indiqué par MusicStrive.
- Crawling|8 7 4 6 1|dCs|G D|Couplets en canal clair. Accordage indiqué par MusicStrive.
- Papercut|9 7 4 7 1|dCs|G|Accordage indiqué par MusicStrive.
- Somewhere I Belong|8 7 4 6 1|dCs|G D|Accordage indiqué par MusicStrive.
- Breaking the Habit|4 5 5 6 4|?|D R|
- What I've Done|7 6 5 6 1|?|X|
- Bleed It Out|7 6 5 6 1|?|X|
- The Emptiness Machine|8 6 5 6 1|?|G|
Santana|carlos santana|blues|7 5 8 5 1|R W
- Smooth|7 5 8 5 1||R O|Micro manche pour les phrases douces.
- Black Magic Woman|5 5 8 5 5||R|
- Oye Como Va|6 5 8 5 1||R|
- Europa|6 5 8 4 5||R D|
- Samba Pa Ti|4 5 8 5 5||R|
- Maria Maria|3 5 7 5 5||R|
- Corazón Espinado|7 5 8 5 1|?|R|
Iron Maiden|ironmaiden;iron maidens|metal|7 5 6 7 1|O D
- The Trooper|5 5 7 8 1||O||P
- Run to the Hills|8 7 3 7 1||O||PH
- Fear of the Dark|7 5 6 6 1||C R|Intro en canal clair.
- The Number of the Beast|7 5 6 7 1||O|
- Hallowed Be Thy Name|7 5 6 6 1||O R|
- Wasted Years|7 5 6 7 1||D|
- Aces High|7 5 6 7 1||O|
- 2 Minutes to Midnight|7 5 6 7 1||O|
Oasis|noel gallagher|alt|6 5 7 6 1|O D
- Wonderwall|1 5 5 7 4|c2|R|Guitare acoustique à l'origine.
- Don't Look Back in Anger|6 5 7 6 1||O R|
- Champagne Supernova|6 5 7 6 1||O D|Intro en canal clair.
- Live Forever|6 5 7 6 1||O|
- Supersonic|7 6 7 6 1||O|
- Cigarettes & Alcohol|7 5 7 6 1||O|
- Rock 'n' Roll Star|7 6 7 6 1||O D|
- Some Might Say|7 6 7 6 1||O|
Sting||clair|1 5 5 5 5|C R
- Shape of My Heart|1 5 5 5 5||R|Guitare nylon à l'origine : aux doigts.
- Englishman in New York|1 5 5 5 5||R|
- Fields of Gold|1 5 5 5 5||R|
- Fragile|1 5 5 4 5||R|
The Police|police;andy summers|clair|2 5 5 7 2|C L D K
- Message in a Bottle|3 5 6 6 2||C L||P
- Every Breath You Take|1 5 5 6 5||C K|Paume légèrement posée sur les cordes.
- Roxanne|2 5 6 6 2||C|
- Walking on the Moon|1 5 5 7 2||C D|
- So Lonely|3 5 6 6 2||C|
- Don't Stand So Close to Me|2 5 5 6 2||C D|
The Rolling Stones|rolling stones;les rolling stones;stones;rolling stone;keith richards|classique|4 5 6 7 2|O
- (I Can't Get No) Satisfaction|3 6 6 4 1||F|La fuzz fait tout le son du riff.|P
- Start Me Up|4 5 6 7 1|OG|O R|Joué sans la corde de Mi grave.
- Brown Sugar|4 5 6 7 1|OG|O|Joué sans la corde de Mi grave.
- Honky Tonk Women|4 5 6 7 1|OG|O|Joué sans la corde de Mi grave.
- Paint It Black|2 5 6 6 1||R|
- Angie|1 5 5 6 5||R|Guitare acoustique à l'origine.
- Gimme Shelter|4 5 6 6 2|?|T O|
- Sympathy for the Devil|7 4 7 8 1||F|Réglage du solo.
- Jumpin' Jack Flash|5 5 7 6 1|?|O|
- Miss You|2 5 6 6 4||P|
Deep Purple|ritchie blackmore|hard|6 5 7 6 1|O R
- Smoke on the Water|6 7 6 7 1||O|Riff joué en quartes, cordes pincées aux doigts.|P
- Highway Star|7 5 7 6 1||O|
- Black Night|6 5 7 6 1||O|
- Child in Time|7 5 7 6 1||O R|
Jimi Hendrix|hendrix;the jimi hendrix experience;jimmy hendrix;jimi hendrix experience|blues|6 5 6 6 5|F W V
- All Along the Watchtower|5 5 6 4 5|Eb|F W D||P
- Purple Haze|7 5 6 6 1|Eb|F|
- Hey Joe|4 5 6 6 5||F|
- Little Wing|3 5 6 6 5|Eb|V R|
- Voodoo Child (Slight Return)|7 5 6 6 5|Eb|W F|
- Foxy Lady|7 5 6 6 1|Eb|F|
The Eagles|eagles|classique|3 5 6 6 1|R O
- Hotel California|5 5 6 6 1|?|R C|Capodastre case 7 pour l'intro, sans capo pour le solo.
- Lyin' Eyes|2 4 5 7 4||K R||P
- Take It Easy|2 4 5 7 4||K|
- Life in the Fast Lane|5 5 6 6 1||O L|
Foo Fighters|dave grohl|alt|7 6 5 6 1|X
- Everlong|8 7 5 4 1|dD|X||P
- The Pretender|8 6 5 6 1||X|Intro en canal clair.
- Best of You|7 6 5 6 1||X|
- Learn to Fly|6 5 6 6 1||X|
The Cranberries|cranberries|alt|5 5 5 6 4|C R X
- Zombie|8 9 4 3 1||X C|Couplets en canal clair.|P
- Linger|1 5 5 6 4||C R|
- Dreams|2 5 5 7 4||C R|
Blink-182|blink 182;blink182|punk|7 6 5 7 1|X
- All the Small Things|7 7 4 7 1||X||P
- What's My Age Again?|6 6 4 7 1||X|Intro en canal clair.|P
- I Miss You|1 5 5 6 4||R|
Blur||alt|6 5 6 6 1|X
- Song 2|8 8 3 2 1||X|Riff d'intro en canal clair.|P
Bryan Adams||classique|5 5 6 6 1|R O
- Summer of '69|6 4 6 6 1||O||P
Coldplay||clair|2 5 5 7 4|D R
- Don't Panic|1 5 5 7 4||R||P
- Yellow|6 5 6 6 1|?|X R|Accordage particulier sur l'original.
- The Scientist|1 5 5 5 5||R|
- Fix You|5 5 6 6 1||D R|Réglage de la montée finale.
Franz Ferdinand||alt|4 5 5 7 2|O
- Take Me Out|5 5 4 7 2||O||P
Ozzy Osbourne|ozzy;randy rhoads|metal|8 6 5 6 1|O C
- Crazy Train|7 8 4 5 1||O C||P
Survivor||hard|6 6 5 7 1|O
- Eye of the Tiger|7 7 5 7 1||O|Étouffe bien les cordes entre les accords.|P
Billy Idol||hard|5 4 6 7 1|D O
- White Wedding|5 3 6 8 1||D O||P
Imagine Dragons||alt|4 5 6 6 1|R D
- Radioactive|3 4 7 7 1||R D||P
Maroon 5||funk|2 5 5 6 4|K R
- This Love|4 6 5 5 4||K O||P
Paramore||punk|7 5 6 6 1|X
- Misery Business|7 5 7 5 1|?|X||P
Avril Lavigne||punk|6 5 6 6 1|X
- Sk8er Boi|4 4 6 7 1|?|X||P
Sum 41||punk|7 6 5 7 1|X
- In Too Deep|7 6 4 7 1|?|X||P
Wheatus||alt|7 6 5 6 1|X
- Teenage Dirtbag|7 8 4 6 1|?|X|Couplets en canal clair.|P
Muse|matthew bellamy;matt bellamy|alt|8 6 6 6 1|F M D
- Plug In Baby|8 6 6 6 1||F|
- Hysteria|7 6 6 6 1||F|
- Supermassive Black Hole|7 6 6 6 1||F|
- Knights of Cydonia|7 6 6 6 1||F D|
Arctic Monkeys|alex turner|alt|5 5 6 6 1|O R
- Do I Wanna Know?|6 6 6 5 1||F R|
- R U Mine?|7 6 6 6 1||F|
- I Bet You Look Good on the Dancefloor|6 5 6 7 1||O|
- 505|2 5 6 5 5||R T|
The White Stripes|white stripes;jack white|alt|7 6 6 6 1|F M
- Seven Nation Army|7 6 6 5 1||M F S|Riff d'origine sur guitare avec pitch une octave plus bas.
- Fell in Love with a Girl|7 5 6 7 1||F|
Rage Against the Machine|ratm;tom morello|metal|7 6 7 6 1|W M
- Killing in the Name|7 6 7 6 1|dD|M W|
- Bulls on Parade|7 6 7 6 1|?|W|
System of a Down|soad;daron malakian|metal|9 7 5 6 1|G
- Chop Suey!|8 7 5 6 1|dC|G|Intro en canal clair.
- Toxicity|8 7 5 6 1|dC|G|Couplets en canal clair.
- Aerials|8 7 5 6 1|dC|G D|
Pearl Jam|mike mccready|alt|6 5 6 6 1|O W
- Alive|6 5 6 6 1||O W|
- Black|3 5 6 6 5||R|
- Even Flow|6 5 6 6 1|?|O W|
Soundgarden|chris cornell|alt|7 6 6 5 1|X
- Black Hole Sun|7 6 6 5 1|dD|V X|Couplets en canal clair.
U2|the edge|clair|3 4 6 7 1|D R
- With or Without You|3 4 6 7 1||D|Delay calé sur le tempo.
- Where the Streets Have No Name|3 4 6 7 1||D|Delay en croches pointées, indispensable au motif.
- Sunday Bloody Sunday|4 4 6 7 1|?|D|
ZZ Top|billy gibbons|blues|6 5 7 5 1|O
- La Grange|5 5 7 5 1||O|Intro micro manche, volume de guitare baissé.
- Sharp Dressed Man|7 6 7 5 1||O|
Stevie Ray Vaughan|srv;stevie ray vaughan & double trouble;stevie ray vaughan and double trouble|blues|4 6 6 6 5|O R
- Pride and Joy|4 6 6 6 5|Eb|O|
- Texas Flood|4 6 6 6 5|Eb|O R|
Téléphone|telephone;jean-louis aubert;louis bertignac|classique|5 5 6 6 1|O
- Cendrillon|2 5 5 6 5||C R|Drive sur la partie électrique.
- Ça (c'est vraiment toi)|5 5 6 7 1||O|
- Un autre monde|5 5 6 6 1||C O|
- New York avec toi|5 5 6 7 1||O|
Indochine|nicola sirkis|clair|5 5 5 7 1|C D
- L'Aventurier|4 5 5 7 1|?|C R|
- J'ai demandé à la lune|2 5 5 6 4|?|C R|
Noir Désir|noir desir|alt|6 5 6 6 1|O D
- Le vent nous portera|1 5 5 6 5|?|R|
- L'homme pressé|7 6 6 6 1|?|X|
Trust||hard|6 5 6 7 1|O
- Antisocial|7 5 6 7 1||O|
Louise Attaque||folk|1 5 5 6 4|R
Creedence Clearwater Revival|creedence;ccr;john fogerty|classique|4 5 6 6 1|T R
- Fortunate Son|5 5 6 6 1|?|O|
- Bad Moon Rising|3 5 6 7 2|?|R|
- Have You Ever Seen the Rain|1 5 5 6 5||R|
Chuck Berry||classique|4 4 6 7 1|R
- Johnny B. Goode|4 4 6 7 1||R|
B.B. King|bb king;b b king|blues|4 5 7 5 5|R
- The Thrill Is Gone|3 5 7 5 5||R|
Gary Moore||blues|7 5 7 6 5|R D O
- Still Got the Blues|7 5 7 6 5||R D|
- Parisienne Walkways|7 5 7 5 5||R D|
Bon Jovi|richie sambora|hard|7 5 6 6 1|O H
- Livin' on a Prayer|7 5 6 6 1||H O|
- You Give Love a Bad Name|7 5 6 6 1||O|
- Wanted Dead or Alive|2 5 5 7 4|?|C|
The Who|pete townshend|classique|5 5 6 6 1|O
- Baba O'Riley|5 5 6 6 1||O|
Kiss||hard|6 5 6 6 1|O
- I Was Made for Lovin' You|6 5 6 6 1|?|O|
- Rock and Roll All Nite|6 5 6 6 1|?|O|
Motörhead|motorhead|hard|7 5 7 6 1|O
- Ace of Spades|7 5 7 6 1|?|O|
Megadeth||metal|9 6 4 7 1|G
- Symphony of Destruction|8 6 5 7 1||G|
Pantera|dimebag darrell|metal|9 7 3 8 1|G W
- Walk|9 7 3 8 1|?|G|
Rammstein||metal|9 7 5 6 1|G
- Du hast|9 7 5 6 1|?|G|
Slipknot||metal|10 7 4 7 1|G
Slayer||metal|9 6 4 8 1|G
Korn||metal|8 8 3 7 1|G
Gojira||metal|9 6 6 6 1|G
Avenged Sevenfold|a7x|metal|9 6 5 7 1|G D
The Offspring|offspring|punk|7 5 6 7 1|X
- Self Esteem|7 6 6 6 1||X|
- The Kids Aren't Alright|7 5 6 7 1||X|
Ramones|the ramones|punk|7 4 7 7 1|X
- Blitzkrieg Bop|7 4 7 7 1||X|
The Clash|clash|punk|5 4 6 7 1|O
- Should I Stay or Should I Go|5 4 6 7 1||O|
Weezer||alt|7 6 6 5 1|X
The Strokes|strokes|alt|4 4 7 6 1|O
- Last Nite|4 4 7 6 1||O|
- Reptilia|5 4 7 6 1||O|
The Black Keys|black keys;dan auerbach|blues|7 6 6 5 1|F
- Lonely Boy|7 6 6 5 1|?|F M|
Kings of Leon||alt|4 5 6 7 1|D R
- Sex on Fire|4 5 6 7 1||D R|
Joe Satriani|satriani|hard|7 5 7 6 1|D W
John Mayer||blues|3 6 5 6 4|O R
- Gravity|2 6 5 5 5||R O|
Bob Marley|bob marley & the wailers;bob marley and the wailers|reggae|1 6 5 4 5|R W
- No Woman, No Cry|1 6 5 5 5||R|
Nile Rodgers|chic|funk|1 4 5 7 5|K
Daft Punk||funk|1 4 5 7 5|K
- Get Lucky|1 4 5 7 5||K|
Dick Dale||clair|3 4 5 9 1|R
The Shadows|shadows;hank marvin|clair|1 5 5 8 1|D R
- Apache|1 5 5 8 1||D R|
Chris Isaak||clair|1 5 5 6 5|R T
- Wicked Game|1 5 5 6 5||R T|
`;
