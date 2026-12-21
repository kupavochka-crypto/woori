/*
 * Метаданные грамматики для матриц стилей/времён и статей об одинаковых формах.
 * family — смысловая семья; style — formal / polite / both; tense — present / past / present_past / any;
 * homographGroup — группа одинаково пишущихся форм (для сравнений).
 */
window.KO_GRAMMAR_META = {
  g_greetings: { family: "greetings", style: "both", tense: "any", homographGroup: null },
  g_eunneun: { family: "particle_topic", style: "both", tense: "any", homographGroup: "eunneun" },
  g_ieyo: { family: "copula", style: "polite", tense: "present", homographGroup: "copula" },
  g_imnida: { family: "copula", style: "formal", tense: "present", homographGroup: "copula" },
  g_anida: { family: "negation_copula", style: "both", tense: "present_past", homographGroup: "copula" },
  g_iga: { family: "particle_subject", style: "both", tense: "any", homographGroup: "iga" },
  g_formal_present: { family: "verb_present", style: "formal", tense: "present", homographGroup: "verb_present" },
  g_speech: { family: "style_overview", style: "both", tense: "present_past", homographGroup: null },
  g_isseo: { family: "existence", style: "both", tense: "present", homographGroup: "iga" },
  g_dem: { family: "demonstratives", style: "both", tense: "any", homographGroup: "dem" },
  g_juseyo: { family: "requests", style: "both", tense: "any", homographGroup: null },
  g_hago: { family: "particle_comitative", style: "both", tense: "any", homographGroup: "hago" },
  g_do: { family: "particle_also", style: "both", tense: "any", homographGroup: "do" },
  g_ayo: { family: "verb_present", style: "polite", tense: "present", homographGroup: "verb_present" },
  g_eul: { family: "particle_object", style: "both", tense: "any", homographGroup: "eul" },
  g_eseo: { family: "particle_place", style: "both", tense: "present", homographGroup: "eseo" },
  g_an: { family: "negation_verb", style: "both", tense: "present_past", homographGroup: "an" },
  g_yeogi: { family: "location", style: "both", tense: "present", homographGroup: "copula" },
  g_ieisseo: { family: "location", style: "both", tense: "present", homographGroup: "e" },
  g_egayo: { family: "direction", style: "both", tense: "present", homographGroup: "e" },
  g_apdwi: { family: "position", style: "both", tense: "present", homographGroup: "e" },
  g_past: { family: "verb_past", style: "both", tense: "past", homographGroup: "past" },
  g_date: { family: "date", style: "both", tense: "any", homographGroup: null },
  g_time_e: { family: "particle_time", style: "both", tense: "any", homographGroup: "e" },
  g_go: { family: "connective", style: "both", tense: "present_past", homographGroup: "go" }
};
