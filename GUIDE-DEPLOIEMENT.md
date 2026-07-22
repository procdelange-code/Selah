# Guide de déploiement — Selah

Ce guide t'accompagne pas à pas pour connecter Selah à Supabase (authentification + synchro cloud) et à Netlify (hébergement + fonction serverless pour le chat IA).

## 0. Structure du projet

```
Selah/
├─ index.html                     (l'appli, thème "Sauge et lin")
├─ netlify.toml                   (config Netlify)
├─ package.json                   (dépendance @anthropic-ai/sdk pour la fonction chat)
├─ netlify/functions/chat.js      (proxy sécurisé vers l'API Anthropic)
├─ supabase-schema.sql            (schéma de la table app_data)
└─ GUIDE-DEPLOIEMENT.md           (ce fichier)
```

## 1. Créer le projet Supabase

1. Va sur https://supabase.com et connecte-toi (ou crée un compte).
2. Clique sur **New project**.
3. Choisis une organisation, un nom (ex. `selah`), un mot de passe de base de données (garde-le de côté), et une région proche de toi.
4. Attends la fin du provisioning (1-2 minutes).

## 2. Exécuter le schéma SQL

1. Dans le tableau de bord Supabase, ouvre **SQL Editor** (menu de gauche).
2. Clique sur **New query**.
3. Colle le contenu du fichier [supabase-schema.sql](supabase-schema.sql) et clique sur **Run**.
4. Vérifie dans **Table Editor** qu'une table `app_data` est apparue, avec RLS activé (cadenas vert).

## 3. Récupérer les clés Supabase

1. Va dans **Project Settings** (icône engrenage) → **API**.
2. Note deux valeurs :
   - **Project URL** → ressemble à `https://xxxxxxxxxxxx.supabase.co`
   - **anon public key** → une longue chaîne commençant par `eyJ...`
3. Donne-moi ces deux valeurs (ou colle-les toi-même) pour que je les insère dans `index.html` aux lignes où figurent `SUPABASE_URL` et `SUPABASE_ANON_KEY`.

## 4. Créer un utilisateur (l'appli n'a pas d'écran d'inscription)

L'appli ne propose que la connexion (`signInWithPassword`), pas d'inscription. Crée ton compte manuellement :

1. Dans Supabase, va dans **Authentication** → **Users** → **Add user** → **Create new user**.
2. Renseigne ton email et un mot de passe. Décoche "Send confirmation email" si tu veux pouvoir te connecter immédiatement (ou confirme via l'email reçu).

## 5. Obtenir une clé API Anthropic

1. Va sur https://console.anthropic.com et connecte-toi.
2. Dans **API Keys**, crée une nouvelle clé et copie-la (elle ne sera plus affichée en clair ensuite).
3. Garde-la de côté — elle sera stockée uniquement dans Netlify, jamais dans le code.

## 6. Créer le site sur Netlify

1. Va sur https://app.netlify.com.
2. Si le dossier `Selah` n'est pas encore un dépôt Git, on l'initialisera (voir étape 8) puis on le poussera sur GitHub pour le relier à Netlify — ou tu peux glisser-déposer le dossier directement sur Netlify ("Deploy manually") pour un premier test.
3. Pour un déploiement continu (recommandé) : **Add new site** → **Import an existing project** → connecte ton dépôt GitHub contenant ce dossier.
4. Build settings : laisse la commande de build vide (Netlify installera automatiquement les dépendances npm grâce à `package.json`) ; "Publish directory" = `.` (racine).

## 7. Configurer les variables d'environnement Netlify

Dans le site Netlify : **Site configuration** → **Environment variables** → **Add a variable**, ajoute :

| Clé | Valeur |
|---|---|
| `ANTHROPIC_API_KEY` | ta clé Anthropic (étape 5) |
| `SUPABASE_URL` | l'URL de ton projet Supabase (étape 3) |
| `SUPABASE_ANON_KEY` | la clé anon publique (étape 3) |

Ces trois variables sont utilisées uniquement côté serveur par `netlify/functions/chat.js` — jamais exposées au navigateur.

## 8. Relier le dépôt Git et déployer

```bash
git init
git add .
git commit -m "Selah - version initiale"
git branch -M main
git remote add origin <URL-de-ton-depot-github>
git push -u origin main
```

Netlify redéploie automatiquement à chaque push sur `main`. Tu peux suivre le build dans l'onglet **Deploys** du site.

## 9. Vérifier que tout fonctionne

1. Ouvre l'URL Netlify du site.
2. Le bandeau d'avertissement ("Le projet Supabase n'est pas encore relié...") doit avoir disparu si les clés ont bien été remplacées dans `index.html`.
3. Connecte-toi avec le compte créé à l'étape 4.
4. Ouvre l'onglet chat et envoie un message : s'il y a une erreur, vérifie d'abord les variables d'environnement Netlify (étape 7), puis les logs de la fonction (**Netlify → Functions → chat → Logs**).
