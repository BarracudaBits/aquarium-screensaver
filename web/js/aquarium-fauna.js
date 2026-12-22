// Shape, colour bands and jointed fins share the same 3D renderer as the original residents.
const aquariumFauna=(()=>{
  const entries=[
    ["Garibaldifisch","Garibaldi","Hypsypops rubicundus","36 cm","Pazifische Tangwälder","Pacific kelp forests","Das kräftige Orange hebt sich vom grünen Tang ab.","Its vivid orange stands out against the green kelp.","https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/garibaldi"],
    ["Leopardenhai","Leopard shark","Triakis semifasciata","1,5 m","Flache Küsten des Ostpazifiks","Shallow eastern Pacific waters","Dunkle Sattelflecken ziehen sich über den Rücken.","Look for the dark saddles across its back.","https://animals.sandiegozoo.org/animals/leopard-shark"],
    ["Rotfeuerfisch","Red lionfish","Pterois volitans","45 cm","Riffe und Wracks","Reefs and wrecks","Die Brustflossen bilden zwei gestreifte Fächer.","Its striped pectoral fins spread like fans.","https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/red-lionfish/"],
    ["Gelbschwanz-Schnapper","Yellowtail snapper","Ocyurus chrysurus","76 cm","Riffe des Westatlantiks","Western Atlantic reefs","Das gelbe Seitenband reicht bis zur gegabelten Schwanzflosse.","A yellow stripe runs along its side to the forked tail.","https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/yellowtail-snapper/"],
    ["Wimpelfisch","Longfin bannerfish","Heniochus acuminatus","25 cm","Indopazifische Riffe","Indo-Pacific reefs","Der weiße Wimpel gehört zur Rückenflosse.","The white streamer extends from its dorsal fin.","https://australian.museum/learn/animals/fishes/longfin-bannerfish-heniochus-acuminatus-linnaeus-1758/"],
    ["Polardorsch","Arctic cod","Boreogadus saida","40 cm","Arktische Gewässer","Arctic waters","Achte auf die drei kurzen Rückenflossen unter dem Eis.","Look for three short dorsal fins below the ice.","https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=124&genusname=Boreogadus&speciesname=saida"],
    ["Schützenfisch","Banded archerfish","Toxotes jaculatrix","30 cm","Mangroven und Flussmündungen","Mangroves and estuaries","Mit einem Wasserstrahl kann er Insekten von Zweigen holen.","It can knock insects off branches with a jet of water.","https://australian.museum/learn/animals/fishes/banded-archerfish-toxotes-jaculatrix/"],
    ["Silberflossenblatt","Silver moony","Monodactylus argenteus","25 cm","Brackwasser und Küsten","Estuaries and coasts","Von der Seite wirkt sein flacher Körper fast rautenförmig.","Seen from the side its thin body looks like a diamond.","https://australian.museum/learn/animals/fishes/diamondfish-monodactylus-argenteus/"],
    ["Quell-Aalmutter","Vent eelpout","Thermarces cerberus","22 cm","Hydrothermalquellen im Pazifik","Pacific hydrothermal vents","Achte auf die Wellenbewegung des langen, schmalen Körpers.","Watch the wave travel along its slender body.","https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=484&genusname=Thermarces&speciesname=cerberus"],
    ["Tiefseegarnele","Vent shrimp","Rimicaris exoculata","4–5 cm","Schwarze Raucher im Atlantik","Atlantic black smokers","Bakterien leben in der Kiemenkammer dieser hellen Garnele.","Bacteria live in the gill chamber of this pale shrimp.","https://animaldiversity.org/accounts/Rimicaris_exoculata/"],
    ["Meerbarbenkönig","Mediterranean cardinalfish","Apogon imberbis","15 cm","Felshöhlen im Mittelmeer","Mediterranean caves","Die großen Augen und die rote Farbe fallen im Halbdunkel auf.","Large eyes and a red body stand out in the dim light.","https://www.nausicaa.fr/en/my-visit/animals/cardinalfish"],
    ["Soldatenfisch","Crimson soldierfish","Myripristis murdjan","27 cm","Riffhöhlen und Überhänge","Reef caves and overhangs","Ein dunkler Saum folgt dem Kiemendeckel.","A dark band traces the edge of its gill cover.","https://australian.museum/learn/animals/fishes/crimson-soldierfish-myripristis-murdjan-forsskal-1775/"],
    ["Grasnadel","Broad-nosed pipefish","Syngnathus typhle","35 cm","Seegraswiesen im Ostatlantik","Eastern Atlantic seagrass beds","Die lange Schnauze und der grüne Körper verschwinden fast zwischen den Halmen.","Its long snout and green body blend into the seagrass.","https://www2.habitas.org.uk/marbiop-ni/species.php?item=ZG3780"],
    ["Weißgefleckter Kaninchenfisch","White-spotted spinefoot","Siganus canaliculatus","40 cm","Flache Seegraswiesen","Shallow seagrass beds","Helle Punkte säumen die Flanken bis zum Schwanz.","Light spots cover its sides all the way to the tail.","https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=344&genusname=Siganus&speciesname=canaliculatus"],
    ["Gelbflossen-Thunfisch","Yellowfin tuna","Thunnus albacares","1,8 m","Tropische Hochsee","Tropical open ocean","Zwischen den langen gelben Flossen und dem Schwanz sitzen kleine Flössel.","A row of small finlets lies between the long yellow fins and the tail.","https://www.fisheries.noaa.gov/species/pacific-yellowfin-tuna/seafood"],
    ["Goldmakrele","Mahi-mahi","Coryphaena hippurus","2,1 m","Warme Oberflächengewässer","Warm surface waters","Die blaue Rückenflosse reicht fast vom Kopf bis zum Schwanz.","A blue dorsal fin spans nearly the full length of the body.","https://australian.museum/learn/animals/fishes/mahi-mahi-coryphaena-hippurus-linnaeus-1758/"],
    ["Segelfisch","Sailfish","Istiophorus platypterus","3,4 m","Tropische Hochsee","Tropical open ocean","Das große Segel ist eine aufstellbare Rückenflosse.","Its sail is a tall dorsal fin that can fold down.","https://australian.museum/learn/animals/fishes/sailfish-istiophorus-platypterus/"],
    ["Blauer Flugfisch","Blue flyingfish","Exocoetus volitans","30 cm","Oberfläche tropischer Meere","Tropical surface waters","Die langen Brustflossen dienen beim Gleiten als Tragflächen.","Its elongated pectoral fins act as wings when gliding.","https://www.fishbase.org/summary/SpeciesSummary.php?id=1032&lang=English"],
    ["Halfterfisch","Moorish idol","Zanclus cornutus","24 cm","Tropische Fels- und Korallenriffe","Tropical rocky and coral reefs","Die röhrenförmige Schnauze ragt weit vor das Gesicht.","Its long tubular snout extends well beyond the face.","https://australian.museum/learn/animals/fishes/moorish-idol-zanclus-cornutus-linnaeus-1758/"],
    ["Flammen-Zwergkaiserfisch","Flame angelfish","Centropyge loricula","10 cm","Pazifische Riffe","Pacific reefs","Blaue Flossensäume rahmen die orangefarbenen Flanken ein.","Blue fin edges frame its bright orange sides.","https://nas.er.usgs.gov/queries/factsheet.aspx?SpeciesID=2591"],
    ["Riesenbeilfisch","Giant hatchetfish","Argyropelecus gigas","11 cm","Dämmerzone der Hochsee","Ocean twilight zone","Die Augen schauen nach oben. Am Bauch sitzen kleine Leuchtorgane.","Its eyes face upwards and small light organs line the belly.","https://australian.museum/learn/animals/fishes/giant-hatchetfish-argyropelecus-gigas/"],
    ["Gestreifter Marlin","Striped marlin","Kajikia audax","3,6 m","Tropischer und subtropischer Pazifik und Indischer Ozean","Tropical and subtropical Pacific and Indian oceans","Die blauen Querstreifen fallen auf, wenn er am Sardinenschwarm vorbeizieht.","Watch for the blue bars along its sides as it passes a sardine school.","https://www.fisheries.noaa.gov/species/striped-marlin"],
    ["Weihnachts-Junker","Christmas wrasse","Thalassoma trilobatum","30 cm","Flache Riffkanten im Indopazifik","Shallow Indo-Pacific reef margins","Bei ausgewachsenen Männchen können zwei Reihen blaugrüner Flecken auf roten Flanken erscheinen.","Adult males can show two rows of blue-green patches on red flanks.","https://fishesofaustralia.net.au/home/species/290"],
    ["Diadem-Husar","Crown squirrelfish","Sargocentron diadema","17 cm","Spalten und Überhänge im Korallenriff","Coral reef crevices and ledges","Tagsüber hält er sich meist im Schutz des Riffs auf. Nachts sucht er über dem Boden nach kleinen Krebstieren.","It shelters in the reef by day and searches the seabed for small crustaceans at night.","https://www.fishbase.se/FieldGuide/FieldGuideSummary.php?c_code=036&genusname=Sargocentron&speciesname=diadema"],
    ["Gelber Segelflossendoktor","Yellow tang","Zebrasoma flavescens","20 cm","Korallenriffe im Nordpazifik","North Pacific coral reefs","Auf dem gelben Schwanzstiel sitzt beidseits ein weißer, scharfer Dorn.","A sharp white spine sits on each side of the yellow tail base.","https://aqua.org/explore/animals/yellow-tang"],
    ["Blaugrüner Riffbarsch","Blue-green chromis","Chromis viridis","10 cm","Verzweigte Korallen in Lagunen","Branching corals in lagoons","Er wird auch Grünes Schwalbenschwänzchen genannt. Über Geweihkorallen bildet er große Schwärme.","These small damselfish gather in large schools above branching staghorn corals.","https://fishesofaustralia.net.au/home/species/329"]
  ];
  const swimmers=[27,30,31,32,33,34,37,38,40,44,46,47,49,50,51,52];
  const pace={27:22,28:24,29:12,30:32,31:24,32:28,33:20,34:24,35:15,36:11,37:19,38:17,39:14,40:22,41:44,42:37,43:31,44:43,45:22,46:23,47:16,49:31,50:18,51:20,52:24};
  const radius={28:54,29:40,35:39,36:38,39:42,41:48,42:47,43:63,44:33,45:38,48:62,49:36,50:29,51:28,52:23};
  function build(id,{hull,fin,oval,cable,eyes,flankDepth,skinFin,forkTail:fork,paddleTail,pectorals:pair,blade}){
    const white=0xfff3cf,ink=0x10213b,gold=0xffce36,sky=0xb0f2ff,silver=0xccdbde;
    if(id===49){
      // Terminal-phase Christmas wrasse. Two rows of green blocks follow
      // the body rings so that the pattern bends with the spine.
      const red=0xcf5059,green=0x398f89,mint=0x68b4a1;
      hull([[-26,0,0],[-23,3,2],[-20,4,3],[-18,5,4],[-14,6,4.5],[-12,7,5],
        [-8,8,5.5],[-6,8.5,6],[-2,9,6],[0,9,6.2],[4,9,6.2],[6,9,6],
        [10,8.3,5.8],[12,7.8,5.6],[16,7.2,5],[21,5.3,4,.7],[26,2,2,2],[28,0,0,2]],
        (i,v)=>{
          if(i>=13)return v>.58?0xd6946e:i===13?0xbe6142:0xb96b3d;
          if(v>.82)return 0xf0b799;
          if(i%2){
            const saddle=i===3||i===5||i===9||i===11;
            if(v<-.18&&(saddle||v>-.75))return green;
            if(v>.18&&v<(i===1||i===11?.55:.82))return mint;
          }
          return v<-.88?0xa03948:red;
        },20);
      paddleTail(-22,13,10,red,green);
      skinFin(false,[[-23,0,0],[-18,4,2],[-6,3,.8],[10,2,0],[16,0,0]],green);
      fin(red,mint,[[-23,2,0],[-18,9,0],[2,11,0],[6,6,0]]);
      pair(11,0,4.7,13,7,6,0x487e77,0x84b6a5);
      eyes(18,-1.7,4.7,2.4,gold);
      return;
    }
    if(id===50){
      // Crown squirrelfish. Slim white stripes narrow at the tail.
      const red=0xcb3840,frost=0xe7e5df;
      hull([[-20,0,0],[-18,2,2],[-14,4,3],[-9,7,4],[-4,9,5.6],[2,9.7,6],
        [8,9.4,6],[12,8.8,5.8],[17,7,5],[21,4,3,1],[24,0,0,2]],
        (i,v,j)=>{
          if(i>=6)return i===6&&v<.71?frost:v>.58?0xe58a79:red;
          const stripe=Math.min(j,23-j);
          return [3,5,8,10].includes(stripe)?frost:v<-.77?0x992530:red;
        },24);
      fork(-17,11,10,red,.39);
      skinFin(false,[[-18,0,0],[-14,5,1.3],[-9,2,1],[-4,0,0]],0xdb8278);
      fin(0x891127,0x42112c,[[-10,-5,0],[-7,-13,0],[5,-16,0],[10,-7,0]]);
      fin(frost,frost,[[-8,-12,0],[5,-15,0],[6,-13,0],[-8,-10,0]]);
      fin(red,0xe69687,[[-17,2,0],[-14,11,0],[2,7,0]]);
      pair(7,1,4.8,11,6,6,0xb94544,0xd78a77);
      eyes(14,-2,5,3.8,0xe7d9bd);
      return;
    }
    if(id===51){
      // Sail-like dorsal and anal fins, a narrow muzzle and a white caudal spine.
      const lemon=0xf9d624,amber=0xe8b928;
      hull([[-21,0,0],[-17,3,2],[-14,7,3.3],[-10,11,4.5],[-4,14,5.6],[4,14,6],
        [10,12,5.6],[14,9,4.6],[17,5,3,2],[23,2.1,2,4],[25,0,0,4]],
        (i,v)=>v>.64?0xf1c62a:v<-.47?0xffeb59:lemon,14);
      fork(-16,10,9,lemon,.79);
      skinFin(false,[[-21,0,0],[-14,7,2],[-4,6.5,2],[4,6,0],[14,0,0]],0xffe544);
      skinFin(true,[[-21,0,0],[-14,5,2],[-4,4,1],[4,3.8,0],[14,0,0]],amber);
      for(const d of [-1,1])oval(0xffffff,-15,0,d*3.1,3.1,.94,.72,0,5);
      pair(9,1,4.7,14,6,6,amber,lemon);
      eyes(12,-4,4.7,2.45,0xffc64b);
      return;
    }
    if(id===52){
      const jade=0x60b1ad;
      hull([[-16,0,0],[-13,2,1.3],[-9,5,3],[-4,7.6,4],[2,8.5,4.5],[7,7.5,4],
        [11,5.5,3],[15,2.6,2],[17,0,0]],
        (i,v)=>v<-.6?0x4e92ac:v<-.18?jade:v<.42?0x90d5bb:0xd1e8dc,12);
      fork(-12,10,7,0x70b0bd,.33);
      skinFin(false,[[-16,0,0],[-9,4,2],[-4,3,1],[7,2,0],[11,0,0]],0x74bebf);
      fin(jade,0xa8d8c6,[[-13,1,0],[-11,8,0],[3,7,0]]);
      for(const d of [-1,1])fin(0x669e9c,0xa0cebd,[[6,0,3.6*d],[2,-.4,6*d],
        [-3,1.4,8*d],[-4,3.6,8.4*d],[-1,4.7,7.8*d],[5,2.4,3.6*d]],1);
      eyes(10,-1,3.4,2.4,0xaffeef);
      return;
    }
    if(id===36){
      hull([[-24,0,0,6],[-18,3,3,3],[-13,4,4,0],[-8,5,4,-2],[-3,5,4,-3],[6,7,6,-3],[15,5,5,-2],[21,0,0,-3]],(i,v)=>i%2?0xb7d2d6:v<-.66?0xffbe94:white,8);
      fork(-21,7,5,silver,.84);
      for(const d of [-1,1]){
        for(let i=0;i<6;i++)cable([[10-3*i,1,d*3],[7-3*i,7,d*6],[3-3*i,12,d*6]],1,white,20+i%3);
        cable([[14,-4,3*d],[22,-8,6*d],[38,-10,11*d]],.7,white,26);
        cable([[13,-2,3*d],[20,1,5*d],[29,7,10*d]],.9,silver,26);
      }
      return;
    }
    if(id===35||id===39){
      const pipe=id===39,green=0x6da468;
      hull(pipe?[[-34,0,0],[-30,1,1],[-13,2.1,2],[-4,3,2],[9,3,2.6],[18,2,2],[22,4,3,-1],[26,2,2,-1],[40,1.3,1.4,-1],[41,0,0,-1]]:
        [[-39,0,0],[-32,2,1],[-20,4,2],[-3,6,4],[12,7,6],[22,6,5],[29,2,3],[30,0,0]],
        (i,v)=>pipe?(v>.55?0xcecf7e:i%2?green:0x53885f):v<-.28?0x948ba6:v>.42?white:0xeac4ad,9);
      if(pipe){
        fork(-31,5,3,green,.88);
        for(const d of [-1,1])fin(0x839c6b,0xb7bd84,[[20,-.4,2*d],[17,-1,3.4*d],
          [15,1,5*d],[16,2.6,4.8*d],[20,1.2,2*d]],1,.4);
        skinFin(false,[[-13,0,0],[-4,3.8,4],[9,0,0]],0x9dad71);
        for(let i=-5;i<5;i++)cable([[i*3,-1.7,1.8],[i*3,1.7,1.8]],.43,0xe5cc75);
      }else{
        skinFin(false,[[-39,0,0],[-32,2.4,1],[-20,3.8,1],[-3,3.1,.5],[12,0,0]],0xb59ba7);
        pair(15,1,4,10,5,6,0xb2898a,white);
      }
      eyes(22,pipe?-2:-1.6,pipe?2.85:5,pipe?1.2:1.55,gold);return;
    }
    if([28,41,42,43,48].includes(id)){
      const shark=id===28,tuna=id===41,mahi=id===42,sail=id===43,marlin=id===48;
      const back=shark?0x857867:tuna?0x153961:mahi?0x049982:0x1f4881;
      const side=shark?0xc4aa89:tuna?0x48799e:mahi?0x8bd547:0x378bb6;
      const h=tuna?12:mahi?10:marlin?8:7;
      const body=[[-34,0,0],[-31,2,2],[-24,3,3],[-18,h*.45,4],[-12,h*.7,6],[-7,h*.85,7],[0,h,8],[6,h,8],[12,h,8],[18,h*.95,7],[24,h*.78,6],[30,h*.52,4],[36,0,0,1]];
      if(mahi)body.splice(9,4,[21,11,7,-1],[28,10,6,-2],[31,8,5,-1],[34,4,3,2],[36,0,0,4]);
      hull(body,(i,v)=>{
        if(shark&&v<-.25&&[2,4,6,8,10].includes(i))return 0x40393e;
        if(mahi)return v<-.35?back:v<.25?side:v<.77?gold:0xffeac0;
        if(tuna&&Math.abs(v)<.14)return 0xf6c84c;
        return v<-.33?back:v<.28?side:silver;
      },14);
      fork(-31,shark?21:15,shark?14:18,mahi||tuna?gold:back,shark?.3:.18,shark?.65:1);
      if(shark){
        for(const x of [-18,3])fin(back,0x645c57,[[x-9,-2,0],[x-8,x<0?-11:-17,0],[x+6,-3,0]]);
        for(const d of [-1,1])for(let i=0;i<7;i++)oval(0x322c34,-14+i*5,1.3,flankDepth(body,-14+i*5,1.3,14)*d,1.35,1.35,1,0,5);
      }
      if(mahi){
        skinFin(false,[[-31,0,0],[-24,3.8,.7],[-7,4.4,1],[12,4.8,1],[21,4,0],[31,0,0]],0x1077aa);
        for(const d of [-1,1])for(let i=0;i<8;i++)oval(0x10768a,-11+i*4,i%2?2:-2,flankDepth(body,-11+i*4,i%2?2:-2,14)*d,.85,.85,.67,0,5);
      }
      if(tuna){
        fin(back,0x327396,[[0,-10,0],[9,-20,0],[11,-10,0]]);
        for(const d of [-1,1]){
          fin(gold,0xffe671,[[0,d*10,0],[-21,d*17,0],[-11,d*7,0]]);
          for(let i=0;i<5;i++){
            const x=-13-i*4,y=d*(7.5-i*1.25);
            fin(gold,gold,[[x+2,y,0],[x-2,y+d*3,0],[x-1,y*.55,0]]);
          }
        }
      }
      if(marlin){
        hull([[26,2.4,2],[57,.68,.54],[60,0,0]],back,8);
        skinFin(false,[[-24,0,0],[-12,4,1],[0,4,.5],[12,11,1],[18,0,0]],0x235c97);
        fin(back,side,[[-26,-2,0],[-21,-6,0],[-19,-2,0]]);
        for(const d of [-1,1])for(let i=0;i<9;i++){
          const x=-19+i*4.5,u=Math.min(1,(x+34)/26);
          const stripe=[[x,-6*u],[x+1,-u],[x+1.5,2*u]];
          cable(stripe.map(([sx,sy])=>[sx,sy,d*flankDepth(body,sx,sy,14)]),.78,0x59d7fd);
        }
      }
      if(sail){
        hull([[27,2.3,2],[61,.44,.44],[63,0,0]],back,7);
        for(let i=0;i<11;i++){
          const x=17-i*3.6,y=-8+Math.max(0,i-6)*1.3;
          const lift=j=>-11-20*Math.sin(.25+j*.24);
          fin(i%2?0x19519b:0x143d89,0x1d6cb2,[[x,y+3,0],[x-2,lift(i),0],[x-5.7,lift(i+1),0],[x-3.6,y+3,0]],30);
          if(i>0&&i<10)for(const d of [-1,1])oval(0x40b8e3,x-3,lift(i)+5,d*.15,.86,1,.82,30,5);
        }
      }
      pair(13,1,6,tuna?23:19,shark?20:12,shark?9:5,back,side);
      eyes(mahi?26:24,0,mahi?6.8:5.8,1.9,white);return;
    }
    if(id===44){
      hull([[-22,0,0],[-17,2,2],[-2,5,4],[12,5,4],[23,1,1],[24,0,0]],(i,v)=>v<-.3?0x195db2:v>0?white:0x46d5ea,10);
      fork(-17,10,6,0x278ac0,.25,1.85);
      // Broad, swept pectoral wings fold in from the outer span.
      for(const side of [-1,1]){
        const rows=[[3,11,5,-1,1.7],[8,8.5,-4,-1.3,2],[13,3,-12,-.9,2.4],
          [18,-5,-19,.2,2.8],[22,-14,-22,1.3,3],[24,-22,-22,2.4,2.4]]
          .map(([z,fore,aft,top,bottom])=>[[fore,top,z*side],[aft,bottom,z*side]]);
        blade(0x479fce,0xadeff7,rows,[0,-1,0],.85,31);
      }
      eyes(16,-.6,3,1.77,sky);return;
    }
    if(id===47){
      // A narrow caudal peduncle flows into the deep, silver belly.
      const back=0x203f5b,flank=0x82bbd7;
      hull([[-21,0,0],[-18,1.6,1.3],[-13,2.4,1.9],[-9,3.8,2.6,.5],
        [-6,6.6,3.4,1.8],[-3,10.1,4.4,3.1],[1,12.5,5,3],[6,13,5.6,2.4],
        [11,12,5.1,1],[16,9.5,4.2,-.4],[20,5,2.9,-1],[23,0,0,-1.7]],
        (i,v)=>v<-.6?back:v<-.23?0x467c9c:v<.18?flank:v<.65?0xb7e6ec:0x74c9dc,14);
      fork(-18,10,7,0x497894);
      skinFin(false,[[-18,0,0],[-9,9,1],[-3,3,0],[6,0,0]],0x355b79);
      fin(0x376682,0x4788a7,[[-14,.5,0],[-11,10,0],[-3,13,0],[1,6,0]]);
      for(const d of [-1,1])fin(back,flank,[[9,1,4.4*d],[5,1.6,7*d],[-3,4,10*d],
        [-4,6.6,10.6*d],[0,7.7,9.5*d],[8,4.3,4.4*d]],1);
      for(const d of [-1,1]){
        for(const [x,y,z] of [[-2,12,2.5],[1,13.4,2.8],[4,13.6,2.8],[7,13,3],[10,11.8,3],[13,10,2.65]])
          oval(0x18ffaff,x,y,d*z,.88,.84,.83,0,5);
      }
      // Seat the upward-looking eyes in the brow; the surrounding head forms the socket.
      eyes(13,-8.6,3.05,3.35,0xaacccd,.86);
      return;
    }
    // Side profiles, dorsal colour, flank, belly and tail.
    const [h,back,side,belly,tail]={
      27:[16,0xff6824,0xff9023,0xffb238,0xef5918],
      29:[14,0xa13d28,0xca542b,0xff985b,0xb14b34],
      30:[9,0x538da1,0x97c6d2,white,gold],
      31:[18,white,white,white,gold],
      32:[8,0x6a868a,0x95afb2,0xeaf0e5,0x637b85],
      33:[12,0x9c9b64,0xd7d8ac,white,0xe6bf41],
      34:[19,0xa6cccc,0xc1ebf5,white,0xffdc58],
      37:[10,0xc3412e,0xff6040,0xff9865,0xef8156],
      38:[15,0xb33839,0xde4a39,0xf78a6d,0xc64648],
      40:[13,0x597457,0x9baf60,0xe7d990,0xe4c64d],
      45:[18,white,white,white,ink],
      46:[13,0xe73111,0xff6419,0xff8a19,0xf53f19]
    }[id];
    const deep=h>=16,depth=deep?6:7;
    const sections=Array.from({length:15},(_,i)=>{
      const x=-19+i*3,k=Math.sin(Math.PI*i/14)**.72;
      return [x,Math.max(i===0?.12:0,k)*h,Math.sqrt(k)*depth];
    });
    hull(sections,(i,v)=>{
      if(id===29&&i%3===0)return white;
      if(id===30&&Math.abs(v)<.27)return gold;
      if(id===31&&([2,3,4,9,10,11].includes(i)))return ink;
      if(id===33&&[3,6,9,12].includes(i)&&v<(i===12?.8:.12))return ink;
      if(id===34&&[8,11].includes(i))return ink;
      if(id===38&&i===9)return ink;
      if(id===45){
        if(i<4||i===9||i===10)return ink;
        if(i>4&&i<8)return gold;
      }
      if(id===46&&[2,5,8,9,12].includes(i)&&v<.35)return 0x321732;
      return v<-.53?back:v>.46?belly:side;
    },12);
    fork(-17,deep?9:11,h*.52+3,tail,[27,29,46].includes(id)?.87:.42);
    if(id===31||id===45){
      skinFin(false,[[-13,0,0],[-4,3,0],[5,8,0],[11,0,0]],white);
      cable([[5,-16,0],[6,-23,0],[-5,-31,0],[-18,-29,0],[-30,-33,0]],1.8,white,32);
      fin(gold,gold,[[-19,-2,0],[-15,-16,0],[0,-16,0]]);
      if(id===45)hull([[16,3,3,4],[28,2,2,6],[31,0,0,6]],white,7);
    }else if(id===29){
      for(let i=0;i<10;i++){
        const x=12-3*i;
        const root=-.6*h*Math.sin(Math.PI*(x+19)/42)**.72;
        fin(0xb53829,white,[[x,root,0],[x-8,-29+Math.abs(i-4)*2,0],[x-3,root*.8,0]],32);
      }
      // Adjacent rays open from the gill cover. Short cross sections let
      // the striped fan flex across its span while keeping the bases still.
      for(const d of [-1,1])for(let i=0;i<7;i++){
        const tip=-14+i*5;
        const rows=[0,.35,.7,1].map(u=>{
          const x=8-24*u,y=1+(tip-1)*u;
          return [[x,y, d*(5+20*u)],[x-2+4*u,y+1+3.8*u,d*(5+19*u)]];
        });
        blade(i%2?white:back,side,rows,[0,0,d],.55,1);
      }
    }else if(id===32){
      for(const [aft,peak,fore,rise] of [[-19,-16,-10,5.8],[-10,-7,-1,5],[2,5,11,5.5]]){
        skinFin(false,[[aft,0,0],[peak,rise,2],[fore,0,0]],side);
      }
      cable([[17,2,1],[17.4,6,1],[18,10,1]],.75,white);
    }else{
      const colour=id===46?0x476add:id===34||id===40?gold:back;
      const tall=id===34||id===40;
      skinFin(false,[[-19,0,0],[-13,h*(tall?.62:.5),2.7],[-4,h*.3,1.1],[5,3,.6],[14,0,0]],colour);
      skinFin(true,[[-19,0,0],[-10,h*(tall?.46:.34),3],[-1,h*.14,1],[8,0,0]],colour===back?side:colour);
    }
    if(id===40)for(const d of [-1,1]){
      for(let i=0;i<6;i++){
        const x=-9+i*2.7,y=1.9*Math.sin(5*i);
        oval(white,x,y,d*flankDepth(sections,x,y,12),1.15,1.1,.9,0,5);
      }
    }
    if(id!==29)pair(9,1,deep?5:5.7,12,6,6,back,side);
    eyes(14,-h*.16,5.6,[37,38].includes(id)?4.2:2.56,id===37?gold:white);
  }
  return {entries,swimmers,pace,radius,build};
})();
