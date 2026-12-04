const express = require('express');
const { z } = require('zod');
const { Materiel } = require('../models');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');
const validateBody = require('../middlewares/validateBody');
const validateQuery = require('../middlewares/validateQuery');
const HttpError = require('../utils/HttpError');

const router = express.Router();
router.use(authenticate);

const createSchema = z.object({
  reference: z.string().trim().min(1),
  nom: z.string().trim().min(1),
  description: z.string().trim().optional(),
  magasin: z.string().regex(/^[a-f\d]{24}$/i, 'Identifiant magasin invalide'),
}).strict();

const updateSchema = z.object({
  nom: z.string().trim().min(1).optional(),
  description: z.string().trim().optional(),
  disponible: z.boolean().optional(),
}).strict().refine((d) => Object.keys(d).length > 0, { message: 'Au moins un champ requis.' });

const querySchema = z.object({
  magasin: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  disponible: z.enum(['true', 'false']).optional(),
  nom: z.string().optional(),
}).strict();

// GET /api/materiels
router.get('/', authorizeRoles('ADMIN', 'GESTIONNAIRE', 'UTILISATEUR'), validateQuery(querySchema), async (req, res, next) => {
  try {
    const filter = { actif: true };
    const q = res.locals.query;
    if (q.magasin) filter.magasin = q.magasin;
    if (q.disponible !== undefined) filter.disponible = q.disponible === 'true';
    if (q.nom) filter.nom = { $regex: q.nom, $options: 'i' };

    // GESTIONNAIRE only sees their store
    if (req.utilisateur.role === 'GESTIONNAIRE') {
      if (!req.utilisateur.magasin) return next(new HttpError(403, 'Aucun magasin affecté.'));
      filter.magasin = req.utilisateur.magasin;
    }

    const materiels = await Materiel.find(filter).populate('magasin', 'nom').sort({ nom: 1 });
    res.json({ success: true, count: materiels.length, data: { materiels } });
  } catch (e) { next(e); }
});

// GET /api/materiels/:id
router.get('/:id', authorizeRoles('ADMIN', 'GESTIONNAIRE', 'UTILISATEUR'), async (req, res, next) => {
  try {
    const m = await Materiel.findById(req.params.id).populate('magasin', 'nom');
    if (!m || !m.actif) return next(new HttpError(404, 'Matériel introuvable.'));
    res.json({ success: true, data: { materiel: m } });
  } catch (e) { next(e); }
});

// POST /api/materiels — GESTIONNAIRE (own store) or ADMIN
router.post('/', authorizeRoles('ADMIN', 'GESTIONNAIRE'), validateBody(createSchema), async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (req.utilisateur.role === 'GESTIONNAIRE') body.magasin = req.utilisateur.magasin;
    const m = await Materiel.create(body);
    res.status(201).json({ success: true, data: { materiel: m } });
  } catch (e) {
    if (e.code === 11000) return next(new HttpError(409, 'Cette référence existe déjà.'));
    next(e);
  }
});

// PATCH /api/materiels/:id
router.patch('/:id', authorizeRoles('ADMIN', 'GESTIONNAIRE'), validateBody(updateSchema), async (req, res, next) => {
  try {
    const m = await Materiel.findById(req.params.id);
    if (!m || !m.actif) return next(new HttpError(404, 'Matériel introuvable.'));
    if (req.utilisateur.role === 'GESTIONNAIRE' && String(m.magasin) !== String(req.utilisateur.magasin))
      return next(new HttpError(403, 'Accès interdit.'));
    Object.assign(m, req.body);
    await m.save();
    res.json({ success: true, data: { materiel: m } });
  } catch (e) { next(e); }
});

// PATCH /api/materiels/:id/desactiver
router.patch('/:id/desactiver', authorizeRoles('ADMIN', 'GESTIONNAIRE'), async (req, res, next) => {
  try {
    const m = await Materiel.findById(req.params.id);
    if (!m || !m.actif) return next(new HttpError(404, 'Matériel introuvable.'));
    if (req.utilisateur.role === 'GESTIONNAIRE' && String(m.magasin) !== String(req.utilisateur.magasin))
      return next(new HttpError(403, 'Accès interdit.'));
    m.actif = false;
    await m.save();
    res.json({ success: true, data: { materiel: m } });
  } catch (e) { next(e); }
});

module.exports = router;
