export interface GlossaryEntry {
  term: string;
  definition: string;
  pageRef?: string;
}

export const MB1_T2_GLOSSARY: Record<
  | "macico_hesperico"
  | "recursos_endogenos"
  | "recursos_exogenos"
  | "jazida"
  | "industria_extrativa"
  | "termalismo"
  | "energia_geotermica",
  GlossaryEntry
> = {
  macico_hesperico: {
    term: "Maciço Hespérico",
    definition:
      "Unidade morfoestrutural mais antiga e extensa de Portugal Continental, formada por rochas duras (granitos e xistos). Concentra a maioria dos minerais metálicos, rochas ornamentais e águas termais.",
    pageRef: "MB1 · p. 22 e 31",
  },
  recursos_endogenos: {
    term: "Recursos Endógenos",
    definition:
      "Bens ou recursos naturais próprios de um país ou região (como minerais, rochas ornamentais, águas termais e energia geotérmica), que geram riqueza e desenvolvimento local.",
    pageRef: "MB1 · p. 55",
  },
  recursos_exogenos: {
    term: "Recursos Exógenos",
    definition:
      "Bens ou recursos disponíveis noutros países ou regiões que Portugal importa. No setor energético (petróleo e gás natural), geram uma dependência externa entre 70% e 90%.",
    pageRef: "MB1 · p. 45 e 57",
  },
  jazida: {
    term: "Jazida",
    definition:
      "Depósito natural (à superfície ou em profundidade) com grande concentração de minério, cujo valor económico justifica a sua exploração.",
    pageRef: "MB1 · p. 52",
  },
  industria_extrativa: {
    term: "Indústria Extrativa",
    definition:
      "Ramo da indústria dedicado à extração de recursos minerais e rochas em estado bruto diretamente da Natureza (em minas ou pedreiras).",
    pageRef: "MB1 · p. 48",
  },
  termalismo: {
    term: "Termalismo",
    definition:
      "Aproveitamento sustentável das águas minerais e termais para fins terapêuticos, bem-estar e lazer em estâncias termais, com baixo impacto ambiental.",
    pageRef: "MB1 · p. 36",
  },
  energia_geotermica: {
    term: "Energia Geotérmica",
    definition:
      "Energia renovável endógena que resulta do aproveitamento do calor do interior da Terra. Nos Açores (Ribeira Grande, Pico Vermelho e Pico Alto), é uma fonte limpa que produz eletricidade 24h/dia.",
    pageRef: "MB1 · p. 26 e 43",
  },
};
