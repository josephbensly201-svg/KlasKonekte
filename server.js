// Point d'entrée principal du serveur Express KlasKonekte (PWA & API REST)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const apiRoutes = require('./routes/api');
const initDb = require('./scripts/initDb');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads/avatars', express.static(path.join(__dirname, 'uploads', 'avatars')));
app.use('/uploads/social', express.static(path.join(__dirname, 'uploads', 'social')));

app.use('/api', apiRoutes);

app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: err.message || 'Erreur dans la requête.' });
  }
  next();
});

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 KlasKonekte PWA en production sur http://localhost:${PORT}`);
  });
});
