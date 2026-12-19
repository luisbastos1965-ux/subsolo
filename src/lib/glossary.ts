export interface GlossaryEntry {
  term: string;
  definition: string;
}

export const MB1_T2_GLOSSARY = {
  macico_hesperico: {
    term: "Maciço Hespérico",
    definition:
      "Unidade morfoestrutural mais antiga e extensa de Portugal Continental, formada por rochas duras (granitos e xistos). Concentra a maioria dos minerais metálicos, rochas ornamentais e águas termais.",
  },
  recursos_endogenos: {
    term: "Recursos Endógenos",
    definition:
      "Bens ou recursos naturais próprios de um país ou região (como minerais, rochas ornamentais, águas termais e energia geotérmica), que geram riqueza e desenvolvimento local.",
  },
  recursos_exogenos: {
    term: "Recursos Exógenos",
    definition:
      "Bens ou recursos disponíveis noutros países ou regiões que Portugal importa. No setor energético (petróleo e gás natural), geram uma dependência externa entre 70% e 90%.",
  },
  jazida: {
    term: "Jazida",
    definition:
      "Depósito natural (à superfície ou em profundidade) com grande concentração de minério, cujo valor económico justifica a sua exploração.",
  },
  industria_extrativa: {
    term: "Indústria Extrativa",
    definition:
      "Ramo da indústria dedicado à extração de recursos minerais e rochas em estado bruto diretamente da Natureza (em minas ou pedreiras).",
  },
  termalismo: {
    term: "Termalismo",
    definition:
      "Aproveitamento sustentável das águas minerais e termais para fins terapêuticos, bem-estar e lazer em estâncias termais, com baixo impacto ambiental.",
  },
  energia_geotermica: {
    term: "Energia Geotérmica",
    definition:
      "Energia renovável endógena que resulta do aproveitamento do calor do interior da Terra. Nos Açores (Ribeira Grande, Pico Vermelho e Pico Alto), é uma fonte limpa que produz eletricidade 24h/dia.",
  },
} as const satisfies Record<string, GlossaryEntry>;
