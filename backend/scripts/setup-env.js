const fs = require('fs');
const path = require('path');

const envExamplePath = path.join(__dirname, '../.env.example');
const envPath = path.join(__dirname, '../.env');

console.log('🔧 Gestion de la configuration CORS\n');

// Vérifier si .env existe
if (!fs.existsSync(envPath)) {
  console.log('📝 Création du fichier .env à partir de .env.example...');
  fs.copyFileSync(envExamplePath, envPath);
  console.log('✅ Fichier .env créé avec succès !');
  console.log('📋 Veuillez modifier les valeurs dans .env selon votre configuration.');
} else {
  console.log('✅ Fichier .env déjà existant.');
  
  // Vérifier si CORS_ORIGINS est configuré
  const envContent = fs.readFileSync(envPath, 'utf8');
  if (!envContent.includes('CORS_ORIGINS')) {
    console.log('⚠️  CORS_ORIGINS non trouvé dans .env');
    console.log('📝 Ajout de CORS_ORIGINS pour le développement...');
    
    const corsConfig = '\n\n# CORS - Origines autorisées\nCORS_ORIGINS=http://localhost:3000,http://localhost:3001\n';
    fs.appendFileSync(envPath, corsConfig);
    console.log('✅ CORS_ORIGINS ajouté avec succès !');
  } else {
    console.log('✅ CORS_ORIGINS déjà configuré.');
  }
}

console.log('\n🎯 Configuration CORS terminée !');
console.log('🔄 Redémarrez votre backend avec: npm run start:dev\n');
