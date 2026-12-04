jest.mock('../src/services/authService', () => ({
  authenticate: jest.fn(),
}));

const request = require('supertest');
const authService = require('../src/services/authService');
const { Materiel } = require('../src/models');
const app = require('../src/app');

beforeEach(() => jest.clearAllMocks());

const admin = { id: 'admin-1', role: 'ADMIN', actif: true };
const gestionnaire = { id: 'gest-1', role: 'GESTIONNAIRE', magasin: 'magasin-1', actif: true };
const utilisateur = { id: 'user-1', role: 'UTILISATEUR', actif: true };

test('refuse les requêtes sans authentification sur /api/materiels', async () => {
  const res = await request(app).get('/api/materiels');
  expect(res.status).toBe(401);
});

test('un utilisateur peut lister les matériels', async () => {
  authService.authenticate.mockResolvedValue(utilisateur);
  jest.spyOn(Materiel, 'find').mockReturnValue({
    populate: () => ({ sort: () => Promise.resolve([]) }),
  });

  const res = await request(app)
    .get('/api/materiels')
    .set('Authorization', 'Bearer token-test');

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
});

test('un gestionnaire sans magasin ne peut pas lister les matériels', async () => {
  authService.authenticate.mockResolvedValue({ id: 'gest-2', role: 'GESTIONNAIRE', actif: true });

  const res = await request(app)
    .get('/api/materiels')
    .set('Authorization', 'Bearer token-test');

  expect(res.status).toBe(403);
});

test('un utilisateur ne peut pas créer un matériel', async () => {
  authService.authenticate.mockResolvedValue(utilisateur);

  const res = await request(app)
    .post('/api/materiels')
    .set('Authorization', 'Bearer token-test')
    .send({ reference: 'REF-001', nom: 'Test', magasin: '6b10018d1e321d5e09bedb7e' });

  expect(res.status).toBe(403);
});

test('valide le corps lors de la création d\'un matériel', async () => {
  authService.authenticate.mockResolvedValue(admin);

  const res = await request(app)
    .post('/api/materiels')
    .set('Authorization', 'Bearer token-test')
    .send({ nom: 'Sans référence' });

  expect(res.status).toBe(400);
});
