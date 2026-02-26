# Infrastructure de la Billetterie de Taylor Shift

Ce projet est responsable du déploiement d'une infrastructure évolutive pour la billetterie de concert de Taylor Shift en utilisant CDKTF et Docker. La plateforme e-commerce est construite sur PrestaShop et utilise une base de données MySQL.

## Prérequis

- Node.js et npm installés
- Terraform installé
- Docker installé
- CDKTF CLI installé (`npm install --global cdktf-cli`)
- GPG installé (instructions d'installation ci-dessous)

## Instructions de Configuration

### 1. Installer les Dépendances

```bash
npm install
npm install @cdktf/provider-docker
```

### 2. Déchiffrer les Variables d'Environnement

Avant de démarrer l'application, vous devez déchiffrer les variables d'environnement stockées dans `.env.gpg`. Assurez-vous d'avoir votre mot de passe GPG prêt et créez un fichier nommé `gpg_passphrase.txt` contenant votre mot de passe.

Pour installer GPG, suivez les instructions selon votre système d'exploitation :

- **Windows** : Vous pouvez télécharger Gpg4win depuis [Gpg4win](https://gpg4win.org/download.html) et suivre les instructions d'installation.
- **macOS** : Vous pouvez installer GPG via Homebrew avec la commande :
  ```bash
  brew install gpg
  ```

### 3. Démarrer l'Application

Pour démarrer l'application et déployer l'infrastructure, exécutez :

```bash
npm start
```

Cette commande exécutera les étapes suivantes :

- Déchiffrer le fichier `.env` en utilisant le mot de passe.
- Déployer l'infrastructure, incluant :
  - Un conteneur Docker exécutant l'application PrestaShop avec réplication pour permettre l'équilibrage de charge.
  - Un conteneur Docker exécutant la base de données MySQL.
  - Un équilibreur de charge pour la scalabilité.

### 4. Tests de Performance (Optionnel)

##### Installer l'outil de benchmark Apache (ab) sous Windows :

- Visitez un site de téléchargement recommandé par Apache, comme [Apache Lounge](https://www.apachelounge.com/download/).
- Extrayez le fichier ZIP téléchargé.
- Ajoutez le fichier `ab.exe` à vos variables d'environnement.

Pour tester les performances de l'infrastructure déployée, utilisez l'outil Apache Benchmark (ab) :

```bash
ab -n 1000 -c 100 http://localhost:8081/
```

### 5. Nettoyage

Pour détruire l'infrastructure, exécutez :

```bash
cdktf destroy
```

---