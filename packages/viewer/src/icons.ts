const paths: Record<string, string> = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2c-5 4-5 16 0 20 5-4 5-16 0-20Z',
  github: 'M9 21.5v-3c0-1 .2-1.4.7-2-3.7-.4-7-1.8-7-7 0-1.4.6-2.5 1.5-3.5-.4-1.1-.3-2.5.1-3.7 1.6 0 3.3.9 4.1 1.5a14 14 0 0 1 7.2 0c.8-.6 2.5-1.5 4.1-1.5.4 1.2.5 2.6.1 3.7.9 1 1.5 2.1 1.5 3.5 0 5.2-3.3 6.6-7 7 .5.6.7 1 .7 2v3 M9 19c-5 1.6-4-2-6-2',
  download: 'M12 3v12m-5-5 5 5 5-5 M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  share: 'M12 15V3m-4 4 4-4 4 4 M8 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2',
  link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6 M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4',
  image: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2 M3 16l5-5 5 5 3-3 5 5 M16.5 8.5h.01',
  adjust: 'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0M18 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  book: 'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
  orbit: 'M10 13l4 3-4 3 M14 16C6 16 2 14 2 11c0-2.5 4-5 10-5s10 2.5 10 5c0 1.6-1.5 3-4 4 M12 3v6',
  reset: 'M3 4v6h6 M3.6 10a8.5 8.5 0 1 1 2.1 8',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  shrink: 'M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6',
  drag: 'M12 2a7 7 0 0 1 7 7v6a7 7 0 0 1-14 0V9a7 7 0 0 1 7-7Z M12 6v4',
  prev: 'm15 5-7 7 7 7', next: 'm9 5 7 7-7 7',
  close: 'm6 6 12 12M6 18 18 6',
  external: 'M6 18 18 6M7 6h11v11',
};

export function icon(el: HTMLElement, name: string) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', paths[name]!);
  svg.append(path);
  el.querySelector('svg')?.remove();
  el.prepend(svg);
}
