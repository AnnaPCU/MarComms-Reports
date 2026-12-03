// ════════════════════════════════════════════════════════════════
//  LINKS EXTERNOS DE SOCIAL MEDIA (pedido del equipo, 3/12/2026)
//  Un link por vista: la general de cada cuenta y, en las cuentas que se
//  segmentan por país (CU Latinoamérica, CU North America, PS Iberia &
//  Americas), uno por país. La URL es /s/<token>/ y siempre muestra los datos
//  vigentes: la página se regenera en cada deploy (scripts/share/).
//
//  · token: aleatorio (22 caracteres), imposible de adivinar. Es la única
//    «llave» del link: NO cambiarlo (rompe el link que ya tiene el cliente).
//    Para revocar un link, cambiar su token y avisar al cliente.
//  · lang: idioma con el que abre, según el país (USA y Canadá en inglés;
//    Brasil y Portugal en portugués; Latinoamérica y España en español).
//    Adentro, la botonera ES / EN / PT sigue andando.
//  · ptVariant: qué portugués usa el botón PT (Portugal → pt-PT; el resto
//    pt-BR).
//  Al sumar una cuenta o un país a Social, agregar su link acá (un test
//  avisa si falta alguno).
// ════════════════════════════════════════════════════════════════

export const SOCIAL_SHARE_LINKS = [
  { token: 'DlyJHmsreSOtNBJMMHwxmM', account: 'cul', country: null, lang: 'es', ptVariant: 'pt-BR' },
  { token: 'tmtYrrQCkYCY1OqDs5TbWX', account: 'cul', country: 'ar', lang: 'es', ptVariant: 'pt-BR' },
  { token: 'nSXGQ33uA1g0oMshcwOHvd', account: 'cul', country: 'br', lang: 'pt-BR', ptVariant: 'pt-BR' },
  { token: 'SwGp9yyvT2VwCajfLpF7Kh', account: 'cul', country: 'cl', lang: 'es', ptVariant: 'pt-BR' },
  { token: 'tjn7eF4hxi2dhKSRpGQpOI', account: 'cul', country: 'pe', lang: 'es', ptVariant: 'pt-BR' },
  { token: 'jlV1MRgrUnNQOaMRBfd1oC', account: 'cul', country: 'mx', lang: 'es', ptVariant: 'pt-BR' },
  { token: 'WFG2ML62IUb8fsFKSnUXiJ', account: 'cul', country: 'ec', lang: 'es', ptVariant: 'pt-BR' },
  { token: 'in19rlMzvIBMr079S5q3ra', account: 'cue', country: null, lang: 'es', ptVariant: 'pt-BR' },
  { token: 'r8ZN7DTcxqNVMPP0gJTIwD', account: 'cup', country: null, lang: 'pt-PT', ptVariant: 'pt-PT' },
  { token: 'o4Md86h5URbO978UQd59VH', account: 'cun', country: null, lang: 'es', ptVariant: 'pt-BR' },
  { token: 'kT4GabT0UT3KQpZo17tnYd', account: 'cuna', country: null, lang: 'en', ptVariant: 'pt-BR' },
  { token: 'teGUjjllW2H8h0X4l4xhtt', account: 'cuna', country: 'us', lang: 'en', ptVariant: 'pt-BR' },
  { token: 'KaaBQrmtiZkkIq0wkxoxw0', account: 'cuna', country: 'ca', lang: 'en', ptVariant: 'pt-BR' },
  { token: 'f71xr6NzqY0cVkHdTtgKE8', account: 'ps', country: null, lang: 'en', ptVariant: 'pt-BR' },
  { token: 'mkAGhNVmhFzhZbLlxJr861', account: 'pia', country: null, lang: 'es', ptVariant: 'pt-BR' },
  { token: 'TOdpcV7uU0H9ku5eD4vHID', account: 'pia', country: 'ar', lang: 'es', ptVariant: 'pt-BR' },
  { token: 'sMcRgN6cSNBGPHjzW5Ckqs', account: 'pia', country: 'br', lang: 'pt-BR', ptVariant: 'pt-BR' },
  { token: '7OBpDVxlQMIGiaGT03jOLE', account: 'pia', country: 'us', lang: 'en', ptVariant: 'pt-BR' },
  { token: 'MlqTnqEzEBDcoZ8Oygiqer', account: 'tlr', country: null, lang: 'es', ptVariant: 'pt-BR' },
  { token: 'v5P3TckIrwo7Q51zjw3TDm', account: 'bel', country: null, lang: 'en', ptVariant: 'pt-BR' },
];

// Link de una vista (country null = vista general de la cuenta).
export function findShareLink(account, country = null) {
  return SOCIAL_SHARE_LINKS.find((l) => l.account === account && (l.country ?? null) === (country ?? null)) ?? null;
}

export const sharePath = (token) => `/s/${token}/`;
