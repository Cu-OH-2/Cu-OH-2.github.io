const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const { injector, generator, filter } = hexo.extend;
const snippets = join(hexo.base_dir, 'snippets');
const notebook = 'notes/index.md';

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

filter.register('_after_html_render', (html, { page }) => {
    if (page.source === notebook) {
        return html.replace('</head>', '<meta name="robots" content="noindex"></head>');
    }
    return html;
});
