const { readFileSync } = require('node:fs');

const { injector } = hexo.extend;

function stylesheet(name) {
    return `<link rel="stylesheet" href="${hexo.config.root}css/${name}.css">`;
}

injector.register('head_end', stylesheet('site'));
injector.register('head_end', stylesheet('feed'));
