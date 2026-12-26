// Lokalni primeri. Postojeće objave i nacrti se ne menjaju pri ponovnom pokretanju.
type GuideExample = {
  slug:string,title:string,topic:string,featureRank?:number,image:string,products:string[],
  summary:string,body:string,
  sections:{heading:string,text:string,photo?:string,caption?:string,tip?:string}[],
}
export const guideExamples:GuideExample[] = [
  {
    slug:'izbor-preklopnog-noza',title:'Kako izabrati preklopni nož?',topic:'Izbor modela',featureRank:1,
    image:'slika-3.jpg',products:['tara','morava','bistrica'],
    summary:'Od oblika drške do načina sklapanja, nekoliko detalja pravi veliku razliku u svakodnevnoj upotrebi.',
    body:'Dva preklopna noža slične dužine mogu sasvim različito da leže u ruci. Kad porediš modele na ekranu, prvo pogledaj njihove proporcije. Na fotografiji sa strane najbolje se vide linija drške i mesto na kome se ona spaja sa sečivom.',
    sections:[
      {heading:'Počni od drške',text:'Obrati pažnju na prelaz između prednjeg i zadnjeg dela drške. Na užim modelima često je gotovo ravan. Kod zaobljenih drški sredina je naglašena i ispunjava veći deo dlana.\n\nPogled odozgo otkriva i debljinu, detalj koji se na bočnoj fotografiji lako previdi.',
        tip:'Za poređenje izaberi predmet s drškom koja ti već odgovara i izmeri je na najširem delu.'},
      {heading:'Tekstura i materijal',text:'Drvo može da ima sitne, gotovo paralelne linije ili šare koje prate obrise godova. Čak i dva primerka istog modela mogu se razlikovati po boji i rasporedu tih linija.\n\nKod reljefnih obloga pogledaj koliko su izraženi useci i da li se tekstura nastavlja sve do ivica.',
        photo:'slika-4.jpg',caption:'Različite teksture i završne obrade na paru preklopnih modela.'},
      {heading:'Proveri dimenzije sklopljenog modela',text:'Ukupna dužina otvorenog noža govori samo deo priče. Za odlaganje su bitne mere sklopljenog modela, zajedno sa kopčom ako je ima. Proveri i masu u specifikaciji, jer dva modela sličnih dimenzija mogu imati veoma različite obloge i unutrašnju konstrukciju.'},
      {heading:'Šta se dobija u pakovanju?',text:'Futrola ili kutija na fotografiji ponekad je deo ambijenta. Pre naručivanja proveri opis sadržaja pakovanja i uputstvo za konkretan mehanizam sklapanja. Ako neki podatak nedostaje, pošalji prodavcu šifru modela i pitanje.'},
    ],
  },
  {
    slug:'kuhinjski-set',title:'Šta čini dobar kuhinjski set?',topic:'Izbor modela',featureRank:3,
    image:'slika-2.jpg',products:['kuhinjski-set'],
    summary:'Pogledaj koje oblike već koristiš, kako su raspoređeni u stalku i koliko prostora traže na radnoj ploči.',
    body:'Setovi se često porede po broju delova. Za početak razmisli koje noževe najčešće vadiš iz fioke tokom pripreme jednog obroka.',
    sections:[
      {heading:'Oblici koje koristiš',text:'Ako često pripremaš povrće, verovatno već imaš omiljenu kombinaciju većeg i manjeg noža. Proveri da li set sadrži oba oblika i da li su ti potrebni ostali delovi.'},
      {heading:'Mesto za stalak',text:'Proveri širinu i dubinu postolja. Iznad stalka ostavi dovoljno prostora da možeš da izvadiš i najduži komad.',tip:'Izmeri razmak između radne ploče i donje ivice visećeg elementa.'},
    ],
  },
  {
    slug:'odrzavanje-futrole',title:'Nega kožne futrole',topic:'Održavanje',
    image:'slika-13.jpg',products:['gorski-javor'],
    summary:'Kako da sačuvaš oblik, šavove i prirodnu boju kože između dva korišćenja.',
    body:'Na kožnoj futroli prvi tragovi svakodnevne upotrebe obično se vide uz prevoj i oko dugmeta. Pre čišćenja proveri kakvu završnu obradu ima koža.',
    sections:[
      {heading:'Prašina oko šavova',text:'Mekom suvom četkom ukloni prašinu duž ivica. Proveri uputstvo proizvođača pre nanošenja bilo kog sredstva.',tip:'Sredstvo namenjeno glatkoj koži može da promeni izgled brušene kože.'},
      {heading:'Vreme za sušenje',text:'Vlažnu futrolu ostavi praznu na prozračnom mestu, dalje od direktnog sunca i radijatora. Sačekaj da se osuši i unutrašnjost.'},
    ],
  },
  {
    slug:'detalji-zavrsne-obrade',title:'Čelik pod svetlom',topic:'Materijali',featureRank:2,
    image:'greben-demo.png',products:['crni-greben','senka','ruska-finka'],
    summary:'Kako ugao svetla menja izgled čelika i na šta da obratiš pažnju kada porediš fotografije.',
    body:'Ista površina može na jednoj fotografiji izgledati skoro crno, a na drugoj srebrnasto. Razlog je često položaj izvora svetla u odnosu na metal.',
    sections:[
      {heading:'Linije na metalu',text:'Na satenastoj površini svetlost prati sitne linije obrade. Njihov smer najlakše se primećuje na krupnoj fotografiji, tamo gde svetliji ton prelazi u senku.',photo:'slika-17.jpg',caption:'Detalj površine sečiva na svetloj pozadini.'},
      {heading:'Odraz i kontrast',text:'Na poliranoj površini često se jasno ocrtava ambijent. Tamna pozadina zato može da ostavi širok tamni pojas duž sečiva.',tip:'Za podatak o vrsti čelika pogledaj specifikaciju modela. Sjaj i šara sami po sebi nisu dovoljni.'},
    ],
  },
]
