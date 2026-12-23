import { defineConfig } from 'vitepress';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { archives, release, root } from '../../scripts/prepare-docs.mjs';

const base = process.env.DOCS_BASE || '/run42-release/';
const repo = 'elan8/run42-release';
const groups = [
  { text: 'Start here', pages: { index: 'Overview', installation: 'Installation', authentication: 'Accounts and API tokens', 'getting-started': 'Your first simulation' } },
  { text: 'Use Run42', pages: { examples: 'Examples', 'cadlo-controllers': 'Controllers in Cadlo', results: 'Results and verification', 'upgrade-0.4': 'Upgrade to 0.4', 'upgrade-0.3': 'Upgrade to 0.3', 'verification-0.2': 'Upgrade to 0.2' } },
  { text: 'Automate', pages: { cli: 'CLI reference' } },
  { text: 'Help and reference', pages: { 'supported-scope': 'Supported scope', troubleshooting: 'Troubleshooting' } }
];
const sidebar = (prefix, archived) => groups.map(({ text, pages }) => ({
  text,
  items: Object.entries(pages)
    .filter(([page]) => !archived || existsSync(resolve(root, 'docs', prefix.slice(1), `${page}.md`)))
    .map(([page, label]) => ({ text: label, link: `${prefix}${page === 'index' ? '' : page}` }))
}));

export default defineConfig({
  title: 'Run42',
  description: 'Run42 user guides for SysML v2 simulation and verification. Installation, examples, results and CLI reference.',
  base, srcDir: '.generated', cleanUrls: true, lastUpdated: false,
  vite: { publicDir: '../public' },
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }]],
  markdown: { languageAlias: { sysml: 'text', modelica: 'text' } },
  transformHead({ pageData }) {
    const route = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
    return [['link', { rel: 'canonical', href: `https://elan8.github.io${base}${route}` }]];
  },
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Run42 docs',
    nav: [
      { text: 'Versions', items: [{ text: `v${release} — current release`, link: '/' }, ...archives.map(version => ({ text: `v${version} — archive`, link: `/${version}/` }))] },
      { text: 'Elan8', link: 'https://www.elan8.com' },
      { text: 'Product', link: 'https://www.elan8.com/products/run42' },
      { text: `Download ${release}`, link: `https://github.com/${repo}/releases/tag/v${release}` }
    ],
    sidebar: Object.fromEntries([...archives.map(version => [`/${version}/`, sidebar(`/${version}/`, true)]), ['/', sidebar('/', false)]]),
    search: { provider: 'local' }, outline: [2, 3],
    socialLinks: [{ icon: 'github', link: `https://github.com/${repo}` }],
    footer: { message: 'Models and results stay local. License retrieval and refresh require online access.', copyright: 'Proprietary · © Elan8' },
    elan8Docs: { latest: release, repo }
  }
});
