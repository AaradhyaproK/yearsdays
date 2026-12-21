// Used by both Astro's sitemap integration and the HTML layout.
export const isGuide = (path) => path.startsWith('/blog/');
export const isUtility = (path) => /^\/(?:[a-z]{2}\/)?(?:contact|cookies|privacy|terms)\/$/.test(path);
export const isErrorPage = (path) => /\/404(?:\.html|\/)?$/.test(path);
