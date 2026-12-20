export interface BuyerBenchmarkQuery {
  readonly key: string;
  readonly cluster: string;
  readonly query: string;
  readonly expectedSlugs: readonly string[];
}

/**
 * 40 ikke-merkevarebaserte norske kjøperspørsmål på tvers av Utekos sine 8 viktigste
 * kommersielle intensjonsklynger (brukes for å teste sannsynligheten for at Google AI,
 * ChatGPT Search og produktfeeder kobler spørsmålet til riktig Utekos-side).
 */
export const UTEKOS_BUYER_BENCHMARK_QUERIES: readonly BuyerBenchmarkQuery[] = [
  // 1. Hytte & kaldt inneklima
  {
    key: "hytte-kald-ankomst",
    cluster: "Hytte & kaldt gulv",
    query: "hva holder meg varm på kald hytte om vinteren før peisen har varmet opp",
    expectedSlugs: ["utekos-dun", "utekos-techdown", "kategori-hytte"],
  },
  {
    key: "hytte-uten-strom",
    cluster: "Hytte & kaldt gulv",
    query: "varmt plagg til hytte uten innlagt strøm og trekkfullt gulv",
    expectedSlugs: ["utekos-dun", "utekos-techdown", "uteguiden/hvordan-holde-varmen-ute"],
  },
  {
    key: "hytte-alternativ-til-pledd",
    cluster: "Hytte & kaldt gulv",
    query: "varm kåpe eller heldekkende varmeplagg i stedet for ullpledd på hytta",
    expectedSlugs: ["utekos-techdown", "utekos-dun", "utekos-mikrofiber"],
  },
  {
    key: "hytte-morgenkaffe-ute",
    cluster: "Hytte & kaldt gulv",
    query: "plagg til å sitte ute på hytteveggen med morgenkaffe i kuldegrader",
    expectedSlugs: ["utekos-techdown", "utekos-dun"],
  },
  {
    key: "hytte-strombrudd-beredskap",
    cluster: "Hytte & kaldt gulv",
    query: "hvordan holde varmen hjemme eller på hytten ved strømbrudd om vinteren",
    expectedSlugs: ["utekos-techdown", "utekos-dun", "uteguiden/hvorfor-blir-man-kald"],
  },

  // 2. Bobil & camping
  {
    key: "bobil-pakkbart-varmeplagg",
    cluster: "Bobil & camping",
    query: "lett og pakkbart varmeplagg som tar liten plass i bobil og campingvogn",
    expectedSlugs: ["utekos-mikrofiber", "utekos-stapper", "kategori-camping-og-bobil"],
  },
  {
    key: "bobil-nbcc-fordel",
    cluster: "Bobil & camping",
    query: "varmeplagg for medlemmer i Norsk Bobil og Caravan Club NBCC",
    expectedSlugs: ["nbcc-medlemsfordel", "kategori-camping-og-bobil"],
  },
  {
    key: "bobil-fortelt-hostkveld",
    cluster: "Bobil & camping",
    query: "holde varmen utenfor bobilen og i fortelt på kjølige høstkvelder",
    expectedSlugs: ["utekos-techdown", "utekos-mikrofiber", "kategori-camping-og-bobil"],
  },
  {
    key: "camping-vinterlagring-utstyr",
    cluster: "Bobil & camping",
    query: "tips til vinterlagring av bobil og campingvogn før kulden kommer",
    expectedSlugs: ["uteguiden/vinterlagring-av-campingvogn-og-bobil"],
  },
  {
    key: "camping-komprimere-sovepose",
    cluster: "Bobil & camping",
    query: "kompresjonsbag med stropper for å spare plass til sovepose og klær i bobil",
    expectedSlugs: ["utekos-stapper"],
  },

  // 3. Terrasse & balkong
  {
    key: "terrasse-forlenge-sesongen",
    cluster: "Terrasse & balkong",
    query: "hvordan forlenge terrassesesongen utover høsten uten dyr terrassevarmer",
    expectedSlugs: ["uteguiden/hvordan-forlenge-terassesesongen", "kategori-terrasse", "utekos-techdown"],
  },
  {
    key: "terrasse-balpanne-gnister",
    cluster: "Terrasse & balkong",
    query: "flammehemmende varmeplagg som tåler gnister rundt bålpannen",
    expectedSlugs: ["utekos-mikrofiber", "utekos-dun"],
  },
  {
    key: "terrasse-fuktig-kystklima",
    cluster: "Terrasse & balkong",
    query: "syntetisk varmeplagg som varmer selv i fuktig kystvær på vestlandet",
    expectedSlugs: ["utekos-techdown", "utekos-mikrofiber", "uteguiden/cloudweave"],
  },
  {
    key: "terrasse-justere-lengde-parkas",
    cluster: "Terrasse & balkong",
    query: "3-i-1 varmeplagg som kan heises opp fra full lengde til parkas når man går",
    expectedSlugs: ["utekos-techdown", "utekos-mikrofiber", "utekos-dun"],
  },
  {
    key: "terrasse-glamping-komfort",
    cluster: "Terrasse & balkong",
    query: "bekledning for glamping i Norge på kalde kvelder i telt eller dome",
    expectedSlugs: ["uteguiden/glamping-i-norge", "uteguiden/hva-er-glamping", "utekos-dun"],
  },

  // 4. Isbading & helårsbading
  {
    key: "isbad-skiftekape-vanntett",
    cluster: "Isbading & helårsbading",
    query: "vanntett og vindtett skiftekåpe med sherpafleece til isbading og vinterbad",
    expectedSlugs: ["comfyrobe", "uteguiden/hydroguard", "uteguiden/sherpacore"],
  },
  {
    key: "isbad-over-vatdrakt",
    cluster: "Isbading & helårsbading",
    query: "romslig kåpe å trekke rett utenpå vått badetøy eller våtdrakt etter bad",
    expectedSlugs: ["comfyrobe"],
  },
  {
    key: "isbad-vannsoyle-8000",
    cluster: "Isbading & helårsbading",
    query: "badekåpe for utendørs bruk i kraftig regn og vind med 8000 mm vannsøyle",
    expectedSlugs: ["comfyrobe", "uteguiden/hydroguard"],
  },
  {
    key: "isbad-absorbere-fukt",
    cluster: "Isbading & helårsbading",
    query: "fleecefôret ytterjakke som absorberer restfuktighet fra huden etter bading",
    expectedSlugs: ["comfyrobe", "uteguiden/sherpacore"],
  },
  {
    key: "isbad-boblebad-utendors",
    cluster: "Isbading & helårsbading",
    query: "varm kåpe til bruk før og etter utendørs boblebad eller badstue om vinteren",
    expectedSlugs: ["comfyrobe", "utekos-mikrofiber"],
  },

  // 5. Båt & sjøliv
  {
    key: "bat-kjolig-kveld-cockpit",
    cluster: "Båt & sjøliv",
    query: "vindtett varmeplagg for kjølige kvelder i båten og på seiltur",
    expectedSlugs: ["utekos-mikrofiber", "comfyrobe", "utekos-techdown"],
  },
  {
    key: "bat-hurtigtorkende-syntetisk",
    cluster: "Båt & sjøliv",
    query: "hurtigtørkende varmeplagg som ikke klapper sammen av sjøsprøyt og fukt i båt",
    expectedSlugs: ["utekos-mikrofiber", "utekos-techdown", "comfyrobe"],
  },
  {
    key: "bat-kompakt-stuverom",
    cluster: "Båt & sjøliv",
    query: "lett varmeplagg på 1 000–1 100 g som kan komprimeres i lite stuverom i båt",
    expectedSlugs: ["utekos-mikrofiber", "utekos-stapper"],
  },
  {
    key: "bat-toveis-glidelas-sitte",
    cluster: "Båt & sjøliv",
    query: "langt ytterplagg med toveis YKK-glidelås og splitter for bevegelse om bord",
    expectedSlugs: ["comfyrobe", "utekos-dun", "uteguiden/ykk"],
  },
  {
    key: "bat-allergivennlig-uten-dun",
    cluster: "Båt & sjøliv",
    query: "vegansk og allergivennlig varmeplagg uten animalsk dun for personer med dunallergi",
    expectedSlugs: ["utekos-mikrofiber", "utekos-techdown"],
  },

  // 6. Sidelinjen, tribune & hundelufting
  {
    key: "sidelinjen-fotballkamp-barn",
    cluster: "Sidelinjen & hundelufting",
    query: "holde varmen på kalde tribuner og på sidelinjen under fotballkamp høst og vinter",
    expectedSlugs: ["utekos-techdown", "comfyrobe", "utekos-mikrofiber", "utekos-dun"],
  },
  {
    key: "hundelufting-morgenkulde",
    cluster: "Sidelinjen & hundelufting",
    query: "lang varm jakke med refleks til rask morgentur med hunden i regn og kulde",
    expectedSlugs: ["comfyrobe", "utekos-techdown"],
  },
  {
    key: "pendling-utenpa-dress",
    cluster: "Sidelinjen & hundelufting",
    query: "pen vanntett frakk med varm fleeceinnside som passer utenpå dress i hverdagen",
    expectedSlugs: ["comfyrobe"],
  },
  {
    key: "varmemuffe-kalde-hender",
    cluster: "Sidelinjen & hundelufting",
    query: "varmeplagg med innebygd fôret varmemuffe for frosne hender utendørs",
    expectedSlugs: ["utekos-techdown", "utekos-mikrofiber", "utekos-dun"],
  },
  {
    key: "ull-innerst-lag-pa-lag",
    cluster: "Sidelinjen & hundelufting",
    query: "hva bør man ha innerst mot huden under ytterplagg for å ikke fryse ute",
    expectedSlugs: ["uteguiden/hva-skal-man-ha-innerst", "uteguiden/hvordan-holde-varmen-ute"],
  },

  // 7. Jakt, isfiske & foto i kulden
  {
    key: "isfiske-stillesittende-kulde",
    cluster: "Jakt, isfiske & foto",
    query: "ekstra varmt overtrekksplagg til isfiske og posteringsjakt når man sitter stille",
    expectedSlugs: ["utekos-dun", "utekos-mikrofiber"],
  },
  {
    key: "fotooppdrag-nordlys-vinter",
    cluster: "Jakt, isfiske & foto",
    query: "varmeplagg for nattfotografering og fotooppdrag ute i streng vinterkulde",
    expectedSlugs: ["utekos-dun", "utekos-mikrofiber"],
  },
  {
    key: "topptur-restitusjonsplagg-pause",
    cluster: "Jakt, isfiske & foto",
    query: "varmt pause- og restitusjonsplagg med 650 fillpower dun etter topptur og skitur",
    expectedSlugs: ["utekos-dun"],
  },
  {
    key: "hengekoye-overnatting-varme",
    cluster: "Jakt, isfiske & foto",
    query: "varmeplagg som dekker hele kroppen og føttene til camping og hengekøye",
    expectedSlugs: ["utekos-dun", "utekos-techdown"],
  },
  {
    key: "dun-vs-syntetisk-isolasjon",
    cluster: "Jakt, isfiske & foto",
    query: "forskjellen på hydrofobisk syntetisk dun og vanlig andedun i fuktig vær",
    expectedSlugs: ["uteguiden/cloudweave", "utekos-techdown", "utekos-dun"],
  },

  // 8. Gave, størrelse, frakt & vedlikehold
  {
    key: "gave-til-den-som-har-alt",
    cluster: "Gave & kjøpsvilkår",
    query: "praktisk julegave eller bursdagsgave til voksne og foreldre som har alt",
    expectedSlugs: ["uteguiden/julegaven-til-den-som-har-alt", "utekos-techdown"],
  },
  {
    key: "storrelse-hoyde-180-unisex",
    cluster: "Gave & kjøpsvilkår",
    query: "hvilken størrelse i unisex varmeplagg passer for en person på 180 cm",
    expectedSlugs: ["utekos-techdown", "support-size-guide"],
  },
  {
    key: "frakt-gratis-storrelsesbytte",
    cluster: "Gave & kjøpsvilkår",
    query: "hva koster frakt i Norge og er det gratis bytte av størrelse ved feilkjøp",
    expectedSlugs: ["support-shipping-returns"],
  },
  {
    key: "vaske-dunplagg-maskin",
    cluster: "Gave & kjøpsvilkår",
    query: "hvordan vaske og tørke varmeplagg med dun eller syntetisk fyll riktig",
    expectedSlugs: ["support-maintenance", "utekos-dun", "utekos-techdown"],
  },
  {
    key: "norsk-merkevare-bergen-varmeplagg",
    cluster: "Gave & kjøpsvilkår",
    query: "hvem står bak det norske varmeplagget fra Bergen grunnlagt av Erling Holthe",
    expectedSlugs: ["support-about", "utekos-dun"],
  },
];
