import { mkdir, writeFile, readFile, copyFile } from 'node:fs/promises';

const sites = JSON.parse(await readFile(new URL('./sites.json', import.meta.url), 'utf8'));
const destination = new URL('./dist/', import.meta.url);
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

const links = current => sites.map(site => `<a href="/${site.slug}/"${site === current ? ' aria-current="page"' : ''}>${escape(site.streetAddress)}</a>`).join('');
const details = rows => `<dl>${Object.entries(rows).map(([name, value]) => `<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
const shell = (title, content, extra = '') => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Site records with aerial views, construction status, and infrastructure details.">
  <title>${escape(title)}</title>
  <link rel="stylesheet" href="/styles.css">
  ${extra}
</head>
<body>${content}</body>
</html>`;
const figure = (site, angle, label, description) => {
  const photo = site.aerialImages?.[angle];
  const imageStem = photo ? site.slug : site.placeholderImages ?? site.slug;
  const imageFile = photo?.file ?? `${imageStem}-${angle}.png`;
  const caption = photo ? '' : `<span>${site.placeholderImages ? 'Placeholder' : 'Illustration'}</span>`;
  return `
  <figure>
    <div class="aerial-frame">
      <img src="/assets/${escape(imageFile)}" width="${photo?.width ?? 960}" height="${photo?.height ?? 576}" alt="${escape(photo?.description ?? description)}"${photo?.rotateCounterclockwise ? ' class="aerial-rotated"' : ''}${photo?.position ? ` style="object-position:${escape(photo.position)}"` : ''}>
    </div>
    <figcaption><h3>${escape(label)}</h3>${caption}</figcaption>
  </figure>`;
};
const header = current => `<a class="skip" href="#main">Skip to content</a>
<header>
  <div class="masthead wrap">
    <span>Site Guide</span>
  </div>
  <nav class="tabs wrap" aria-label="Sites">${links(current)}</nav>
</header>`;

await mkdir(destination, { recursive: true });
await copyFile(new URL('./styles.css', import.meta.url), new URL('./styles.css', destination));
const redirect = site => shell('Site Guide',
  `${header()}<main id="main" class="wrap landing"><h1>Site Guide</h1><p><a href="/${site.slug}/">Open ${escape(site.streetAddress)}</a></p></main>`,
  `<meta http-equiv="refresh" content="0;url=/${site.slug}/">`);
await writeFile(new URL('./index.html', destination), redirect(sites[0]));

for (const site of sites) {
  const verticalDescription = site.placeholderImages
    ? 'Placeholder illustration showing a site from directly overhead.'
    : `Illustrative overhead map of ${site.streetAddress}. A violet outline marks the example site boundary.`;
  const obliqueDescription = site.placeholderImages
    ? 'Placeholder illustration showing the same site from an angle.'
    : `Illustrative angled aerial view of ${site.streetAddress}.`;
  const status = site.status ?? (site.built ? 'Built' : 'Not built yet');
  const page = `
${header(site)}
<main id="main" class="wrap">
  <div class="site-heading">
    <div>
      ${site.example ? '<p class="eyebrow">Example site record</p>' : ''}
      <h1>${escape(site.streetAddress)}</h1>
      <p class="address">${escape(site.cityState)}</p>
    </div>
    <p class="status ${site.built ? 'built' : 'planned'}"><span></span>${escape(status)}</p>
  </div>
  <section class="imagery" aria-labelledby="aerial">
    <div class="section-heading">
      <h2 id="aerial">Aerial views</h2>${site.placeholderImages ? '\n      <p>Aerial imagery pending</p>' : site.example ? '\n      <p>Sample imagery for a fictional location</p>' : ''}
    </div>
    <div class="views">
${figure(site, 'vertical', 'Vertical', verticalDescription)}
${figure(site, 'oblique', 'Oblique', obliqueDescription)}
    </div>
  </section>
  <section class="details" aria-labelledby="site-details">
    <h2 id="site-details">Key information</h2>
    ${details(site.key)}
  </section>
</main>
${site.example ? '<footer class="wrap">Example address, imagery, and infrastructure details.</footer>' : ''}`;
  const directory = new URL(`./${site.slug}/`, destination);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), shell(`${site.streetAddress} | Site Guide`, page));
  if (site.previousSlug) {
    const previousDirectory = new URL(`./${site.previousSlug}/`, destination);
    await mkdir(previousDirectory, { recursive: true });
    await writeFile(new URL('index.html', previousDirectory), redirect(site));
  }
}
