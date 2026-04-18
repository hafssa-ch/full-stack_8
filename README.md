# 📁 TP 8 : Implémentation du téléversement de fichiers avec Multer et Express.js
Cours : Développement web full-stack avec JavaScript

## 📌 Description
Ce projet est une application Node.js utilisant Express et Multer pour gérer le téléversement de fichiers (images).

Il permet :
- Upload d’un fichier simple
- Upload de plusieurs fichiers
- Upload avec données (titre, description)
- Validation et sécurité des fichiers

---

## 🚀 Installation

```
# Cloner ou créer le projet
mkdir express-upload-demo
cd express-upload-demo

# Initialiser npm
npm init -y

# Installer les dépendances
npm install express multer

# Dépendance dev
npm install --save-dev nodemon
```

------
## ⚙️ Scripts

Dans package.json :

"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}

------

## 📂 Structure du projet
```
express-upload-demo/
├── public/

│   ├── css/
│   └── js/

├── uploads/

├── views/
│   ├── index.html

├── server.js

├── .env
   
└── package.json

```
-------
## 🧠 Fonctionnalités

- ✔ Upload simple
Un seul fichier
Accessible via req.file
- ✔ Upload multiple
Jusqu'à 3 fichiers
Accessible via req.files
- ✔ Upload avec formulaire
Image + titre + description
Champs mixtes avec upload.fields()

-------
## 🔒 Sécurité
- ✅ Filtrage des types (JPG, PNG, GIF, WebP)

- ✅ Vérification des extensions

- ✅ Limite de taille (5 Mo)

- ✅ Gestion des erreurs

- ✅ Suppression des fichiers en cas d'erreur

------
## ▶️ Lancer le projet

npm run dev

Puis ouvrir :

http://localhost:3000


------
## 📚 Technologies utilisées
Node.js
Express.js
Multer

-------
## ✅ Conclusion

Ce TP permet de maîtriser :

Le téléversement de fichiers
La sécurité des uploads
La gestion des formulaires avancés

## Resultat



https://github.com/user-attachments/assets/62551a53-ccb6-4ac9-85b0-78aff1d61416


