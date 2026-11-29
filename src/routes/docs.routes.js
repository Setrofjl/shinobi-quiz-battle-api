// Week 15: the API documentation.
//   GET /api/v1/openapi.json   the OpenAPI 3 document (for tools, the Hub, SE2)
//   GET /api/v1/docs           Swagger UI: read it and try every endpoint in the browser
const fs = require('fs');
const path = require('path');
const { Router } = require('express');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');
const pkg = require('../../package.json');

// Written by hand in src/docs/openapi.yaml, read ONCE when the API starts.
const spec = YAML.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'openapi.yaml'), 'utf8'));
spec.info.version = pkg.version;       // one version number, kept in package.json

const router = Router();
router.get('/openapi.json', (req, res) => res.json(spec));
router.use('/docs', swaggerUi.serve, swaggerUi.setup(spec, {
  customSiteTitle: 'Shinobi Quiz Battle API docs',
  customCss: [
    'body { background: #111827; }',
    '.swagger-ui { color: #d1d5db; }',
    '.swagger-ui .topbar { background: #111827; border-bottom: 1px solid #374151; }',
    '.swagger-ui .scheme-container { background: #1f2937; box-shadow: none; }',
    '.swagger-ui .info { margin: 30px 0; }',
    '.swagger-ui .opblock-tag { color: #f9fafb; border-bottom: 1px solid #374151; }',
    '.swagger-ui .opblock { border-radius: 6px; box-shadow: none; }',
    '.swagger-ui .opblock .opblock-summary-description { color: #111827; }',
    '.swagger-ui .opblock-description-wrapper p,',
    '.swagger-ui .responses-inner h4,',
    '.swagger-ui .responses-inner h5,',
    '.swagger-ui table thead tr td,',
    '.swagger-ui table thead tr th { color: #d1d5db; }',
  ].join('\n')
}));

module.exports = router;
