export interface FAQItem {
  question: string;
  answer: string;
  category?: string;
  highlight?: boolean;
}

export const TECH_DOWN_FAQ_ITEMS: readonly FAQItem[] = [
  {
    question: "Hva mener dere egentlig med 3-i-1 funksjonalitet?",
    answer:
      "Utekos TechDown™ er ett integrert varmeplagg – ikke en ytterjakke med løs innerjakke. Med YKK® Dual V-Zip™ og det innvendige heisesystemet veksler du sømløst mellom fulldekket modus over bena når du sitter i ro, oppfestet modus for rask mobilitet, eller låst i parkasmodus for varig bevegelsesfrihet.",
    category: "Funksjon",
  },
  {
    question: "På hvilken måte er CloudWeave™ bedre enn tradisjonell dun?",
    answer:
      "Tradisjonell dun kollapser og mister isolasjonsevnen når den blir fuktig. CloudWeave™ er en hydrofobisk syntetisk polyesterisolasjon (520 g i Liten, 620 g i Middels, 720 g i Stor og 820 g i Større) som beholder loftet og varmen i fuktig kyst- og ruskevær, samtidig som plagget tørker raskt.",
    category: "Materiale",
    highlight: true,
  },
  {
    question: "Hva gjør jeg hvis jeg har valgt feil størrelse?",
    answer:
      "Pakk varen tilbake i originalemballasjen og registrer returen i vår portal. Vi dekker returfrakten ved bytte, slik at du raskt og kostnadsfritt får riktig passform til din neste tur.",
    category: "Kjøp & Retur",
  },
  {
    question: "Ved hvilken årstid kan jeg bruke Utekos TechDown™?",
    answer:
      "TechDown™ er konstruert for det skandinaviske halvåret med kuldegrader. Den presterer optimalt fra sen høst til tidlig vår, og fungerer utmerket som ditt ess i ermet når den kalde, sta norske trekken smyger seg frem når du koser deg som mest midt i fellesferien.",
    category: "Bruk",
  },
  {
    question:
      "Hvordan vedlikeholder jeg Utekos TechDown™ for å bevare egenskapene over tid?",
    answer:
      "Maskinvask plagget ved behov på skånsomt program (maks 30 °C) med mildt flytende vaskemiddel uten enzymer eller blekemiddel, og unngå skyllemiddel. Unngå tørketrommel – heng plagget opp til lufttørking; både Luméa™-nylonet (38 g/m²) og den hydrofobiske CloudWeave™-isolasjonen tørker raskt i romtemperatur. Oppbevar plagget tørt og luftig (ukomprimert) ved langtidslagring.",
    category: "Vedlikehold",
  },
];
