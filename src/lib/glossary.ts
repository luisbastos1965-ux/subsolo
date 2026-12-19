export interface GlossaryEntry {
  term: string;
  definition: string;
  pageRef?: string;
}

export const MB1_T2_GLOSSARY: Record<string, GlossaryEntry> = {
  macico_hesperico: {
    term: "Maciço Hespérico",
    definition:
      "Também designado Maciço Antigo, é a unidade morfoestrutural mais extensa e antiga de Portugal continental, formada por rochas duras (granitos, xistos, quartzitos) e rica em minerais metálicos.",
    pageRef: "MB1, p. 22 e 31",
  },
  recursos_endogenos: {
    term: "Recursos endógenos",
    definition:
      "Bens ou recursos próprios de um país ou região (naturais ou humanos) que a população tem à sua disposição.",
    pageRef: "MB1, p. 55",
  },
  recursos_exogenos: {
    term: "Recursos exógenos",
    definition:
      "Bens ou recursos disponíveis noutro país ou região que precisam de ser importados.",
    pageRef: "MB1, p. 57",
  },
  geotermia: {
    term: "Energia geotérmica",
    definition:
      "Energia renovável que resulta do aproveitamento do calor do interior da Terra. Permite produção 24h/dia nos Açores, mas não pode ser transportada para o continente.",
    pageRef: "MB1, p. 26 e 44",
  },
  industria_extrativa: {
    term: "Indústria extrativa",
    definition:
      "Ramo da indústria dedicado à exploração de recursos em estado bruto diretamente da Natureza (minas e pedreiras).",
    pageRef: "MB1, p. 48",
  },
  jazida: {
    term: "Jazida",
    definition:
      "Depósito natural (em afloramento ou no subsolo) de grande concentração de minério cujo valor económico justifica a exploração.",
    pageRef: "MB1, p. 52",
  },
  termalismo: {
    term: "Termalismo",
    definition:
      "Aproveitamento das águas minerais e termais para fins terapêuticos, bem-estar e lazer em estâncias termais.",
    pageRef: "MB1, p. 36",
  },
};
