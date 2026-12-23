// Only fetch a photo when its story opens. Read the attribution from the
// repository table so the viewer cannot silently drift from the source notes.
const photos = import.meta.glob<string>('../../assets/*/*/refs/01-*.jpg', { query: '?url', import: 'default', eager: true });
const notes = import.meta.glob<string>('../../assets/*/*/culture.md', { query: '?raw', import: 'default' });

type SourceLink = { title: string; href: string };

/** Read both ordinary Markdown links and the angle-bracket links used in the notes. */
export function sourceLinks(markdown: string): SourceLink[] {
  const bibliography = markdown.split(/^## /m)
    .filter(section => /^(?:来源|复核来源)\s*(?:\n|$)/.test(section))
    .map(section => section.slice(section.indexOf('\n') + 1))
    .join('\n');
  const links: SourceLink[] = [];
  let pendingTitle = '';
  for (const line of bibliography.split('\n')) {
    const markdownLink = line.match(/\[([^\]]+)\]\(((?:https?):\/\/[^)]+)\)/);
    if (markdownLink) {
      links.push({ title: markdownLink[1]!, href: markdownLink[2]! });
      pendingTitle = '';
      continue;
    }
    const angleLink = line.match(/<((?:https?):\/\/[^>]+)>/);
    if (!angleLink) {
      const title = line.replace(/^\s*[-*]\s*/, '').trim();
      if (title) pendingTitle = title;
      continue;
    }
    const inlineTitle = line.replace(/^\s*[-*]\s*/, '').replace(angleLink[0], '').replace(/\s*[—–-]\s*$/, '').trim();
    const title = inlineTitle || pendingTitle;
    links.push({ title, href: angleLink[1]! });
    pendingTitle = '';
  }
  const seen = new Set<string>();
  return links.filter(({ href }) => {
    if (seen.has(href)) return false;
    seen.add(href);
    return true;
  });
}

export function firstPhoto(markdown: string) {
  const line = markdown.split('\n').find(s => s.startsWith('| `refs/01-'));
  if (!line) return;
  const [, file, caption, author, license, link] = line.split('|').map(s => s.trim());
  const href = link?.match(/^\[Commons\]\((https:\/\/commons\.wikimedia\.org\/wiki\/File:.+)\)$/)?.[1];
  if (!file || !author || !license || !href) return;
  return { file: file.replaceAll('`', ''), caption, author, license, href };
}

export async function renderReference(path: string, figure: HTMLElement, zh: boolean) {
  figure.hidden = true;
  const base = '../../assets/' + path + '/';
  const load = notes[base + 'culture.md'];
  if (!load) return;
  const text = await load();
  if (figure.dataset.asset !== path) return;

  // Linked bibliographies can go straight to the institution, even when
  // previewing an unpublished model locally.
  const links = sourceLinks(text);
  if (links.length) {
    const citations = document.getElementById('citations')!;
    citations.replaceChildren(...links.map(({ title, href }, i) => {
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = zh && title ? title : `Source ${i + 1} · ${new URL(href).hostname}`;
      return link;
    }));
  }
  const row = firstPhoto(text);
  if (!row || !photos[base + row.file]) return;
  const img = figure.querySelector('img')!;
  img.src = photos[base + row.file]!;
  img.alt = (zh && row.caption) || 'Reference from Wikimedia Commons';
  const credit = document.createElement('a');
  credit.href = row.href;
  credit.target = '_blank';
  credit.rel = 'noopener';
  credit.textContent = 'Wikimedia Commons';
  const license = row.license.replace('公有领域', 'Public domain');
  const author = zh ? row.author : row.author.replace('见来源页', 'See source')
    .replace('未署名（大都会艺术博物馆）', 'The Metropolitan Museum of Art').replace('（Flickr）', ' (Flickr)');
  figure.querySelector('figcaption')!.replaceChildren(zh ? row.caption + ' · ' : 'Reference · ', author + ' · ' + license + ' · ', credit);
  img.onerror = () => { figure.hidden = true; };
  figure.hidden = false;
}
