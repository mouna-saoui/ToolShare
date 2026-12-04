jest.mock('../src/services/authService', () => ({
  authenticate: jest.fn(),
}));

const request = require('supertest');
const authService = require('../src/services/authService');
const { Utilisateur } = require('../src/models');
const app = require('../src/app');

beforeEach(() => jest.clearAllMocks());

const admin = { id: 'admin-1', role: 'ADMIN', actif: true };
const gestionnaire = { id: 'gest-1', role: 'GESTIONNAIRE', magasin: 'magasin-1', actif: true };

test('refuse les requêtes sans authentification sur /api/utilisateurs', async () => {
  const res = await request(app).get('/api/utilisateurs');
  expect(res.status).toBe(401);
});

test("refuse l'accès aux non-admins", async () => {
  authService.authenticate.mockResolvedValue(gestionnaire);
  const res = await request(app)
    .get('/api/utilisateurs')
    .set('Authorization', 'Bearer token-test');
  expect(res.status).toBe(403);
});

test('un admin peut lister les utilisateurs', async () => {
  authService.authenticate.mockResolvedValue(admin);
  jest.spyOn(Utilisateur, 'find').mockReturnValue({
    populate: () => ({ sort: () => Promise.resolve([]) }),
  });
  const res = await request(app)
    .get('/api/utilisateurs')
    .set('Authorization', 'Bearer token-test');
  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
});

test("valide le corps lors de la création d'un utilisateur — motDePasse manquant", async () => {
  authService.authenticate.mockResolvedValue(admin);
  const res = await request(app)
    .post('/api/utilisateurs')
    .set('Authorization', 'Bearer token-test')
    .send({ nom: 'Test', email: 'test@test.com' });
  expect(res.status).toBe(400);
});

test('valide le rôle lors de la création', async () => {
  authService.authenticate.mockResolvedValue(admin);
  const res = await request(app)
    .post('/api/utilisateurs')
    .set('Authorization', 'Bearer token-test')
    .send({ nom: 'Test', email: 'test@test.com', motDePasse: 'password123', role: 'INCONNU' });
  expect(res.status).toBe(400);
});
