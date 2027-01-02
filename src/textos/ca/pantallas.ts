import type { Catalogo } from "../index.ts";

export const pantallas = {
  "1-1": {
    titulo: { rotulo: "CAMI", juntos: "El camí de les pomes" },
    pista: { rotulo: "{pictograma:caja} SALTA I OBRE", juntos: "Aprèn a saltar i descobreix la caixa amb petjada." },
  },
  "1-2": {
    titulo: { rotulo: "FESTA", juntos: "La gran festa de les capçades" },
    pista: { rotulo: "{pictograma:lana} SEGUEIX LA LLANA", juntos: "Un escarabat s'ha endut el cabdell! Segueix-lo per l'hort." },
    habla: {
      parada1: { rotulo: "HI, HI!" },
      parada2: { rotulo: "PER AQUI!" },
      parada3: { rotulo: "SALTA EL FORAT!" },
      parada4: { rotulo: "AMUNT!" },
      parada5: { rotulo: "BOTA A LA MOLLA!" },
      parada6: { rotulo: "QUE ALT!" },
      parada7: { rotulo: "GAIREBE, GAIREBE!" },
      parada8: { rotulo: "NO HI HA SORTIDA!" },
    },
  },
  "1-3": {
    titulo: { rotulo: "FORTALESA", juntos: "La fortalesa de les arrels" },
    pista: { rotulo: "{pictograma:salta} TRES SALTS", juntos: "Un camí llarg amb tres salts abans del duel del Rei Esbarzer." },
  },
  "2-1": {
    titulo: { rotulo: "BIGOTIS", juntos: "El bosc dels bigotis" },
    pista: { rotulo: "{pictograma:pegatina} SEGUEIX ELS LLUMS", juntos: "Les cuques de llum marquen un camí una mica més llarg." },
  },
  "2-2": {
    titulo: { rotulo: "GRUTA", juntos: "La gruta dels ratpenats" },
    pista: { rotulo: "{pictograma:caja} OBRE LES PORTES", juntos: "Obre les portes de cristall. A la boira, les lleixes gairebé no es veuen." },
  },
  "2-3": {
    titulo: { rotulo: "COVA", juntos: "El cor de la cova" },
    pista: { rotulo: "{pictograma:lava} BUSCA LA SORTIDA", juntos: "Busca la sortida entre la lava i repta la Comtessa Boira." },
  },
  "3-1": {
    titulo: { rotulo: "PINEDA", juntos: "La pineda de les petjades" },
    pista: { rotulo: "PASSA AMB ZZZ", juntos: "Els llops dormen: passa quan vegis ZZZ. Avisen abans de despertar-se!" },
  },
  "3-2": {
    titulo: { rotulo: "LLOPS", juntos: "El cor del bosc dels llops" },
    pista: { rotulo: "{pictograma:gato} BUSCA 3 GATETS", juntos: "Tres gatets perduts! Busca'ls a l'arbre i al túnel sense despertar els llops." },
  },
  "3-3": {
    titulo: { rotulo: "CAU", juntos: "El cau del Gran Llop" },
    pista: { rotulo: "PASSA SENSE SOROLL", juntos: "Passa al costat dels llops adormits i salta fins al Gran Llop." },
  },
  "A-1": {
    titulo: { rotulo: "PERLA", juntos: "La llacuna de la Perla" },
    pista: { rotulo: "{pictograma:salta} NEDA AMUNT", juntos: "Toca SALTA per nedar cap amunt. Deixa-ho anar per baixar a poc a poc." },
  },
  "A-2": {
    titulo: { rotulo: "ERIÇONS", juntos: "El jardí dels eriçons" },
    pista: { rotulo: "{pictograma:erizo} COMPTE, ERIÇONS!", juntos: "Neda entre els coralls o camina per la sorra. Compte amb els eriçons!" },
  },
  "A-3": {
    titulo: { rotulo: "PALAU", juntos: "El palau del Senyor Aleta" },
    pista: { rotulo: "{pictograma:meta} CREUA LES GRUTES", juntos: "Creua les grutes de l'escull i coneix el guardià del mar." },
    siguiente: { juntos: "Continua amb els senglars" },
  },
  "4-1": {
    titulo: { rotulo: "GLANS", juntos: "Les capçades de les glans" },
    pista: { rotulo: "{pictograma:salta} PUJA PER DALT", juntos: "A dalt hi ha un camí segur; a baix, pomes entre els senglars." },
  },
  "4-2": {
    titulo: { rotulo: "CAPÇADES", juntos: "El gran arbre de les capçades" },
    pista: { rotulo: "{pictograma:salta} PUJA A DALT", juntos: "Puja per les capçades fins a dalt de tot! Els senglars passegen per les branques." },
  },
  "4-3": {
    titulo: { rotulo: "SENGLAR", juntos: "La fortalesa del Gran Senglar" },
    pista: { rotulo: "{pictograma:enredadera} BUSCA LA PLANTA", juntos: "Busca la gran plataforma de fusta per arribar a la planta enfiladissa secreta." },
  },
  "5-1": {
    titulo: { rotulo: "FLOTA", juntos: "La flota dels núvols" },
    pista: { rotulo: "{pictograma:nube} SALTA ENTRE VAIXELLS", juntos: "Salta entre vaixells voladors i vigila els primers pirates." },
  },
  "5-2": {
    titulo: { rotulo: "VELES", juntos: "El ball de les veles" },
    pista: { rotulo: "{pictograma:lana} SEGUEIX EL LLORO", juntos: "Un lloro s'ha endut el cabdell! Segueix-lo de vaixell en vaixell." },
    habla: {
      parada1: { rotulo: "CRA, CRA!" },
      parada2: { rotulo: "A L'ALTRE VAIXELL!" },
      parada3: { rotulo: "VOLA, VOLA!" },
      parada4: { rotulo: "COMPTE, PIRATA!" },
      parada5: { rotulo: "PER LA POST!" },
      parada6: { rotulo: "QUIN VENT!" },
      parada7: { rotulo: "GAIREBE, GAIREBE!" },
      parada8: { rotulo: "QUE LLUNY!" },
      parada9: { rotulo: "NO HI HA SORTIDA!" },
    },
  },
  "5-3": {
    titulo: { rotulo: "TEMPESTA", juntos: "La tempesta del Capità Celeste" },
    pista: { rotulo: "{pictograma:reto} REPTE DEL CAPITA", juntos: "Creua la gran flota, salta les canonades i repta el capità pirata." },
  },
  "6-1": {
    titulo: { rotulo: "PORTES", juntos: "Les portes del castell" },
    pista: { rotulo: "{pictograma:perrito} PASSA PER DALT", juntos: "Els gossets de coure avisen abans de mossegar. Busca el camí de dalt!" },
  },
  "6-2": {
    titulo: { rotulo: "TORRES", juntos: "El laberint de les torres" },
    pista: { rotulo: "{pictograma:caja} OBRE LES PORTES", juntos: "Obre les portes de les torres. Els gossets avisen: passa per dalt!" },
  },
  "6-3": {
    titulo: { rotulo: "SALO", juntos: "El saló del Comte Vampir" },
    pista: { rotulo: "COMPTE, PUNXES!", juntos: "Un últim camí entre fantasmes, punxes i passadissos." },
    siguiente: { juntos: "Viatja a l'illa dels dinosaures" },
  },
  "9-1": {
    titulo: { rotulo: "COSTA", juntos: "La costa de les petjades" },
    pista: { rotulo: "{pictograma:agua} SALTA L'AIGUA", juntos: "Salta sobre l'aigua i coneix els petits t-rex de l'illa." },
  },
  "9-2": {
    titulo: { rotulo: "PTERODACTILS", juntos: "El vol dels pterodàctils" },
    pista: { rotulo: "{pictograma:gato} BUSCA 3 GATETS", juntos: "Tres gatets s'han perdut a l'illa! Busca'ls als penya-segats i a la llacuna." },
  },
  "9-3": {
    titulo: { rotulo: "NIU", juntos: "El niu de la Reina Tricera" },
    pista: { rotulo: "{pictograma:reto} REPTE FINAL", juntos: "Creua la gran illa i juga amb la seva guardiana de tres banyes." },
    siguiente: { juntos: "Viatja al volcà dels dracs" },
  },
  "10-1": {
    titulo: { rotulo: "VESSANTS", juntos: "Els vessants fumejants" },
    pista: { rotulo: "{pictograma:lava} MIRA LA LAVA", juntos: "Observa el ritme dels raigs de lava i salta quan baixin." },
  },
  "10-2": {
    titulo: { rotulo: "XEMENEIA", juntos: "La xemeneia del volcà" },
    pista: { rotulo: "{pictograma:salta} PUJA AMB LA LAVA", juntos: "Puja per la xemeneia: els raigs de lava pugen i baixen al compàs." },
  },
  "10-3": {
    titulo: { rotulo: "VOLCA", juntos: "El cor del volcà" },
    pista: { rotulo: "{pictograma:reto} REPTE DE DRAGONA", juntos: "Arriba fins a la Dragona Robí i demostra-li que n'ets, de valenta." },
    siguiente: { juntos: "Baixa a la vall dels gegants" },
  },
  "11-1": {
    titulo: { rotulo: "FLORS", juntos: "El camí de les flors gegants" },
    pista: { rotulo: "{pictograma:flor} PASSA QUAN OBRE", juntos: "La flor oberta és un pont. Si avisa, salta! També hi ha gotes de rosada." },
  },
  "11-2": {
    titulo: { rotulo: "GOTES", juntos: "El jardí de les gotes" },
    pista: { rotulo: "{pictograma:lana} SEGUEIX L'ABELLA", juntos: "Una abella s'ha endut el cabdell! Segueix-la per les flors." },
    habla: {
      parada1: { rotulo: "BZZ!" },
      parada2: { rotulo: "VINE, VINE!" },
      parada3: { rotulo: "SALTA L'AIGUA!" },
      parada4: { rotulo: "PER LA FLOR!" },
      parada5: { rotulo: "BOTA A LA ROSADA!" },
      parada6: { rotulo: "QUE ALT VOLO!" },
      parada7: { rotulo: "UNA ALTRA FLOR!" },
      parada8: { rotulo: "GAIREBE, GAIREBE!" },
      parada9: { rotulo: "NO HI HA SORTIDA!" },
    },
  },
  "11-3": {
    titulo: { rotulo: "RUSC", juntos: "El rusc de la Melissa" },
    pista: { rotulo: "{pictograma:reto} BUSCA LA MELISSA", juntos: "Les flors i les gotes t'ajuden. Salta quan la flor avisi i busca la Melissa." },
    siguiente: { juntos: "Puja a la muntanya de gel" },
  },
  "12-1": {
    titulo: { rotulo: "NEU", juntos: "El camí de la neu" },
    pista: { rotulo: "{pictograma:hielo} COMPTE, RELLISCA!", juntos: "El gel rellisca i les ràfegues empenyen: avança mirant el vent." },
  },
  "12-2": {
    titulo: { rotulo: "COVES", juntos: "Les coves de gel" },
    pista: { rotulo: "{pictograma:caja} EMPENY LES CAIXES", juntos: "Empeny els caixons: al gel llisquen fins que xoquen." },
  },
  "12-3": {
    titulo: { rotulo: "AURORA", juntos: "El cim de l'aurora" },
    pista: { rotulo: "{pictograma:reto} REPTE DE L'OSSA", juntos: "Domina el gel i el vent per arribar fins a la gran Ossa Boreal." },
    siguiente: { juntos: "Segueix el Pare Noel" },
  },
  "13-1": {
    titulo: { rotulo: "REGALS", juntos: "El camí dels regals" },
    pista: { rotulo: "{pictograma:regalo} SALTA AL REGAL", juntos: "Salta sobre el regal saltador per pujar fins als pins!" },
  },
  "13-2": {
    titulo: { rotulo: "ARBRE", juntos: "El gran arbre de la fàbrica" },
    pista: { rotulo: "{pictograma:estrella} PUJA A L'ESTRELLA", juntos: "Puja fins a l'estrella! Les cintes et porten i els regals saltadors t'impulsen." },
  },
  "13-3": {
    titulo: { rotulo: "MAGATZEM", juntos: "El magatzem de regals" },
    pista: { rotulo: "{pictograma:reto} BUSCA EL PARE NOEL", juntos: "Combina les cintes i el regal saltador per arribar fins al Pare Noel!" },
    siguiente: { juntos: "Continua cap al desert" },
  },
  "14-1": {
    titulo: { rotulo: "DUNES", juntos: "Les dunes que canten" },
    pista: { rotulo: "{pictograma:aire} ENTRA AL GUEISER", juntos: "Entra al guèiser de sorra per pujar. Els remolins empenyen a poc a poc." },
  },
  "14-2": {
    titulo: { rotulo: "OASI", juntos: "L'oasi dels miralls" },
    pista: { rotulo: "{pictograma:gato} BUSCA 3 GATETS", juntos: "Tres gatets s'han perdut a l'oasi! Busca'ls a dalt, a baix i lluny." },
  },
  "14-3": {
    titulo: { rotulo: "RUINES", juntos: "Les ruïnes d'en Siroco" },
    pista: { rotulo: "{pictograma:reto} REPTE DE SIROCO", juntos: "Creua les columnes de sorra i visita el guardià del desert." },
    siguiente: { juntos: "Puja al tren" },
  },
  "15-1": {
    titulo: { rotulo: "ANDANA", juntos: "L'andana de les maletes" },
    pista: { rotulo: "{pictograma:tren} CAMINA SOBRE EL TREN", juntos: "Puja als sostres llargs del tren: pots caminar o deixar que et portin." },
  },
  "15-2": {
    titulo: { rotulo: "PONT", juntos: "El pont del xiulet" },
    pista: { rotulo: "{pictograma:lana} SEGUEIX EL RATOLI", juntos: "El ratolí de corda s'ha endut el cabdell! Segueix-lo pels vagons." },
    habla: {
      parada1: { rotulo: "CRIC, CRIC!" },
      parada2: { rotulo: "AL TREN!" },
      parada3: { rotulo: "PUJA AL VAGO!" },
      parada4: { rotulo: "COMPTE, VAPOR!" },
      parada5: { rotulo: "LA CINTA EM PORTA!" },
      parada6: { rotulo: "QUE ALT!" },
      parada7: { rotulo: "GAIREBE, GAIREBE!" },
      parada8: { rotulo: "JA NO CORRO!" },
      parada9: { rotulo: "NO HI HA SORTIDA!" },
    },
  },
  "15-3": {
    titulo: { rotulo: "LOCOMOTORA", juntos: "La locomotora del Senyor Xiulet" },
    pista: { rotulo: "{pictograma:reto} REPTE DEL XIULET", juntos: "Combina els vagons i el vapor per arribar fins al maquinista." },
    siguiente: { juntos: "Segueix la melodia" },
  },
  "16-1": {
    titulo: { rotulo: "TAMBORS", juntos: "El jardí dels tambors" },
    pista: { rotulo: "{pictograma:musica} SEGUEIX LA MUSICA", juntos: "Comença amb un passeig tranquil i creua els ponts seguint la música." },
  },
  "16-2": {
    titulo: { rotulo: "CAMPANES", juntos: "El bosc de les campanes" },
    pista: { rotulo: "{pictograma:musica} SALTA AMB LLUM", juntos: "Les plataformes canvien de color al compàs: salta quan s'encenguin." },
  },
  "16-3": {
    titulo: { rotulo: "TEATRE", juntos: "El gran teatre de l'Harmonia" },
    pista: { rotulo: "{pictograma:reto} SALUDA L'HARMONIA", juntos: "Segueix la música entre els tambors i arriba al gran escenari per saludar l'Harmonia." },
    siguiente: { juntos: "Puja al Regne Celeste" },
  },
  "17-1": {
    titulo: { rotulo: "ALBADA", juntos: "Els núvols de l'albada" },
    pista: { rotulo: "{pictograma:nube} PUJA PELS NUVOLS", juntos: "Puja de núvol en núvol o estira la palanca per agafar l'ascensor." },
  },
  "17-2": {
    titulo: { rotulo: "ESCALA", juntos: "L'escala del cel" },
    pista: { rotulo: "{pictograma:salta} SEGUEIX EL CENTRE", juntos: "El camí continua pel centre. La palanca obre un camí més fàcil amb ascensor." },
  },
  "17-3": {
    titulo: { rotulo: "ESTRELLES", juntos: "La porta de les estrelles" },
    pista: { rotulo: "{pictograma:estrella} ARRIBA A LA LLUNA", juntos: "Arriba a la lluna o estira la palanca per pujar amb ascensor i conèixer l'Aurora Celeste." },
    siguiente: { juntos: "Entra al Taller de les Pocions" },
  },
  "18-1": {
    titulo: { rotulo: "CALDERONS", juntos: "Els primers calderons" },
    pista: { rotulo: "{pictograma:sala} TOCA EL CALDERO", juntos: "Toca un calderó i la Noa es transforma: la ratolineta cap pels forats i l'abella plana si mantens el salt." },
  },
  "18-2": {
    titulo: { rotulo: "GEL I FOC", juntos: "La sala del gel i la sala del foc" },
    pista: { rotulo: "{pictograma:hielo} EMPENY I BUFA", juntos: "La pingüina llisca i empeny el gel. La dragoneta bufa foc i el desfà." },
  },
  "18-3": {
    titulo: { rotulo: "PUJA I BAIXA", juntos: "L'escala dels calderons" },
    pista: { rotulo: "{pictograma:busca} MIRA AMUNT", juntos: "Mira la sala sencera abans de començar: a vegades el calderó que cal és a dalt." },
  },
  "18-4": {
    titulo: { rotulo: "ANADA I TORNADA", juntos: "Anar i tornar" },
    pista: { rotulo: "{pictograma:camina} TORNA ENRERE", juntos: "Primer cal anar cap a un costat i després tornar cap a l'altre amb una altra forma." },
  },
  "18-5": {
    titulo: { rotulo: "XEMENEIA", juntos: "La gran xemeneia" },
    pista: { rotulo: "{pictograma:salta} PUJA I DISPARA", juntos: "Encén la torxa des de lluny i apareixerà una lleixa per continuar pujant." },
  },
  "18-6": {
    titulo: { rotulo: "EL TALLER", juntos: "El taller sencer" },
    pista: { rotulo: "{pictograma:reto} BUSCA EL MAG", juntos: "Fes servir les quatre formes per obrir la porta. Al darrere hi espera el Mag Puf." },
  },
  "18-7": {
    titulo: { rotulo: "BOMBOLLES", juntos: "Les columnes de bombolles" },
    pista: { rotulo: "{pictograma:aire} SURA I PUJA", juntos: "La ratolineta no pesa gens: si entra a les bombolles, la pugen fins a dalt." },
  },
  "18-8": {
    titulo: { rotulo: "BOMBOLLES I FOC", juntos: "Les bombolles que s'encenen" },
    pista: { rotulo: "{pictograma:busca} ENCEN EL FOC", juntos: "En encendre la torxa des de lluny surten bombolles. Després busca la ratolineta darrere del gel." },
  },
  "18-9": {
    titulo: { rotulo: "EL CIM", juntos: "El cim de la torre" },
    pista: { rotulo: "{pictograma:reto} LES QUATRE FORMES", juntos: "Cada forma obre el camí de la següent. Mira la torre sencera abans de començar. Darrere de la porta espera una altra vegada el Mag Puf." },
  },
  "18-10": {
    titulo: { rotulo: "SAFATES", juntos: "Les safates voladores" },
    pista: { rotulo: "{pictograma:salta} PUJA A LA SAFATA", juntos: "La safata amb ales va i ve i porta qualsevol. Pel túnel només passa qui hi cap." },
  },
  "18-11": {
    titulo: { rotulo: "EL GEL MAGIC", juntos: "El gel que encén la safata" },
    pista: { rotulo: "{pictograma:hielo} EMPENY EL GEL", juntos: "Desfés el mur, ves a buscar la pingüina i torna a empènyer el gel: llavors surt la safata." },
  },
  "18-12": {
    titulo: { rotulo: "EL TUNEL", juntos: "El túnel de la safata" },
    pista: { rotulo: "{pictograma:busca} MIRA LA TORXA", juntos: "Bufa la flama des de la safata, quan sigui a l'altura de la torxa. Després, la ratolineta puja per les bombolles." },
  },
  "18-13": {
    titulo: { rotulo: "L'AMAGATALL", juntos: "L'amagatall del Mag Puf" },
    pista: { rotulo: "{pictograma:reto} BUSCA EL MAG", juntos: "Calen les quatre formes. Darrere de la porta, el Mag Puf vol tornar a jugar." },
  },
  "R-1": {
    titulo: { rotulo: "EL REBOST", juntos: "L'armari del rebost gegant" },
    pista: { rotulo: "{pictograma:erizo} AMAGA'T", juntos: "L'eriçó gegant no es pot trepitjar. Fica't en un forat fins que passi, i rosega el formatge per obrir-te camí." },
  },
  "R-2": {
    titulo: { rotulo: "LA TORRE", juntos: "La torre de galetes" },
    pista: { rotulo: "{pictograma:salta} ROSEGA EL SOSTRE", juntos: "Puja per l'escala, salta i rosega el formatge del sostre per passar al pis de dalt." },
  },
  "R-3": {
    titulo: { rotulo: "LA TAULA", juntos: "La taula del gran banquet" },
    pista: { rotulo: "{pictograma:erizo} DOS ERIÇONS", juntos: "No et mengis les basses de formatge de la fondue. Després, amaga't dels dos eriçons i busca la sortida del formatge laberint." },
  },
  "R-4": {
    titulo: { rotulo: "FORMATGES QUE CAUEN", juntos: "Els formatges que cauen" },
    pista: { rotulo: "ROSEGA EL DE SOTA", juntos: "Rosega el formatge de sota i la pila baixa. Així fas esglaons, ponts i fins i tot un sopar per a l'eriçó." },
  },
  "R-5": {
    titulo: { rotulo: "EL GAT DORMILEGA", juntos: "El gat dormilega" },
    pista: { rotulo: "AMAGA'T SI ES MOU", juntos: "El gat dorm. Quan s'estira és que mirarà: corre a amagar-te sota una tauleta fins que s'adormi una altra vegada." },
  },
  "R-6": {
    titulo: { rotulo: "ELS FORATS", juntos: "Els forats de la paret" },
    pista: { rotulo: "BUSCA TRES CLAUS", juntos: "Atura't davant d'un forat i toca ENTRA: surts pel del mateix color. Hi ha tres claus, i calen totes per obrir la sortida." },
  },
  "D-1": {
    titulo: { rotulo: "ELS GLOBUS", juntos: "Els globus del volcà" },
    pista: { rotulo: "{pictograma:aire} BUFA I PUJA", juntos: "Puja a un globus i mantén el botó del foc: avança mentre bufes i, quan el deixes anar, es refreda i torna." },
  },
  "D-2": {
    titulo: { rotulo: "LA TORRE VERMELLA", juntos: "La torre vermella del volcà" },
    pista: { rotulo: "{pictograma:aire} DEIXA ANAR I ESPERA", juntos: "Puja de pis en pis. Si passa un drac, deixa anar el botó i espera. Per obrir la trapa cal encendre el foc." },
  },
  "D-3": {
    titulo: { rotulo: "LA CALDERA", juntos: "La caldera del volcà" },
    pista: { rotulo: "{pictograma:aire} DE GLOBUS A GLOBUS", juntos: "Salta d'un globus a un altre. Els de l'anella daurada es criden bufant des de lluny. Al final espera un drac molt refredat." },
  },
  "D-4": {
    titulo: { rotulo: "EL TERRA CREMA", juntos: "El terra és lava" },
    pista: { rotulo: "TREPITJA LES BLAVES", juntos: "El terra es veu des de dalt. Trepitja totes les lloses blaves sense tocar la lava. Si una llosa tremola, serà lava: salta a una altra! Les roques grises no cremen mai." },
  },
  "D-5": {
    titulo: { rotulo: "EL TERRA CANVIA", juntos: "El terra que canvia" },
    pista: { rotulo: "RECORDA I TREPITJA", juntos: "Mira bé el camí abans que el tapi la cendra, i recorda'l. Després el terra canvia cada vegada més de pressa." },
  },
  "B-1": {
    titulo: { rotulo: "POLLEN DE COLORS", juntos: "Pol·len de colors" },
    pista: { rotulo: "PORTA EL POLLEN", juntos: "Agafa pol·len i porta'l a la poncella del seu color: s'obre i t'ajuda a continuar. Mantén el salt a l'aire per volar." },
  },
  "B-2": {
    titulo: { rotulo: "EL RUSC", juntos: "El rusc gegant" },
    pista: { rotulo: "PUJA I BAIXA", juntos: "Puja rebotant a les flors. A vegades el pol·len que cal és al pis de sota: s'ha de tornar." },
  },
  "B-3": {
    titulo: { rotulo: "LA PRADERIA", juntos: "La praderia de la mel" },
    pista: { rotulo: "PENSA EL CAMI", juntos: "Pensa quina flor obre el camí i d'on treus el seu pol·len. Al final, algú vol robar la mel." },
  },
  "B-4": {
    titulo: { rotulo: "MEL QUE ENGANXA", juntos: "La mel que enganxa" },
    pista: { rotulo: "PUJA PER LA MEL", juntos: "A la mel et quedes enganxada. Empeny cap a la paret per pujar i salta per deixar-te anar. També es pot anar pel sostre." },
  },
  "B-5": {
    titulo: { rotulo: "BARREJA COLORS", juntos: "Barrejar colors" },
    pista: { rotulo: "AJUNTA DOS POLLENS", juntos: "Porta dos pòl·lens diferents al bol lila i en sortirà un color nou. Cada poncella ensenya a sobre els dos que necessita." },
  },
  "B-6": {
    titulo: { rotulo: "JARDI DE NIT", juntos: "El jardí de nit" },
    pista: { rotulo: "BUSCA CUQUES DE LLUM", juntos: "Les cuques de llum et segueixen i et fan llum. Amb prou cuques, les flors de llum s'encenen i treuen esglaons." },
  },
  "Z-1": {
    titulo: { rotulo: "ELS QUATRE", juntos: "Els quatre animals junts" },
    pista: { rotulo: "TOCA UNA CARA", juntos: "Toca una cara i la Noa canvia d'animal quan vulguis. Cada repte necessita el seu." },
  },
  "Z-2": {
    titulo: { rotulo: "LA TORRE", juntos: "La torre dels quatre" },
    pista: { rotulo: "PUJA PIS A PIS", juntos: "A cada pis cal un animal diferent. Mira bé abans de canviar." },
  },
  "Z-3": {
    titulo: { rotulo: "EL RELLEU", juntos: "El relleu dels animals" },
    pista: { rotulo: "UN AJUDA L'ALTRE", juntos: "L'abella agafa el pol·len, però potser no cap pel forat. El pol·len no es perd quan canvies d'animal." },
  },
  "Z-4": {
    titulo: { rotulo: "A L'AIRE", juntos: "Canviar a l'aire" },
    pista: { rotulo: "CANVIA SALTANT", juntos: "També es pot canviar en ple salt: surt de l'aigua com a pingüina i plana com a abella." },
  },
  "Z-5": {
    titulo: { rotulo: "LA GRAN VOLTA", juntos: "La gran volta a l'illa" },
    pista: { rotulo: "TOT SEGUIT", juntos: "Ara els canvis van en cadena. Al final, l'illa té una sorpresa." },
  },
  "H-1": {
    titulo: { rotulo: "ELS FORATS", juntos: "Els forats del gel" },
    pista: { rotulo: "BAIXA I SURT DISPARADA", juntos: "Enfonsa't i mantén saltar: com més avall agafis impuls, més amunt surts." },
  },
  "H-2": {
    titulo: { rotulo: "LA TORRE GLAÇADA", juntos: "La torre de gel" },
    pista: { rotulo: "DE TANC EN TANC", juntos: "Baixa fins al fons de cada tanc i surt disparada cap a la lleixa del costat. El gel prim es trenca amb impuls." },
  },
  "H-3": {
    titulo: { rotulo: "ELS CORRENTS", juntos: "Els corrents del mar glaçat" },
    pista: { rotulo: "MIRA LES FLETXES", juntos: "Les fletxes de l'aigua diuen cap on empeny. Si t'empeny enrere, busca un altre camí. Al final, algú vol jugar a pilota." },
  },
  "H-4": {
    titulo: { rotulo: "EL TOBOGAN", juntos: "El tobogan de gel" },
    pista: { rotulo: "LLISCA I SALTA", juntos: "La pingüina es tira de panxa pel gel. Salta a les baixades per agafar els peixets." },
  },
  "H-5": {
    titulo: { rotulo: "PINGUINETS", juntos: "Els pingüinets perduts" },
    pista: { rotulo: "PORTA'LS AL NIU", juntos: "Sis pingüinets s'han perdut. Toca'ls i et segueixen en fila. Porta'ls tots al niu per obrir la sortida." },
  },
  "H-6": {
    titulo: { rotulo: "LA BALENA", juntos: "La balena amiga" },
    pista: { rotulo: "PUJA AL SEU LLOM", juntos: "Puja a la balena i et porta pel mar. Salta al seu llom i el seu raig et puja molt amunt." },
  },
  "S-1": {
    titulo: { rotulo: "NUVOLS", juntos: "El regne secret dels núvols" },
    pista: { rotulo: "{pictograma:aire} PUJA PER L'AIRE", juntos: "Entra a les columnes d'aire: pugen suaument. Surt cap a un costat per baixar." },
  },
} as const satisfies Catalogo["pantallas"];
