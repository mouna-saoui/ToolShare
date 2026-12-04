jest.mock('../src/services/authService', () => ({
  authenticate: jest.fn(),
}));
jest.mock('../src/services/magasinService', () => ({
  lister: jest.fn(),
  obtenir: jest.fn(),
  creer: jest.fn(),
  modifier: jest.fn(),
  desactiver: jest.fn(),
}));

const request = require('supertest');
const authService = require('../src/services/authService');
const magasinService = require('../src/services/magasinService');
const app = require('../src/app');

beforeEach(() => jest.clearAllMocks());

const admin = { id: 'admin-1', role: 'ADMIN', actif: true };
const utilisateur = { id: 'user-1', role: 'UTILISATEUR', actif: true };

test('refuse les requêtes sans authentification', async () => {
  const res = await request(app).get('/api/magasins');
  expect(res.status).toBe(401);
});

test('un utilisateur peut lister les magasins', async () => {
  authService.authenticate.mockResolvedValue(utilisateur);
  magasinService.lister.mockResolvedValue([{ _id: 'mag-1', nom: 'Test', actif: true }]);
  const res = await request(app)
    .get('/api/magasins')
    .set('Authorization', 'Bearer token-test');
  expect(res.status).toBe(200);
  expect(res.body.data.magasins).toHaveLength(1);
});

test('un utilisateur ne peut pas créer un magasin', async () => {
  authService.authenticate.mockResolvedValue(utilisateur);
  const res = await request(app)
    .post('/api/magasins')
    .set('Authorization', 'Bearer token-test')
    .send({ nom: 'Nouveau', adresse: '1 rue Test' });
  expect(res.status).toBe(403);
  expect(magasinService.creer).not.toHaveBeenCalled();
});

test('un admin peut créer un magasin', async () => {
  authService.authenticate.mockResolvedValue(admin);
  magasinService.creer.mockResolvedValue({ _id: 'mag-2', nom: 'Nouveau', adresse: '1 rue Test', actif: true });
  const res = await request(app)
    .post('/api/magasins')
    .set('Authorization', 'Bearer token-test')
    .send({ nom: 'Nouveau', adresse: '1 rue Test' });
  expect(res.status).toBe(201);
  expect(magasinService.creer).toHaveBeenCalled();
});

test('valide le corps lors de la création', async () => {
  authService.authenticate.mockResolvedValue(admin);
  const res = await request(app)
    .post('/api/magasins')
    .set('Authorization', 'Bearer token-test')
    .send({ nom: 'Sans adresse' });
  expect(res.status).toBe(400);
  expect(magasinService.creer).not.toHaveBeenCalled();
});

test('un admin peut désactiver un magasin', async () => {
  authService.authenticate.mockResolvedValue(admin);
  magasinService.desactiver.mockResolvedValue({ _id: 'mag-1', actif: false });
  const res = await request(app)
    .patch('/api/magasins/mag-1/desactiver')
    .set('Authorization', 'Bearer token-test');
  expect(res.status).toBe(200);
  expect(magasinService.desactiver).toHaveBeenCalledWith('mag-1');
});
