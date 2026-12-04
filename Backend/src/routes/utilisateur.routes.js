const express = require('express');
const { z } = require('zod');
const { Utilisateur } = require('../models');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');
const validateBody = require('../middlewares/validateBody');
const HttpError = require('../utils/HttpError');

const router = express.Router();
router.use(authenticate, authorizeRoles('ADMIN'));

const createSchema = z.object({
  nom: z.string().trim().min(1).max(100),
  email: z.email().transform((e) => e.trim().toLowerCase()),
  motDePasse: z.string().min(8),
  role: z.enum(['ADMIN', 'GESTIONNAIRE', 'UTILISATEUR']),
  magasin: z.string().regex(/^[a-f\d]{24}$/i).optional().nullable(),
}).strict();

const updateSchema = z.object({
  nom: z.string().trim().min(1).max(100).optional(),
  email: z.email().transform((e) => e.trim().toLowerCase()).optional(),
  role: z.enum(['ADMIN', 'GESTIONNAIRE', 'UTILISATEUR']).optional(),
  magasin: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  actif: z.boolean().optional(),
}).strict().refine((d) => Object.keys(d).length > 0, { message: 'Au moins un champ requis.' });

// GET /api/utilisateurs
router.get('/', async (req, res, next) => {
  try {
    const { role, actif, nom } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (actif !== undefined) filter.actif = actif === 'true';
    if (nom) filter.nom = { $regex: nom, $options: 'i' };
    const utilisateurs = await Utilisateur.find(filter).populate('magasin', 'nom').sort({ nom: 1 });
    res.json({ success: true, count: utilisateurs.length, data: { utilisateurs } });
  } catch (e) { next(e); }
});

// GET /api/utilisateurs/:id
router.get('/:id', async (req, res, next) => {
  try {
    const u = await Utilisateur.findById(req.params.id).populate('magasin', 'nom');
    if (!u) return next(new HttpError(404, 'Utilisateur introuvable.'));
    res.json({ success: true, data: { utilisateur: u } });
  } catch (e) { next(e); }
});

// POST /api/utilisateurs
router.post('/', validateBody(createSchema), async (req, res, next) => {
  try {
    const u = await Utilisateur.create(req.body);
    res.status(201).json({ success: true, data: { utilisateur: { id: u._id, nom: u.nom, email: u.email, role: u.role, actif: u.actif, magasin: u.magasin } } });
  } catch (e) {
    if (e.code === 11000) return next(new HttpError(409, 'Cet email est déjà utilisé.'));
    next(e);
  }
});

// PATCH /api/utilisateurs/:id
router.patch('/:id', validateBody(updateSchema), async (req, res, next) => {
  try {
    const u = await Utilisateur.findById(req.params.id);
    if (!u) return next(new HttpError(404, 'Utilisateur introuvable.'));
    const { nom, email, role, magasin, actif } = req.body;
    if (nom !== undefined) u.nom = nom;
    if (email !== undefined) u.email = email;
    if (role !== undefined) u.role = role;
    if (magasin !== undefined) u.magasin = magasin;
    if (actif !== undefined) u.actif = actif;
    await u.save();
    res.json({ success: true, data: { utilisateur: { id: u._id, nom: u.nom, email: u.email, role: u.role, actif: u.actif, magasin: u.magasin } } });
  } catch (e) {
    if (e.code === 11000) return next(new HttpError(409, 'Cet email est déjà utilisé.'));
    next(e);
  }
});

module.exports = router;
