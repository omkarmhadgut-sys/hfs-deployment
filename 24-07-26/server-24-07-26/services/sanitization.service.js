const sanitizeHtml = require('sanitize-html');

const sanitize = (html) => {
  return sanitizeHtml(html, {
    allowedTags: [ 'b', 'i', 'em', 'strong', 'a', 'ul', 'ol', 'li', 'p', 'br', 'span' ],
    allowedAttributes: {
      'a': [ 'href', 'target' ],
      'span': [ 'style' ]
    },
    allowedSchemes: [ 'http', 'https', 'mailto' ],
    selfClosing: [ 'img', 'br', 'hr', 'area', 'base', 'basefont', 'input', 'link', 'meta' ],
  });
};

module.exports = { sanitize };
