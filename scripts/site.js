const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const buildStandings = require('../lib/standings');

const { injector, generator, filter } = hexo.extend;
const snippets = join(hexo.base_dir, 'snippets');
const notebook = 'notes/index.md';
// January through December correspond to problems A through L.
const problems = ['a3b58b', 'a4d0ed', 'f8df42', 'efc2d4', '7fbd54', '4d585e',
    'ef9d34', '008c48', '58327c', '00aee1', 'ce3439', 'a788bf'].map((color, index) => {
    const letter = 'ABCDEFGHIJKL'[index];
    return { color, letter, dark: 'FHIKL'.includes(letter) };
});

function stylesheet(name) {
    return `<link rel="stylesheet" href="${hexo.config.root}css/${name}.css">`;
}

injector.register('head_end', stylesheet('site'));
injector.register('head_end', stylesheet('feed'));
injector.register('body_begin', readFileSync(join(snippets, 'gateway.html'), 'utf8'), 'home');
injector.register('body_end', readFileSync(join(snippets, 'judge.html'), 'utf8'), 'post');

// Icarus registers Insight during initialization. Filter its input only.
hexo.once('generateBefore', () => {
    const insight = generator.get('insight');
    if (!insight) return;

    generator.register('insight', function (locals) {
        const pages = locals.pages.filter(page => page.source !== notebook);
        return insight.call(this, { ...locals, pages });
    });
});

filter.register('_after_html_render', (html, { page, site }) => {
    if (page.source === notebook) {
        return html.replace('</head>', '<meta name="robots" content="noindex"></head>');
    }
    if (!page.archive || page.year) return html;

    // Ship the view switch and its layout together, even across cached deployments.
    const styles = readFileSync(join(hexo.source_dir, 'css', 'standings.css'), 'utf8');
    html = html.replace('</head>', () => `<style id="standings-style">${styles}</style></head>`);

    // Insert before Icarus's timeline, leaving year and month archives alone.
    const mainColumn = /<div class="[^"]*\bcolumn-main\b[^"]*">/;
    return html.replace(mainColumn, tag => tag + hexo.render.renderSync(
        { path: join(snippets, 'standings.ejs') },
        {
            problems,
            teams: buildStandings(site.posts),
            archiveRoot: hexo.config.root + hexo.config.archive_dir.replace(/\/$/, '') + '/'
        }
    ));
});
