# Zen : onglets affichés dans une autre fenêtre

Avec la synchronisation des fenêtres de Zen, toutes les fenêtres listent les mêmes
onglets, mais une page ne vit que dans **une** fenêtre à la fois. Si tu cliques sur
un onglet affiché dans une autre fenêtre, la page quitte cette fenêtre.

Ce mod ajoute une petite icône « deux fenêtres » sur ces onglets :

- en bout d'onglet pour un onglet normal ;
- dans le coin pour les Essentials et quand la barre latérale est repliée ;
- masquée au survol, pour laisser la place au bouton de fermeture.

Il s'installe dans le **Zen officiel**, sans recompiler, grâce au chargeur de scripts
[fx-autoconfig](https://github.com/MrOtherGuy/fx-autoconfig).

| Fichier | Rôle |
|---|---|
| `JS/zenTabsInOtherWindows.sys.mjs` | Repère les onglets affichés ailleurs |
| `CSS/zenTabsInOtherWindows.uc.css` | Dessine l'icône |

## Avertissement

fx-autoconfig exécute **avec tous les droits du navigateur** tout fichier placé dans
`chrome\JS` de ton profil. N'y mets que des scripts que tu as lus ou dont tu connais
l'auteur.

## Installation sous Windows

### 1. Sauvegarder le profil

Dans Zen, ouvre `about:support`, puis, à la ligne **Dossier de profil**, clique sur
**Ouvrir le dossier**. Ferme Zen et copie ce dossier ailleurs.

### 2. Télécharger fx-autoconfig

Sur https://github.com/MrOtherGuy/fx-autoconfig : **Code → Download ZIP**, puis
décompresse l'archive.

### 3. Installer la partie « programme »

Elle se met dans le dossier de Zen, celui qui contient `zen.exe`. En général, c'est
`C:\Program Files\Zen Browser\`. En cas de doute, fais un clic droit sur le raccourci
de Zen, puis **Ouvrir l'emplacement du fichier**.

Zen doit être **fermé**. Depuis le dossier `program` de l'archive, copie dans le
dossier de Zen :

- `config.js`, à côté de `zen.exe` ;
- le dossier `defaults`. **Fusionne-le** avec le dossier `defaults` existant, ne le
  remplace pas. Au final, il doit y avoir un fichier `defaults\pref\config-prefs.js`.

Windows demandera les droits administrateur : c'est normal pour `Program Files`.

### 4. Installer la partie « profil »

Depuis le dossier `profile` de l'archive, copie le dossier `chrome` dans ton dossier
de profil (celui de l'étape 1).

S'il y a déjà un dossier `chrome`, **fusionne-le** : Zen y range les mods installés
depuis ses paramètres, ne les écrase pas.

Tu dois obtenir `chrome\JS`, `chrome\resources` et `chrome\utils`.

### 5. Ajouter le mod

- Copie `JS\zenTabsInOtherWindows.sys.mjs` dans `chrome\JS\` de ton profil.
- Copie `CSS\zenTabsInOtherWindows.uc.css` dans `chrome\CSS\` de ton profil. Crée le
  dossier `CSS` s'il n'existe pas.

### 6. Vider le cache de démarrage

Lance Zen, ouvre `about:support`, puis clique sur **Vider le cache de démarrage…**,
en haut à droite. Zen redémarre.

### 7. Vérifier

1. Ouvre une deuxième fenêtre avec Ctrl+N.
2. Dans la première fenêtre, clique sur un onglet.
3. Dans la deuxième fenêtre, cet onglet doit porter l'icône.

Si rien n'apparaît :

- ouvre la console du navigateur (Ctrl+Maj+J) et cherche `zenTabsInOtherWindows` ;
- vérifie que la synchronisation des fenêtres est activée dans Paramètres → Général ;
- appuie sur Alt pour afficher la barre de menus : le menu **Outils → userScripts**
  doit lister le script. S'il n'y a pas de menu userScripts, c'est fx-autoconfig qui
  n'est pas chargé : reprends les étapes 3 et 6.

## Personnaliser

- **Couleur** : dans le fichier `.uc.css`, remplace `var(--zen-primary-color)` par
  une couleur, par exemple `#ff8a65`.
- **Taille et position** : ce sont les valeurs `width`, `height`, `inset-inline-end`
  et `top` du même fichier.

Après chaque modification, vide de nouveau le cache de démarrage (étape 6).

## Après une mise à jour de Zen

Les fichiers du profil restent en place. En revanche, une mise à jour ou une
réinstallation peut supprimer `config.js` et `defaults\pref\config-prefs.js` du
dossier de Zen. Si le mod ne marche plus, recopie-les (étape 3).

Le mod dépend de fonctions internes de Zen (`gZenWindowSync`, `allStoredTabs`…). Une
mise à jour qui les renomme le désactiverait sans rien casser d'autre : les onglets
n'auraient simplement plus d'icône.

## Désinstaller

- **Le mod seul** : supprime les deux fichiers de `chrome\JS` et `chrome\CSS`.
- **fx-autoconfig aussi** : supprime `config.js` et `defaults\pref\config-prefs.js`
  du dossier de Zen, puis `chrome\utils` de ton profil.

Vide ensuite le cache de démarrage.
