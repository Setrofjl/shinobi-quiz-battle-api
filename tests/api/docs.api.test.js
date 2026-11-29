const { app, request } = require('../setup/helpers');

test('GET /docs/ shows Swagger UI', async () => {
  const res = await request(app).get('/api/v1/docs').redirects(1);
  expect(res.status).toBe(200);
  expect(res.text).toMatch(/swagger/i);
});

test('OpenAPI documents question-set, question, and session operations', async () => {
  const { body } = await request(app).get('/api/v1/openapi.json');
  const operations = Object.entries(body.paths).flatMap(([path, item]) => Object.entries(item)
    .filter(([method]) => ['get', 'post', 'put', 'patch', 'delete'].includes(method))
    .map(([method, operation]) => ({ name: `${method.toUpperCase()} ${path}`, operation })));

  expect(operations.length).toBeGreaterThanOrEqual(15);
  operations.forEach(({ name, operation }) => {
    expect({ name, summary: Boolean(operation.summary) }).toEqual({ name, summary: true });
    expect(Object.keys(operation.responses || {}).length).toBeGreaterThan(0);
  });
  expect(body.paths['/question-sets/{id}'].delete).toBeDefined();
  expect(body.paths['/question-sets/{id}/cover'].put).toBeDefined();
  expect(body.paths['/question-sets/{id}/questions'].get).toBeDefined();
  expect(body.paths['/question-sets/{id}/questions'].post).toBeDefined();
  expect(body.paths['/question-sets/{id}/questions/{questionId}'].patch).toBeDefined();
  expect(body.paths['/question-sets/{id}/questions/{questionId}'].delete).toBeDefined();
  expect(body.paths['/sessions'].post).toBeDefined();
  expect(body.paths['/sessions/{code}'].get).toBeDefined();
});
