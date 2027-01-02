/**
 * Textos de cada pantalla de la campaña, por identificador: título, pista, botón «siguiente» y lo que dice el animal en las persecuciones.
 * Los datos de `levels.ts` no llevan texto: lo leen de aquí con su identificador (`pantallas.1-2.titulo.rotulo`).
 * Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla).
 */

export const pantallas = {
  "1-1": {
    titulo: { rotulo: "SENDERO", juntos: "El sendero de las manzanas" },
    pista: { rotulo: "{pictograma:caja} SALTA Y ABRE", juntos: "Aprende a saltar y descubre la caja con huella." },
  },
  "1-2": {
    titulo: { rotulo: "FIESTA", juntos: "La gran fiesta de las copas" },
    pista: { rotulo: "{pictograma:lana} SIGUE LA LANA", juntos: "¡Un escarabajo se ha llevado el ovillo! Síguelo por el huerto." },
    habla: {
      parada1: { rotulo: "¡JI, JI!" },
      parada2: { rotulo: "¡POR AQUI!" },
      parada3: { rotulo: "¡SALTA EL HUECO!" },
      parada4: { rotulo: "¡ARRIBA!" },
      parada5: { rotulo: "¡BOTA EN EL MUELLE!" },
      parada6: { rotulo: "¡QUE ALTO!" },
      parada7: { rotulo: "¡CASI, CASI!" },
      parada8: { rotulo: "¡NO HAY SALIDA!" },
    },
  },
  "1-3": {
    titulo: { rotulo: "FORTALEZA", juntos: "La fortaleza de las raíces" },
    pista: { rotulo: "{pictograma:salta} TRES SALTOS", juntos: "Un camino largo con tres saltos antes del duelo del Rey Zarzal." },
  },
  "2-1": {
    titulo: { rotulo: "BIGOTES", juntos: "El bosque de los bigotes" },
    pista: { rotulo: "{pictograma:pegatina} SIGUE LAS LUCES", juntos: "Las luciérnagas marcan un camino algo más largo." },
  },
  "2-2": {
    titulo: { rotulo: "GRUTA", juntos: "La gruta de los murciélagos" },
    pista: { rotulo: "{pictograma:caja} ABRE LAS PUERTAS", juntos: "Abre las puertas de cristal. En la niebla, las repisas casi no se ven." },
  },
  "2-3": {
    titulo: { rotulo: "CUEVA", juntos: "El corazón de la cueva" },
    pista: { rotulo: "{pictograma:lava} BUSCA LA SALIDA", juntos: "Busca la salida entre la lava y reta a la Condesa Niebla." },
  },
  "3-1": {
    titulo: { rotulo: "PINAR", juntos: "El pinar de las huellas" },
    pista: { rotulo: "PASA CON ZZZ", juntos: "Los lobos duermen: pasa al ver ZZZ. ¡Avisan antes de despertar!" },
  },
  "3-2": {
    titulo: { rotulo: "LOBOS", juntos: "El corazón del bosque de los lobos" },
    pista: { rotulo: "{pictograma:gato} BUSCA 3 GATITOS", juntos: "¡Tres gatitos perdidos! Búscalos en el árbol y en el túnel sin despertar a los lobos." },
  },
  "3-3": {
    titulo: { rotulo: "GUARIDA", juntos: "La guarida del Gran Lobo" },
    pista: { rotulo: "PASA SIN RUIDO", juntos: "Pasa junto a los lobos dormidos y salta hasta el Gran Lobo." },
  },
  "A-1": {
    titulo: { rotulo: "PERLA", juntos: "La laguna de Perla" },
    pista: { rotulo: "{pictograma:salta} NADA ARRIBA", juntos: "Toca SALTAR para nadar hacia arriba. Suelta para bajar despacito." },
  },
  "A-2": {
    titulo: { rotulo: "ERIZOS", juntos: "El jardín de los erizos" },
    pista: { rotulo: "{pictograma:erizo} ¡OJO, ERIZOS!", juntos: "Nada entre los corales o camina por la arena. ¡Cuidado con los erizos!" },
  },
  "A-3": {
    titulo: { rotulo: "PALACIO", juntos: "El palacio de Don Aleta" },
    pista: { rotulo: "{pictograma:meta} CRUZA LAS GRUTAS", juntos: "Cruza las grutas del arrecife y conoce al guardián del mar." },
    siguiente: { juntos: "Seguir con los jabalíes" },
  },
  "4-1": {
    titulo: { rotulo: "BELLOTAS", juntos: "Las copas de las bellotas" },
    pista: { rotulo: "{pictograma:salta} SUBE POR ARRIBA", juntos: "Arriba hay un camino seguro; abajo, manzanas entre los jabalíes." },
  },
  "4-2": {
    titulo: { rotulo: "COPAS", juntos: "El gran árbol de las copas" },
    pista: { rotulo: "{pictograma:salta} SUBE A LO ALTO", juntos: "¡Sube por las copas hasta lo más alto! Los jabalíes pasean por las ramas." },
  },
  "4-3": {
    titulo: { rotulo: "JABALI", juntos: "La fortaleza del Gran Jabalí" },
    pista: { rotulo: "{pictograma:enredadera} BUSCA LA ENREDADERA", juntos: "Busca la gran plataforma de madera para alcanzar la enredadera secreta." },
  },
  "5-1": {
    titulo: { rotulo: "FLOTA", juntos: "La flota de las nubes" },
    pista: { rotulo: "{pictograma:nube} SALTA ENTRE BARCOS", juntos: "Salta entre barcos voladores y vigila a los primeros piratas." },
  },
  "5-2": {
    titulo: { rotulo: "VELAS", juntos: "El baile de las velas" },
    pista: { rotulo: "{pictograma:lana} SIGUE AL LORO", juntos: "¡Un loro se ha llevado el ovillo! Síguelo de barco en barco." },
    habla: {
      parada1: { rotulo: "¡CRA, CRA!" },
      parada2: { rotulo: "¡AL OTRO BARCO!" },
      parada3: { rotulo: "¡VUELA, VUELA!" },
      parada4: { rotulo: "¡CUIDADO, PIRATA!" },
      parada5: { rotulo: "¡POR LA TABLA!" },
      parada6: { rotulo: "¡QUE VIENTO!" },
      parada7: { rotulo: "¡CASI, CASI!" },
      parada8: { rotulo: "¡QUE LEJOS!" },
      parada9: { rotulo: "¡NO HAY SALIDA!" },
    },
  },
  "5-3": {
    titulo: { rotulo: "TORMENTA", juntos: "La tormenta del Capitán Celeste" },
    pista: { rotulo: "{pictograma:reto} RETO DEL CAPITAN", juntos: "Cruza la gran flota, salta los cañonazos y reta al capitán pirata." },
  },
  "6-1": {
    titulo: { rotulo: "PUERTAS", juntos: "Las puertas del castillo" },
    pista: { rotulo: "{pictograma:perrito} PASA POR ARRIBA", juntos: "Los perritos de cobre avisan antes de morder. ¡Busca el camino de arriba!" },
  },
  "6-2": {
    titulo: { rotulo: "TORRES", juntos: "El laberinto de las torres" },
    pista: { rotulo: "{pictograma:caja} ABRE LAS PUERTAS", juntos: "Abre las puertas de las torres. Los perritos avisan: ¡pasa por arriba!" },
  },
  "6-3": {
    titulo: { rotulo: "SALON", juntos: "El salón del Conde Vampiro" },
    pista: { rotulo: "¡OJO, PINCHOS!", juntos: "Una última ruta entre fantasmas, pinchos y pasadizos." },
    siguiente: { juntos: "Viajar a la isla de los dinosaurios" },
  },
  "9-1": {
    titulo: { rotulo: "COSTA", juntos: "La costa de las huellas" },
    pista: { rotulo: "{pictograma:agua} SALTA EL AGUA", juntos: "Salta sobre el agua y conoce a los pequeños t-rex de la isla." },
  },
  "9-2": {
    titulo: { rotulo: "TERODACTILOS", juntos: "El vuelo de los terodáctilos" },
    pista: { rotulo: "{pictograma:gato} BUSCA 3 GATITOS", juntos: "¡Tres gatitos se han perdido en la isla! Búscalos en los acantilados y la laguna." },
  },
  "9-3": {
    titulo: { rotulo: "NIDO", juntos: "El nido de la Reina Tricera" },
    pista: { rotulo: "{pictograma:reto} RETO FINAL", juntos: "Cruza la gran isla y juega con su guardiana de tres cuernos." },
    siguiente: { juntos: "Viajar al volcán de los dragones" },
  },
  "10-1": {
    titulo: { rotulo: "LADERAS", juntos: "Las laderas humeantes" },
    pista: { rotulo: "{pictograma:lava} MIRA LA LAVA", juntos: "Observa el ritmo de los chorros de lava y salta cuando bajen." },
  },
  "10-2": {
    titulo: { rotulo: "CHIMENEA", juntos: "La chimenea del volcán" },
    pista: { rotulo: "{pictograma:salta} SUBE CON LA LAVA", juntos: "Sube por la chimenea: los chorros de lava suben y bajan al compás." },
  },
  "10-3": {
    titulo: { rotulo: "VOLCAN", juntos: "El corazón del volcán" },
    pista: { rotulo: "{pictograma:reto} RETO DE DRAGONA", juntos: "Llega hasta Dragona Rubí y demuéstrale lo valiente que eres." },
    siguiente: { juntos: "Bajar al valle de los gigantes" },
  },
  "11-1": {
    titulo: { rotulo: "FLORES", juntos: "El sendero de las flores gigantes" },
    pista: { rotulo: "{pictograma:flor} PASA CUANDO ABRE", juntos: "La flor abierta es un puente. Si avisa, ¡salta! También hay gotas de rocío." },
  },
  "11-2": {
    titulo: { rotulo: "GOTAS", juntos: "El jardín de las gotas" },
    pista: { rotulo: "{pictograma:lana} SIGUE A LA ABEJA", juntos: "¡Una abeja se ha llevado el ovillo! Síguela por las flores." },
    habla: {
      parada1: { rotulo: "¡BZZ!" },
      parada2: { rotulo: "¡VEN, VEN!" },
      parada3: { rotulo: "¡SALTA EL AGUA!" },
      parada4: { rotulo: "¡POR LA FLOR!" },
      parada5: { rotulo: "¡BOTA EN EL ROCIO!" },
      parada6: { rotulo: "¡QUE ALTO VUELO!" },
      parada7: { rotulo: "¡OTRA FLOR!" },
      parada8: { rotulo: "¡CASI, CASI!" },
      parada9: { rotulo: "¡NO HAY SALIDA!" },
    },
  },
  "11-3": {
    titulo: { rotulo: "COLMENA", juntos: "La colmena de Melisa" },
    pista: { rotulo: "{pictograma:reto} BUSCA A MELISA", juntos: "Flores y gotas te ayudan. Salta cuando la flor avise y busca a Melisa." },
    siguiente: { juntos: "Subir a la montaña de hielo" },
  },
  "12-1": {
    titulo: { rotulo: "NIEVE", juntos: "La senda de la nieve" },
    pista: { rotulo: "{pictograma:hielo} ¡OJO, RESBALA!", juntos: "El hielo resbala y las ráfagas empujan: avanza mirando el viento." },
  },
  "12-2": {
    titulo: { rotulo: "CUEVAS", juntos: "Las cuevas de hielo" },
    pista: { rotulo: "{pictograma:caja} EMPUJA LAS CAJAS", juntos: "Empuja los cajones: en el hielo resbalan hasta chocar." },
  },
  "12-3": {
    titulo: { rotulo: "AURORA", juntos: "La cima de la aurora" },
    pista: { rotulo: "{pictograma:reto} RETO DE OSA", juntos: "Domina el hielo y el viento para llegar hasta la gran Osa Boreal." },
    siguiente: { juntos: "Seguir a Papá Noel" },
  },
  "13-1": {
    titulo: { rotulo: "REGALOS", juntos: "El camino de los regalos" },
    pista: { rotulo: "{pictograma:regalo} SALTA EN EL REGALO", juntos: "¡Salta sobre el regalo saltarín para subir hasta los pinos!" },
  },
  "13-2": {
    titulo: { rotulo: "ARBOL", juntos: "El gran árbol de la fábrica" },
    pista: { rotulo: "{pictograma:estrella} SUBE A LA ESTRELLA", juntos: "¡Sube hasta la estrella! Las cintas te llevan y los regalos saltarines te impulsan." },
  },
  "13-3": {
    titulo: { rotulo: "ALMACEN", juntos: "El almacén de regalos" },
    pista: { rotulo: "{pictograma:reto} VE A PAPA NOEL", juntos: "¡Combina las cintas y el regalo saltarín para llegar hasta Papá Noel!" },
    siguiente: { juntos: "Seguir hacia el desierto" },
  },
  "14-1": {
    titulo: { rotulo: "DUNAS", juntos: "Las dunas que cantan" },
    pista: { rotulo: "{pictograma:aire} ENTRA EN EL GEISER", juntos: "Entra en el géiser de arena para subir. Los remolinos empujan despacito." },
  },
  "14-2": {
    titulo: { rotulo: "OASIS", juntos: "El oasis de los espejos" },
    pista: { rotulo: "{pictograma:gato} BUSCA 3 GATITOS", juntos: "¡Tres gatitos se han perdido en el oasis! Búscalos arriba, abajo y lejos." },
  },
  "14-3": {
    titulo: { rotulo: "RUINAS", juntos: "Las ruinas de Siroco" },
    pista: { rotulo: "{pictograma:reto} RETO DE SIROCO", juntos: "Cruza las columnas de arena y visita al guardián del desierto." },
    siguiente: { juntos: "Subir al tren" },
  },
  "15-1": {
    titulo: { rotulo: "ANDEN", juntos: "El andén de las maletas" },
    pista: { rotulo: "{pictograma:tren} CAMINA SOBRE EL TREN", juntos: "Monta en los techos largos del tren: puedes caminar o dejar que te lleven." },
  },
  "15-2": {
    titulo: { rotulo: "PUENTE", juntos: "El puente del silbido" },
    pista: { rotulo: "{pictograma:lana} SIGUE AL RATON", juntos: "¡El ratón de cuerda se ha llevado el ovillo! Síguelo por los vagones." },
    habla: {
      parada1: { rotulo: "¡CRIC, CRIC!" },
      parada2: { rotulo: "¡AL TREN!" },
      parada3: { rotulo: "¡SUBE AL VAGON!" },
      parada4: { rotulo: "¡CUIDADO, VAPOR!" },
      parada5: { rotulo: "¡LA CINTA ME LLEVA!" },
      parada6: { rotulo: "¡QUE ALTO!" },
      parada7: { rotulo: "¡CASI, CASI!" },
      parada8: { rotulo: "¡YA NO CORRO!" },
      parada9: { rotulo: "¡NO HAY SALIDA!" },
    },
  },
  "15-3": {
    titulo: { rotulo: "LOCOMOTORA", juntos: "La locomotora de Don Silbato" },
    pista: { rotulo: "{pictograma:reto} RETO DE SILBATO", juntos: "Combina los vagones y el vapor para llegar hasta el maquinista." },
    siguiente: { juntos: "Seguir la melodía" },
  },
  "16-1": {
    titulo: { rotulo: "TAMBORES", juntos: "El jardín de los tambores" },
    pista: { rotulo: "{pictograma:musica} SIGUE LA MUSICA", juntos: "Empieza con un paseo tranquilo y cruza los puentes siguiendo la música." },
  },
  "16-2": {
    titulo: { rotulo: "CAMPANAS", juntos: "El bosque de las campanas" },
    pista: { rotulo: "{pictograma:musica} SALTA CON LA LUZ", juntos: "Las plataformas cambian de color al compás: salta cuando se enciendan." },
  },
  "16-3": {
    titulo: { rotulo: "TEATRO", juntos: "El gran teatro de Armonía" },
    pista: { rotulo: "{pictograma:reto} SALUDA A ARMONIA", juntos: "Sigue la música entre los tambores y llega al gran escenario para saludar a Armonía." },
    siguiente: { juntos: "Subir al Reino Celeste" },
  },
  "17-1": {
    titulo: { rotulo: "AMANECER", juntos: "Las nubes del amanecer" },
    pista: { rotulo: "{pictograma:nube} SUBE DE NUBE", juntos: "Sube de nube en nube o tira de la palanca para tomar el ascensor." },
  },
  "17-2": {
    titulo: { rotulo: "ESCALERA", juntos: "La escalera del cielo" },
    pista: { rotulo: "{pictograma:salta} SIGUE EL CENTRO", juntos: "El camino sigue por el centro. La palanca abre un camino más fácil en ascensor." },
  },
  "17-3": {
    titulo: { rotulo: "ESTRELLAS", juntos: "La puerta de las estrellas" },
    pista: { rotulo: "{pictograma:estrella} ALCANZA LA LUNA", juntos: "Alcanza la luna o tira de la palanca para subir en ascensor y conocer a Aurora Celeste." },
    siguiente: { juntos: "Entrar en el Taller de las Pociones" },
  },
  "18-1": {
    titulo: { rotulo: "CALDEROS", juntos: "Los primeros calderos" },
    pista: { rotulo: "{pictograma:sala} TOCA EL CALDERO", juntos: "Toca un caldero y Noa se transforma: la ratoncita cabe por los agujeros y la abeja planea si mantienes el salto." },
  },
  "18-2": {
    titulo: { rotulo: "HIELO Y FUEGO", juntos: "La sala del hielo y la sala del fuego" },
    pista: { rotulo: "{pictograma:hielo} EMPUJA Y SOPLA", juntos: "La pingüina se desliza y empuja el hielo. La dragoncita sopla fuego y lo derrite." },
  },
  "18-3": {
    titulo: { rotulo: "SUBE Y BAJA", juntos: "La escalera de los calderos" },
    pista: { rotulo: "{pictograma:busca} MIRA ARRIBA", juntos: "Mira la sala entera antes de empezar: a veces el caldero que hace falta está arriba." },
  },
  "18-4": {
    titulo: { rotulo: "IDA Y VUELTA", juntos: "Ir y volver" },
    pista: { rotulo: "{pictograma:camina} VUELVE ATRAS", juntos: "Primero hay que ir a un lado y luego volver al otro con otra forma." },
  },
  "18-5": {
    titulo: { rotulo: "CHIMENEA", juntos: "La gran chimenea" },
    pista: { rotulo: "{pictograma:salta} SUBE Y DISPARA", juntos: "Enciende la antorcha desde lejos y aparecerá una repisa para seguir subiendo." },
  },
  "18-6": {
    titulo: { rotulo: "EL TALLER", juntos: "El taller entero" },
    pista: { rotulo: "{pictograma:reto} BUSCA AL MAGO", juntos: "Usa las cuatro formas para abrir la puerta. Detrás espera el Mago Puf." },
  },
  "18-7": {
    titulo: { rotulo: "POMPAS", juntos: "Las columnas de pompas" },
    pista: { rotulo: "{pictograma:aire} FLOTA Y SUBE", juntos: "La ratoncita no pesa nada: si entra en las pompas, la suben hasta arriba." },
  },
  "18-8": {
    titulo: { rotulo: "POMPAS Y FUEGO", juntos: "Las pompas que se encienden" },
    pista: { rotulo: "{pictograma:busca} ENCIENDE EL FUEGO", juntos: "Al encender la antorcha desde lejos salen pompas. Luego busca a la ratoncita detrás del hielo." },
  },
  "18-9": {
    titulo: { rotulo: "LA CIMA", juntos: "La cima de la torre" },
    pista: { rotulo: "{pictograma:reto} LAS CUATRO FORMAS", juntos: "Cada forma abre el camino de la siguiente. Mira la torre entera antes de empezar. Detrás de la puerta espera otra vez el Mago Puf." },
  },
  "18-10": {
    titulo: { rotulo: "BANDEJAS", juntos: "Las bandejas voladoras" },
    pista: { rotulo: "{pictograma:salta} SUBE A LA BANDEJA", juntos: "La bandeja con alas va y viene y lleva a cualquiera. Por el túnel solo pasa quien cabe." },
  },
  "18-11": {
    titulo: { rotulo: "EL HIELO MAGICO", juntos: "El hielo que enciende la bandeja" },
    pista: { rotulo: "{pictograma:hielo} EMPUJA EL HIELO", juntos: "Derrite el muro, ve a por la pingüina y vuelve a empujar el hielo: entonces sale la bandeja." },
  },
  "18-12": {
    titulo: { rotulo: "EL TUNEL", juntos: "El túnel de la bandeja" },
    pista: { rotulo: "{pictograma:busca} MIRA LA ANTORCHA", juntos: "Sopla la llama desde la bandeja, cuando esté a la altura de la antorcha. Luego, la ratoncita sube por las pompas." },
  },
  "18-13": {
    titulo: { rotulo: "EL ESCONDRIJO", juntos: "El escondrijo del Mago Puf" },
    pista: { rotulo: "{pictograma:reto} BUSCA AL MAGO", juntos: "Hacen falta las cuatro formas. Detrás de la puerta, el Mago Puf quiere jugar otra vez." },
  },
  "R-1": {
    titulo: { rotulo: "LA ALACENA", juntos: "La alacena de la despensa gigante" },
    pista: { rotulo: "{pictograma:erizo} ESCONDETE", juntos: "Al erizo gigante no se le puede pisar. Métete en un hueco hasta que pase, y roe el queso para abrirte camino." },
  },
  "R-2": {
    titulo: { rotulo: "LA TORRE", juntos: "La torre de galletas" },
    pista: { rotulo: "{pictograma:salta} ROE EL TECHO", juntos: "Sube por la escalera, salta y roe el queso del techo para pasar al piso de arriba." },
  },
  "R-3": {
    titulo: { rotulo: "LA MESA", juntos: "La mesa del gran banquete" },
    pista: { rotulo: "{pictograma:erizo} DOS ERIZOS", juntos: "No te comas las balsas de queso de la fondue. Después, escóndete de los dos erizos y busca la salida del queso laberinto." },
  },
  "R-4": {
    titulo: { rotulo: "QUESOS QUE CAEN", juntos: "Los quesos que caen" },
    pista: { rotulo: "ROE EL DE ABAJO", juntos: "Roe el queso de abajo y el montón baja. Así haces escalones, puentes y hasta una cena para el erizo." },
  },
  "R-5": {
    titulo: { rotulo: "EL GATO DORMILON", juntos: "El gato dormilón" },
    pista: { rotulo: "ESCONDETE SI SE MUEVE", juntos: "El gato duerme. Cuando se despereza va a mirar: corre a esconderte debajo de una mesita hasta que se duerma otra vez." },
  },
  "R-6": {
    titulo: { rotulo: "LAS RATONERAS", juntos: "Las ratoneras de la pared" },
    pista: { rotulo: "BUSCA TRES LLAVES", juntos: "Párate delante de una ratonera y toca ENTRA: sales por la del mismo color. Hay tres llaves, y hacen falta todas para abrir la salida." },
  },
  "D-1": {
    titulo: { rotulo: "LOS GLOBOS", juntos: "Los globos del volcán" },
    pista: { rotulo: "{pictograma:aire} SOPLA Y SUBE", juntos: "Sube a un globo y mantén el botón del fuego: avanza mientras soplas y, al soltar, se enfría y vuelve." },
  },
  "D-2": {
    titulo: { rotulo: "LA TORRE ROJA", juntos: "La torre roja del volcán" },
    pista: { rotulo: "{pictograma:aire} SUELTA Y ESPERA", juntos: "Sube de piso en piso. Si pasa un dragón, suelta el botón y espera. Para abrir la trampilla hay que encender el fuego." },
  },
  "D-3": {
    titulo: { rotulo: "LA CALDERA", juntos: "La caldera del volcán" },
    pista: { rotulo: "{pictograma:aire} DE GLOBO A GLOBO", juntos: "Salta de un globo a otro. Los del aro dorado se llaman soplando desde lejos. Al final espera un dragón muy resfriado." },
  },
  "D-4": {
    titulo: { rotulo: "EL SUELO ES LAVA", juntos: "El suelo es lava" },
    pista: { rotulo: "PISA LAS AZULES", juntos: "El suelo se ve desde arriba. Pisa todas las losas azules sin tocar la lava. Si una losa tiembla, va a ser lava: ¡salta a otra! Las rocas grises nunca queman." },
  },
  "D-5": {
    titulo: { rotulo: "EL SUELO CAMBIA", juntos: "El suelo que cambia" },
    pista: { rotulo: "RECUERDA Y PISA", juntos: "Mira bien el camino antes de que lo tape la ceniza, y recuérdalo. Después el suelo cambia cada vez más deprisa." },
  },
  "B-1": {
    titulo: { rotulo: "POLEN DE COLORES", juntos: "Polen de colores" },
    pista: { rotulo: "LLEVA EL POLEN", juntos: "Coge polen y llévalo al capullo de su color: se abre y te ayuda a seguir. Mantén el salto en el aire para volar." },
  },
  "B-2": {
    titulo: { rotulo: "LA COLMENA", juntos: "La colmena gigante" },
    pista: { rotulo: "SUBE Y BAJA", juntos: "Sube rebotando en las flores. A veces el polen que hace falta está en el piso de abajo: hay que volver." },
  },
  "B-3": {
    titulo: { rotulo: "LA PRADERA", juntos: "La pradera de la miel" },
    pista: { rotulo: "PIENSA EL CAMINO", juntos: "Piensa qué flor abre el camino y de dónde sacas su polen. Al final, alguien quiere robar la miel." },
  },
  "B-4": {
    titulo: { rotulo: "MIEL QUE PEGA", juntos: "La miel que pega" },
    pista: { rotulo: "TREPA POR LA MIEL", juntos: "En la miel te quedas pegada. Empuja hacia la pared para subir y salta para soltarte. También se puede ir por el techo." },
  },
  "B-5": {
    titulo: { rotulo: "MEZCLA COLORES", juntos: "Mezclar colores" },
    pista: { rotulo: "JUNTA DOS POLENES", juntos: "Lleva dos pólenes distintos al cuenco morado y saldrá un color nuevo. Cada capullo enseña encima los dos que necesita." },
  },
  "B-6": {
    titulo: { rotulo: "JARDIN DE NOCHE", juntos: "El jardín de noche" },
    pista: { rotulo: "BUSCA LUCIERNAGAS", juntos: "Las luciérnagas te siguen y te dan luz. Con bastantes, las flores de luz se encienden y sacan escalones." },
  },
  "Z-1": {
    titulo: { rotulo: "LOS CUATRO", juntos: "Los cuatro animales juntos" },
    pista: { rotulo: "TOCA UNA CARA", juntos: "Toca una cara y Noa cambia de animal cuando quieras. Cada reto necesita el suyo." },
  },
  "Z-2": {
    titulo: { rotulo: "LA TORRE", juntos: "La torre de los cuatro" },
    pista: { rotulo: "SUBE PISO A PISO", juntos: "En cada piso hace falta un animal distinto. Mira bien antes de cambiar." },
  },
  "Z-3": {
    titulo: { rotulo: "EL RELEVO", juntos: "El relevo de los animales" },
    pista: { rotulo: "UNO AYUDA A OTRO", juntos: "La abeja coge el polen, pero quizá no quepa por el agujero. El polen no se pierde al cambiar de animal." },
  },
  "Z-4": {
    titulo: { rotulo: "EN EL AIRE", juntos: "Cambiar en el aire" },
    pista: { rotulo: "CAMBIA SALTANDO", juntos: "También se puede cambiar en pleno salto: sal del agua como pingüina y planea como abeja." },
  },
  "Z-5": {
    titulo: { rotulo: "LA GRAN VUELTA", juntos: "La gran vuelta a la isla" },
    pista: { rotulo: "TODO SEGUIDO", juntos: "Ahora los cambios van en cadena. Al final, la isla tiene una sorpresa." },
  },
  "H-1": {
    titulo: { rotulo: "LOS AGUJEROS", juntos: "Los agujeros del hielo" },
    pista: { rotulo: "BAJA Y SAL DISPARADA", juntos: "Húndete y mantén saltar: cuanto más hondo cojas impulso, más alto sales." },
  },
  "H-2": {
    titulo: { rotulo: "LA TORRE HELADA", juntos: "La torre de hielo" },
    pista: { rotulo: "DE TANQUE EN TANQUE", juntos: "Baja hasta el fondo de cada tanque y sal disparada a la repisa de al lado. El hielo fino se rompe con impulso." },
  },
  "H-3": {
    titulo: { rotulo: "LAS CORRIENTES", juntos: "Las corrientes del mar helado" },
    pista: { rotulo: "MIRA LAS FLECHAS", juntos: "Las flechas del agua dicen hacia dónde empuja. Si te empuja para atrás, busca otro camino. Al final, alguien quiere jugar a la pelota." },
  },
  "H-4": {
    titulo: { rotulo: "EL TOBOGAN", juntos: "El tobogán de hielo" },
    pista: { rotulo: "DESLIZATE Y SALTA", juntos: "La pingüina se tira de barriga por el hielo. Salta en las cuestas para coger los pescaditos." },
  },
  "H-5": {
    titulo: { rotulo: "PINGUINITOS", juntos: "Los pingüinitos perdidos" },
    pista: { rotulo: "LLEVALOS AL NIDO", juntos: "Seis pingüinitos se han perdido. Tócalos y te siguen en fila. Llévalos todos al nido para abrir la salida." },
  },
  "H-6": {
    titulo: { rotulo: "LA BALLENA", juntos: "La ballena amiga" },
    pista: { rotulo: "SUBE A SU LOMO", juntos: "Súbete a la ballena y te lleva por el mar. Salta en su lomo y su chorro te sube muy alto." },
  },
  "S-1": {
    titulo: { rotulo: "NUBES", juntos: "El reino secreto de las nubes" },
    pista: { rotulo: "{pictograma:aire} SUBE POR EL AIRE", juntos: "Entra en las columnas de aire: suben suave. Sal a un lado para bajar." },
  },
} as const;
