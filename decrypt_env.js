const { execSync } = require('child_process');
const dotenv = require('dotenv');
const fs = require('fs');

function decryptEnvFile() {
  const envFilePath = '.env';
  const passphraseFilePath = 'gpg_passphrase.txt';

  if (!fs.existsSync(passphraseFilePath)) {
    console.error('Erreur: le fichier gpg_passphrase.txt n\'existe pas.');
  }

  const passphrase = fs.readFileSync(passphraseFilePath, 'utf8').trim();

  if (fs.existsSync(envFilePath)) {
    console.log('Suppression du fichier .env existant...');
    fs.unlinkSync(envFilePath);  
  }

  try {
    execSync(`gpg --quiet --batch --yes --decrypt --passphrase="${passphrase}" --output ${envFilePath} .env.gpg`);

    dotenv.config({ path: envFilePath });
  } catch (err) {
    console.error('Erreur lors du déchiffrement du fichier .env:', err);
    process.exit(1);
  }
}

decryptEnvFile();
