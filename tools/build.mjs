// Genera las imágenes del README (assets/) y la lista de tecnologías.
//
//   cd tools && npm install && npm run build
//
// Mismos tokens que rogermalgratgonzalez.com. Cada pieza sale en claro y en
// oscuro, y el README elige con <picture>. El texto va trazado: GitHub no deja
// cargar fuentes dentro de un SVG y así se ve igual en todas partes.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import * as fontkit from 'fontkit';
import * as iconos from 'simple-icons';
import wawoff2 from 'wawoff2';

const raiz = new URL('../', import.meta.url);
const src = (f) => readFileSync(new URL(`src/${f}`, import.meta.url));
const datos = (f) => `data:image/webp;base64,${src(f).toString('base64')}`;

const TEMAS = {
  light: {
    bg: '#f5f5f7', text: '#1d1d1f', muted: '#63636a', accent: '#0066cc', onAccent: '#ffffff',
    glass: 'rgb(255,255,255)', glassO: 0.62, edge: '#000', edgeO: 0.1, chip: '#000', chipO: 0.045,
    halo1: ['rgb(0,113,227)', 0.16], halo2: ['rgb(175,82,222)', 0.12], punto: ['#000', 0.07],
  },
  dark: {
    bg: '#09090b', text: '#f5f5f7', muted: '#a1a1a8', accent: '#2997ff', onAccent: '#001a33',
    glass: 'rgb(30,30,34)', glassO: 0.55, edge: '#fff', edgeO: 0.12, chip: '#fff', chipO: 0.07,
    halo1: ['rgb(10,132,255)', 0.2], halo2: ['rgb(94,92,230)', 0.16], punto: ['#fff', 0.06],
  },
};

// ── Tecnologías: [nombre, icono de simple-icons o null] ─────────────────────
const TECNOLOGIAS = {
  Languages: [['PHP', 'Php'], ['Python', 'Python'], ['JavaScript', 'Javascript'], ['TypeScript', 'Typescript'],
    ['C#', 'Csharp'], ['PowerShell', 'Powershell'], ['Bash', 'Gnubash'], ['SQL', null]],
  Backend: [['Laravel', 'Laravel'], ['FastAPI', 'Fastapi'], ['REST APIs', 'Openapiinitiative'], ['MySQL', null],
    ['MongoDB', 'Mongodb'], ['SQLite', 'Sqlite']],
  Frontend: [['React', 'React'], ['Next.js', 'Nextdotjs'], ['Vue.js', 'Vuedotjs'], ['Astro', 'Astro'],
    ['Three.js', 'Threedotjs'], ['Tailwind', 'Tailwindcss'], ['HTML5', 'Html5']],
  AI: [['Claude Code', null], ['AI agents', null], ['AI integrations', null]],
  Infrastructure: [['Linux Server', 'Linux'], ['Docker', 'Docker'], ['Windows Server', 'Windows'],
    ['Microsoft 365', 'Microsoft'], ['FortiGate', 'Fortinet'], ['Synology', null]],
  Practices: [['Git', 'Git'], ['Scrum', null], ['Backup & DR', null], ['Endpoint Security', null],
    ['Web Security', 'Owasp']],
};

// ── Texto trazado ───────────────────────────────────────────────────────────
const ttf = async (f) => Buffer.from(await wawoff2.decompress(src(f)));
const FUENTES = {
  sans: fontkit.create(await ttf('inter-latin-wght.woff2')),
  mono: fontkit.create(await ttf('jetbrains-mono-latin-wght.woff2')),
};
const n = (x) => +x.toFixed(2);

function texto(cadena, { x = 0, y = 0, size, peso = 400, fuente = 'sans', tracking = 0, color }) {
  const font = FUENTES[fuente].getVariation({ wght: peso });
  const run = font.layout(cadena);
  const k = size / font.unitsPerEm;
  let cursor = x;
  let d = '';
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i];
    if (g.path.commands.length) {
      d += g.path.scale(k, -k).translate(cursor + p.xOffset * k, y - p.yOffset * k).toSVG();
    }
    cursor += p.xAdvance * k + tracking * size;
  });
  d = d.replace(/-?\d+\.\d+/g, (m) => n(+m));
  return { svg: `<path fill="${color}" d="${d}"/>`, ancho: cursor - x - tracking * size };
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = (w, h, titulo, cuerpo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}" width="${n(w)}" height="${n(h)}" role="img" aria-label="${esc(titulo)}">${cuerpo}</svg>\n`;
const guardar = (ruta, contenido) => writeFileSync(new URL(`assets/${ruta}`, raiz), contenido);

const PIN = 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0';
const GLOBO = '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>';

// ── Cabecera: la presentación de la home ────────────────────────────────────
function cabecera(t) {
  const W = 840, H = 360;
  const nombre = { size: 66, peso: 650, tracking: -0.035, color: t.text };
  const lugar = texto('Tarragona, Spain', { x: 78, y: 76.5, size: 18, color: t.muted });
  const foto = { w: 232, h: 290 };
  const fx = W - 44 - foto.w, fy = (H - foto.h) / 2;
  const marco = (r, extra) => `<rect ${extra} rx="${r}" fill="${t.glass}" fill-opacity="${t.glassO}" stroke="${t.edge}" stroke-opacity="${t.edgeO}"/>`;

  return svg(W, H, 'Roger Malgrat González, Software & AI Developer. Tarragona, Spain', `
<defs>
<clipPath id="c"><rect width="${W}" height="${H}" rx="28"/></clipPath>
<clipPath id="f"><rect x="${fx}" y="${fy}" width="${foto.w}" height="${foto.h}" rx="24"/></clipPath>
<radialGradient id="a" cx="12%" cy="0%" r="70%"><stop stop-color="${t.halo1[0]}" stop-opacity="${t.halo1[1]}"/><stop offset="1" stop-color="${t.halo1[0]}" stop-opacity="0"/></radialGradient>
<radialGradient id="b" cx="92%" cy="18%" r="65%"><stop stop-color="${t.halo2[0]}" stop-opacity="${t.halo2[1]}"/><stop offset="1" stop-color="${t.halo2[0]}" stop-opacity="0"/></radialGradient>
<pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1" fill="${t.punto[0]}" fill-opacity="${t.punto[1]}"/></pattern>
<linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="m"><rect width="${W}" height="${H}" fill="url(#g)"/></mask>
</defs>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="${t.bg}"/><rect width="${W}" height="${H}" fill="url(#a)"/><rect width="${W}" height="${H}" fill="url(#b)"/><rect width="${W}" height="${H}" fill="url(#p)" mask="url(#m)"/></g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="27.5" fill="none" stroke="${t.edge}" stroke-opacity="${t.edgeO}"/>
${marco(20, `x="40.5" y="50.5" width="${n(lugar.ancho + 56)}" height="40"`)}
<g transform="translate(52 60.5) scale(.84)" fill="none" stroke="${t.muted}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${PIN}"/><circle cx="12" cy="10" r="3"/></g>
${lugar.svg}
${texto('Roger Malgrat', { ...nombre, x: 37, y: 172 }).svg}
${texto('González', { ...nombre, x: 37, y: 240 }).svg}
${texto('Software & AI Developer', { x: 40, y: 298, size: 28, peso: 500, tracking: -0.02, color: t.muted }).svg}
${marco(32, `x="${fx - 8}" y="${fy - 8}" width="${foto.w + 16}" height="${foto.h + 16}"`)}
<image href="${datos('roger-v2-480.webp')}" x="${fx}" y="${fy}" width="${foto.w}" height="${foto.h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#f)"/>`);
}

// ── Botones: cápsula de 44px ────────────────────────────────────────────────
function boton(t, etiqueta, icono, primario) {
  const color = primario ? t.onAccent : t.text;
  const txt = texto(etiqueta, { x: 46, y: 27.5, size: 15, peso: 500, color });
  const W = Math.ceil(txt.ancho + 46 + 20);
  const fondo = primario
    ? `<rect width="${W}" height="44" rx="22" fill="${t.accent}"/>`
    : `<rect x=".5" y=".5" width="${W - 1}" height="43" rx="21.5" fill="${t.chip}" fill-opacity="${t.chipO}" stroke="${t.edge}" stroke-opacity="${t.edgeO}"/>`;
  const dibujo = icono === 'globo'
    ? `<g transform="translate(20 13) scale(.75)" fill="none" stroke="${color}" stroke-width="1.75">${GLOBO}</g>`
    : `<path transform="translate(20 13) scale(.75)" fill="${color}" d="${iconos[`si${icono}`].path}"/>`;
  return svg(W, 44, etiqueta, fondo + dibujo + txt.svg);
}

// ── Chips ───────────────────────────────────────────────────────────────────
function chip(t, etiqueta, icono) {
  const x = icono ? 33 : 13;
  const txt = texto(etiqueta, { x, y: 19.5, size: 13, peso: 450, fuente: 'mono', color: t.text });
  const W = Math.ceil(txt.ancho + x + 13);
  const dibujo = icono ? `<path transform="translate(12 8) scale(.5834)" fill="${t.muted}" d="${iconos[`si${icono}`].path}"/>` : '';
  return svg(W, 30, etiqueta, `<rect width="${W}" height="30" rx="15" fill="${t.chip}" fill-opacity="${t.chipO}"/>${dibujo}${txt.svg}`);
}

// ── Logos en su recuadro blanco, igual en los dos temas ─────────────────────
function logo(nombre, fichero, w, h, px, py) {
  return svg(w, h, nombre, `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="11.5" fill="#fff" stroke="#000" stroke-opacity=".1"/><image href="${datos(fichero)}" x="${px}" y="${py}" width="${w - 2 * px}" height="${h - 2 * py}"/>`);
}

// ── Salida ──────────────────────────────────────────────────────────────────
const slug = (s) => s.toLowerCase().replace('c#', 'csharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

rmSync(new URL('assets/', raiz), { recursive: true, force: true });
mkdirSync(new URL('assets/chips/', raiz), { recursive: true });
mkdirSync(new URL('assets/logos/', raiz), { recursive: true });

for (const [tema, t] of Object.entries(TEMAS)) {
  guardar(`header-${tema}.svg`, cabecera(t));
  guardar(`portfolio-${tema}.svg`, boton(t, 'rogermalgratgonzalez.com', 'globo', true));
  guardar(`linkedin-${tema}.svg`, boton(t, 'LinkedIn', 'Linkedin', false));
  for (const [nombre, icono] of Object.values(TECNOLOGIAS).flat()) {
    guardar(`chips/${slug(nombre)}-${tema}.svg`, chip(t, nombre, icono));
  }
}
guardar('logos/jbc.svg', logo('JBC Soldering Tools', 'jbc.webp', 112, 48, 12, 8));
guardar('logos/klosions.svg', logo('KLOSIONS TIC', 'klosions.webp', 112, 48, 12, 8));
guardar('logos/forum-calafell.svg', logo('Fòrum Calafell', 'forum-calafell.webp', 112, 48, 12, 8));
guardar('logos/bernat-el-ferrer.svg', logo('Institut Bernat el Ferrer', 'bernat-el-ferrer-v1.webp', 256, 80, 16, 12));

const imagen = (nombre) => {
  const f = `./assets/chips/${slug(nombre)}`;
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${f}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="${f}-light.svg"><img src="${f}-light.svg" alt="${esc(nombre)}" height="30"></picture>`;
};
const bloques = Object.entries(TECNOLOGIAS).map(([grupo, items]) =>
  `<p>\n<b>${grupo}</b><br>\n${items.map(([nombre]) => imagen(nombre)).join('\n')}\n</p>`).join('\n\n');
const readme = new URL('README.md', raiz);
writeFileSync(readme, readFileSync(readme, 'utf8').replace(
  /(<!-- tecnologias:inicio[^>]*-->)[\s\S]*?(<!-- tecnologias:fin -->)/,
  (_, a, b) => `${a}\n\n${bloques}\n\n${b}`,
));
