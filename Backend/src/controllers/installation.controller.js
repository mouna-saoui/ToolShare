const Utilisateur = require('../models/Utilisateur');
const Installation = require('../models/Installation');

const initializeAdmin = async (req, res) => {
  try {
    const secret = req.headers['x-installation-secret'];

    if (!process.env.INSTALLATION_SECRET || secret !== process.env.INSTALLATION_SECRET) {
      return res.status(403).json({ success: false, message: "Clé d'initialisation invalide" });
    }

    const { nom, email, motDePasse } = req.body;

    if (!nom || !email || !motDePasse) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires : nom, email, motDePasse' });
    }

    if (motDePasse.length < 8) {
      return res.status(400).json({ success: false, message: 'Le mot de passe doit contenir au moins 8 caractères' });
    }

    const installation = await Installation.findOne({ cle: 'application' });
    if (installation?.installee) {
      return res.status(409).json({ success: false, message: "L'initialisation a déjà été effectuée" });
    }

    const existingAdmin = await Utilisateur.findOne({ role: 'ADMIN' });
    if (existingAdmin) {
      return res.status(409).json({ success: false, message: 'Un administrateur existe déjà' });
    }

    const admin = await Utilisateur.create({
      nom,
      email: email.toLowerCase().trim(),
      motDePasse,
      role: 'ADMIN',
    });

    await Installation.findOneAndUpdate(
      { cle: 'application' },
      { $set: { cle: 'application', installee: true, dateInstallation: new Date(), administrateurInitial: admin._id } },
      { upsert: true, new: true }
    );

    return res.status(201).json({ success: true, message: 'Administrateur initial créé avec succès' });
  } catch (error) {
    console.error("Erreur d'initialisation :", error);
    return res.status(500).json({ success: false, message: "Erreur lors de l'initialisation", detail: error.message });
  }
};

module.exports = { initializeAdmin };