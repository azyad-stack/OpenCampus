-- Format only the original foundation material. Keep lesson IDs, resources and later edits intact.
WITH material (course_title, lesson_title, previous_checksum, formatted_content) AS (VALUES
    ('Git en équipe', 'Du fichier modifié au commit',
     'cba15b6c5ae5242d33f7a6fd547b7f399760572ad33ea2730a186a5d5511bf8f', $workbook$## Objectif

Préparer un commit qui correspond à une seule modification vérifiable.

## Comprendre les trois états de Git

| État | Ce qu’il contient | Comment le vérifier |
| --- | --- | --- |
| Dossier de travail | Les fichiers tels que vous les éditez | `git diff` compare les changements non préparés à l’index |
| Index | La version prête pour le prochain commit | `git diff --cached` compare l’index au dernier commit |
| Dernier commit | La dernière version enregistrée | `git log -1` identifie le commit |

Un même fichier peut contenir une correction déjà préparée et une note qui reste dans le dossier de travail.

## Exemple guidé

Vous corrigez la commande de démarrage dans `README.md` et vous gardez vos idées dans `notes.txt`.

1. Repérez les fichiers avec `git status --short`.
2. Relisez la correction, puis ajoutez seulement `README.md` à l’index.
3. Vérifiez le diff préparé avant de créer le commit.

```bash
git status --short
git diff -- README.md
git add -- README.md
git diff --cached -- README.md
git commit -m "Clarifier le démarrage local"
```

La correction entre dans le commit. `notes.txt` reste dans le dossier de travail.

## Exercice

Dans un dépôt d’exercice, modifiez deux lignes éloignées de `README.md`. Corrigez une commande sur la première et ajoutez une note sur la seconde.

1. Lancez `git add -p -- README.md` et préparez uniquement le bloc de la commande.
2. Vérifiez l’index avant de faire le commit.
3. Après le commit, confirmez que la note apparaît toujours dans `git diff`.

## Correction

Le diff préparé contient uniquement la correction. Après le commit, `git diff -- README.md` montre encore la note et `git status --short` indique un changement local. Si vous avez préparé le mauvais bloc, retirez le fichier de l’index et recommencez la sélection.

```bash
git restore --staged -- README.md
git diff -- README.md
```$workbook$),

    ('Git en équipe', 'Branches et pull requests',
     '693feb9a554e8a81f7f6b799755159eb70afce61b2d35dd81fcc026172ed73ef', $workbook$## Objectif

Proposer un changement que quelqu’un d’autre peut comprendre et tester.

## Comprendre une branche

Une branche pointe vers le dernier commit d’une ligne de travail. En créant une branche à partir d’une référence à jour, vous donnez à la pull request une base qui correspond au travail actuel de l’équipe.

## Exemple guidé

Depuis un dossier de travail propre, créez une branche pour expliquer le réglage du port du backend. Dans cet exemple, `main` est la branche de destination choisie par l’équipe.

```bash
git switch main
git pull --ff-only
git switch -c docs/demarrage
# Modifiez puis enregistrez README.md.
git add -- README.md
git commit -m "Documenter le port du backend"
git push -u origin docs/demarrage
```

Dans la pull request, vérifiez la branche de destination. Décrivez le problème, la commande ajoutée et le résultat observé.

> Exemple de vérification. Le backend répond à `/actuator/health` sur le port configuré.

## Exercice

Deux changements sont prêts. L’un corrige un lien du guide et l’autre renomme des endpoints.

1. Proposez un découpage en branches.
2. Écrivez un résultat vérifiable pour chaque pull request.

## Correction

Créez deux branches. Pour le guide, ouvrez le lien depuis la page modifiée et vérifiez la destination. Pour les endpoints, vérifiez les réponses des nouvelles routes et mettez à jour leurs clients. Si une route utilisée change, signalez-la dans la pull request pour que la personne qui relit puisse refaire le test.$workbook$),

    ('Git en équipe', 'Comprendre et résoudre un conflit',
     '5e03dea0f04e0b2d3f6e90e9ab69a9ef80ee606be5020a8d5b80db63af48d657', $workbook$## Objectif

Combiner deux modifications concurrentes en conservant les intentions des personnes qui les ont écrites.

## Comprendre le conflit

Git s’arrête lorsqu’il ne peut pas combiner des changements. Les marqueurs dans le fichier montrent les versions à comparer. Commencez par `git status`, puis vérifiez les commits et le comportement réel avant de choisir le texte final.

## Exemple guidé

Deux modifications touchent le libellé d’un bouton de cours.

```text
<<<<<<< HEAD
Publier le cours
=======
Publier le brouillon
>>>>>>> interface-auteur
```

Si l’action crée un brouillon, utilisez **Enregistrer le brouillon**. Remplacez le fragment entier et retirez les marqueurs. Testez que le bouton enregistre bien cet état.

```bash
git status
git diff --check
git add -- src/components/CourseActions.jsx
git merge --continue
```

Le chemin est un exemple. Ajoutez le fichier que vous venez de résoudre.

## Exercice

Le guide sur une branche indique le port 8080. Une autre branche utilise 18080 pour Docker. Écrivez deux instructions qui conservent les deux usages et indiquez comment les vérifier.

## Correction

Indiquez **8080 pour un lancement direct** et **le port publié par Compose pour Docker**, avec 18080 comme exemple. Vérifiez `/actuator/health` sur chaque port dans le mode de lancement correspondant, puis terminez la fusion.$workbook$),

    ('Git en équipe', 'Relire, corriger et vérifier après fusion',
     '37f015d22b3fc1390b8e1e5fbd41e0b3843301ebe24c618e9d7360103b90f5c8', $workbook$## Objectif

Corriger un changement déjà partagé et vérifier son effet sur la branche de destination.

## Choisir le type de correction

| Situation | Action |
| --- | --- |
| Tout un commit partagé doit être annulé | `git revert` crée un nouveau commit inverse |
| Le commit a des ajouts utiles et un défaut isolé | Faites un commit de correction ciblé |

Une fois les branches fusionnées, testez leur résultat combiné. Vérifiez le build, le chemin modifié et une erreur pertinente.

## Exemple guidé

Un commit ordinaire et déjà partagé fait pointer le lien du catalogue vers la mauvaise page. Si vous devez annuler le commit dans son ensemble, partez de la branche de destination à jour et relisez le résultat du `revert`.

```bash
git log --oneline -6
# Remplacez abc1234 par l’identifiant du commit à annuler.
git revert abc1234
git show --stat HEAD
```

Ouvrez le catalogue depuis la navigation et confirmez que la bonne page s’affiche.

## Exercice

Un commit ajoute trois liens utiles et en casse un quatrième. Choisissez la correction et définissez les vérifications à consigner.

## Correction

Corrigez le quatrième lien dans un nouveau commit. Ouvrez les quatre cibles depuis l’interface et comparez chaque destination à celle attendue. Cette vérification couvre la correction et les trois liens que l’équipe utilise déjà.$workbook$),

    ('SQL pour un catalogue de cours', 'Identifier les entités et leurs clés',
     '31157dc2865e62337bfcaf1c0fa0ca65de78b0e5c52864209df9615134e76717', $workbook$## Objectif

Modéliser un cours et ses leçons dans deux tables reliées.

## Les clés du catalogue

| Colonne | Rôle |
| --- | --- |
| `cours.id` | Identifie un cours de façon stable |
| `lecons.id` | Identifie une leçon |
| `lecons.cours_id` | Référence le cours parent |
| `lecons.position` | Donne le rang de la leçon dans son cours |

Deux cours peuvent porter le même titre. La clé identifie la ligne indépendamment du texte affiché.

## Exemple guidé

Créez les deux tables dans une base d’exercice. La référence et le `NOT NULL` rendent le cours parent obligatoire. Les deux contraintes sur `position` rejettent une valeur manquante ou non positive.

```sql
CREATE TABLE cours (
  id bigint PRIMARY KEY,
  titre text NOT NULL
);

CREATE TABLE lecons (
  id bigint PRIMARY KEY,
  cours_id bigint NOT NULL REFERENCES cours(id),
  titre text NOT NULL,
  position integer NOT NULL CHECK (position > 0)
);
```

## Exercice

Le même étudiant peut suivre plusieurs cours et un cours peut accueillir plusieurs étudiants.

1. Dessinez la table des inscriptions et ses deux références.
2. Indiquez comment empêcher une double inscription au même cours.
3. Placez la date d’inscription à l’endroit qui vous paraît logique.

## Correction

La table d’inscription relie les deux tables. La clé composée empêche la répétition de la paire. La date appartient à cette relation et peut varier d’un cours à l’autre pour le même étudiant.

```sql
-- La table etudiants doit déjà exister.
CREATE TABLE inscriptions (
  etudiant_id bigint REFERENCES etudiants(id),
  cours_id bigint REFERENCES cours(id),
  date_inscription date NOT NULL DEFAULT CURRENT_DATE,
  PRIMARY KEY (etudiant_id, cours_id)
);
```$workbook$),

    ('SQL pour un catalogue de cours', 'Choisir et vérifier une contrainte',
     'a8ce4c8eaf6e60d2b8581ce75085ad61f58c95b2b966e6b4838a3d21f1253769', $workbook$## Objectif

Faire respecter les règles du catalogue jusque dans la base de données.

## Choisir une contrainte

| Règle | Contrainte |
| --- | --- |
| Une valeur doit être renseignée | `NOT NULL` |
| Une valeur ou une combinaison doit être unique | `UNIQUE` |
| Une valeur doit respecter une condition | `CHECK` |
| La ligne parent doit exister | `REFERENCES` |

La validation de l’interface donne un retour immédiat. La contrainte s’applique aussi aux écritures venant d’autres clients.

## Exemple guidé

Si chaque rang ne peut apparaître qu’une fois **dans un cours**, ajoutez une contrainte sur la paire, après avoir vérifié les positions existantes dans la base d’exercice.

```sql
ALTER TABLE lecons
  ADD CONSTRAINT lecons_cours_position_unique
  UNIQUE (cours_id, position);
```

Chaque cours peut encore commencer à la position 1. Si le produit autorise les rangs identiques, triez les lignes avec un second critère stable comme `ORDER BY position, id`.

## Exercice

Avec les cours 10 et 20 déjà présents, prévoyez trois insertions. La première doit être acceptée, la deuxième rejetée et la troisième acceptée.

## Correction

Exécutez les instructions séparément en mode autocommit. Dans une transaction explicite, revenez à un point de sauvegarde après l’erreur.

```sql
INSERT INTO lecons VALUES (101, 10, 'Introduction', 1); -- acceptée
INSERT INTO lecons VALUES (102, 10, 'Exemple', 1);      -- doublon
INSERT INTO lecons VALUES (103, 20, 'Introduction', 1); -- acceptée
```$workbook$),

    ('SQL pour un catalogue de cours', 'Joindre deux tables sans perdre les cours vides',
     '3adab4870596ddaf94542257bc610bf112488614bef918c061656ea94a897355', $workbook$## Objectif

Afficher le nom des cours et leurs leçons tout en conservant les cours vides.

## Comprendre les lignes conservées

`INNER JOIN` retourne les paires de lignes qui correspondent à la condition. `LEFT JOIN` conserve toutes les lignes de gauche. Pour un cours sans leçon, les colonnes de la leçon valent `NULL`.

## Exemple guidé

Partez du catalogue, puis cherchez les leçons qui appartiennent à chaque cours.

```sql
SELECT c.id, c.titre, l.titre AS lecon
FROM cours AS c
LEFT JOIN lecons AS l ON l.cours_id = c.id
ORDER BY c.id, l.position, l.id;
```

Avec deux leçons pour Git et aucune pour SQL, la requête retourne les trois lignes suivantes.

| id | titre | lecon |
| --- | --- | --- |
| 1 | Git | Branches |
| 1 | Git | Fusions |
| 2 | SQL | `NULL` |

## Exercice

Ajoutez une condition qui ne joint que les leçons de position 1. Comparez les résultats quand vous placez la condition dans `ON` puis dans `WHERE`. Le cours SQL doit rester présent.

## Correction

Placez `l.position = 1` dans la condition de jointure. Une condition identique dans `WHERE` supprimerait les lignes où la position vaut `NULL`.

```sql
SELECT c.id, c.titre, l.titre AS premiere_lecon
FROM cours AS c
LEFT JOIN lecons AS l
  ON l.cours_id = c.id AND l.position = 1
ORDER BY c.id, l.id;
```$workbook$),

    ('SQL pour un catalogue de cours', 'Compter les lignes au bon niveau',
     'c67c013724863fdef348980c8dce28d43b50980271a571257de0237a7621e144', $workbook$## Objectif

Calculer le nombre de leçons par cours et repérer un comptage gonflé par une jointure.

## Comprendre le comptage

`COUNT(*)` compte toutes les lignes du résultat. `COUNT(l.id)` compte uniquement les identifiants de leçon non nuls. Avec une jointure gauche, cette différence permet de retourner 0 pour un cours sans leçon.

## Exemple guidé

```sql
SELECT c.id, c.titre, COUNT(l.id) AS nombre_lecons
FROM cours AS c
LEFT JOIN lecons AS l ON l.cours_id = c.id
GROUP BY c.id, c.titre
ORDER BY c.id;
```

| Jeu d’essai | Leçons | Inscriptions | Lignes si on joint les deux relations au même niveau |
| --- | --- | --- | --- |
| Cours 1 | 2 | 3 | 6 |
| Cours 2 | 0 | 0 | 1 avec les colonnes jointes à `NULL` |

Pour le cours 1, deux leçons se combinent avec trois inscriptions. Le comptage direct des lignes surestime le résultat.

## Exercice

Écrivez une requête qui donne le nombre de leçons et d’inscriptions par cours sur la même ligne. Vérifiez qu’un cours sans leçon donne 0.

## Correction

Agrégez chaque relation avant de la joindre à `cours`. Utilisez `COALESCE` pour transformer l’absence de total en zéro.

```sql
WITH par_lecon AS (
  SELECT cours_id, COUNT(*) AS total FROM lecons GROUP BY cours_id
), par_inscription AS (
  SELECT cours_id, COUNT(*) AS total FROM inscriptions GROUP BY cours_id
)
SELECT c.id, c.titre,
       COALESCE(l.total, 0) AS nombre_lecons,
       COALESCE(i.total, 0) AS nombre_inscrits
FROM cours AS c
LEFT JOIN par_lecon AS l ON l.cours_id = c.id
LEFT JOIN par_inscription AS i ON i.cours_id = c.id
ORDER BY c.id;
```$workbook$),

    ('Construire une interface accessible avec React', 'Choisir les bons éléments HTML',
     '565e2167c0ef1e1dc36a380922d25e6937bfff4d7529c6958401710e6a31e94a', $workbook$## Objectif

Donner une structure claire à une page React et rendre ses commandes accessibles au clavier.

## Choisir le bon élément

| Besoin | Élément |
| --- | --- |
| Ouvrir la page d’un cours | Un lien possédant une adresse |
| Modifier l’état du catalogue | Un bouton de type `button` |
| Structurer une page de résultats | Un titre de page puis un titre par cours |

Le niveau du titre suit la structure de la page. Le CSS règle sa taille.

## Exemple guidé

Le lien ouvre le cours. Le bouton à côté efface le filtre sans quitter le catalogue. React Router rend `Link` comme un lien.

```jsx
<h1>Catalogue des cours</h1>
<button type="button" onClick={resetFilters}>Effacer les filtres</button>
<article>
  <h2><Link to="/cours/12">Git en équipe</Link></h2>
</article>
```

## Exercice

Ajoutez une commande pour enregistrer le cours dans une liste de lecture. Les deux actions doivent pouvoir être atteintes et activées au clavier.

## Correction

Placez le bouton à côté du lien. Utilisez Tab pour atteindre les deux commandes, puis Espace pour vérifier que le bouton change l’état sans suivre le lien.

```jsx
<article>
  <h2><Link to={courseUrl}>{title}</Link></h2>
  <button type="button" aria-pressed={saved} onClick={toggleSaved}>
    Enregistrer le cours
  </button>
</article>
```$workbook$),

    ('Construire une interface accessible avec React', 'Nommer les champs et annoncer les erreurs',
     '00d9c1cd144db2701ccb9eb4a652d14e8c56a24d1cc33092e259fa551a8810ee', $workbook$## Objectif

Associer chaque champ à son nom et à un message d’erreur compréhensible.

## Comprendre le rôle du label

En JSX, reliez `htmlFor` et `id`, ou imbriquez le champ dans son label. Une indication en placeholder peut compléter le label et disparaît pendant la saisie.

## Exemple guidé

Le label nomme le champ. En cas d’erreur, `aria-describedby` le relie à l’explication. `aria-invalid` indique que sa valeur est à corriger.

```jsx
<label htmlFor="course-email">Adresse e-mail</label>
<input
  id="course-email"
  type="email"
  required
  aria-invalid={Boolean(emailError)}
  aria-describedby={emailError ? 'email-error' : undefined}
/>
{emailError && <p id="email-error">{emailError}</p>}
```

Si le serveur est indisponible, présentez un message général annoncé et conservez les saisies utiles.

## Exercice

Le serveur refuse une adresse déjà utilisée. Rédigez un message qui indique la prochaine action, associez-le au bon champ et précisez ce qui doit rester présent dans le formulaire.

## Correction

> Cette adresse est déjà utilisée. Connectez-vous ou choisissez une autre adresse.

Liez le message au champ e-mail et conservez le nom et l’adresse. Vérifiez au clavier que le champ et le message restent accessibles et que le bouton de soumission redevient utilisable.$workbook$),

    ('Construire une interface accessible avec React', 'Piloter un parcours avec le clavier',
     '1b38b28c8163cea92eb785870c3b3b68255da4f6c305a1239111539a9b79eef3', $workbook$## Objectif

Vérifier qu’un parcours reste utilisable au clavier après un changement d’interface.

## Parcourir les commandes

| Touche | Vérification |
| --- | --- |
| Tab | Avance dans un ordre compréhensible et avec un focus visible |
| Maj + Tab | Revient à la commande précédente |
| Entrée | Ouvre un lien ou active un bouton |
| Espace | Active un bouton natif |

Notez les actions inaccessibles ou celles qui font perdre le focus.

## Exemple guidé

Après une recherche vide, « Effacer les filtres » remet la liste à zéro et disparaît. Rendez le focus au champ qui reste à l’écran.

```jsx
const searchInput = useRef(null);

function resetFilters() {
  setQuery('');
  searchInput.current?.focus();
}

<label htmlFor="search">Rechercher un cours</label>
<input id="search" ref={searchInput} type="search" />
```

## Exercice

Dans un lecteur de cours, « Leçon suivante » disparaît sur la dernière leçon. Proposez une destination de focus logique et les actions clavier pour la tester.

## Correction

Après le changement de leçon, focalisez le titre de la nouvelle leçon. `tabIndex={-1}` permet de le focaliser par code sans créer un arrêt permanent dans la séquence Tab.

1. Activez « Leçon suivante » avec Entrée.
2. Vérifiez que le focus arrive sur le nouveau titre.
3. Appuyez sur Tab pour atteindre la prochaine commande pertinente.$workbook$),

    ('Construire une interface accessible avec React', 'Distinguer chargement, résultats et erreurs',
     'b42e9e1628f1b59962e35a8f1f23357e82e9854ea075fdeb3531c540bffbfcf4', $workbook$## Objectif

Donner un retour utile lorsque le catalogue charge, affiche des résultats ou rencontre une erreur.

## Reconnaître les états

| État | Ce que voit l’étudiant |
| --- | --- |
| Chargement | Quel contenu est en train de charger |
| Résultats | Les cours disponibles et leur nombre |
| Résultat vide | Le filtre actif et un moyen de le retirer |
| Erreur réseau | Une explication et une commande de nouvelle tentative |

## Exemple guidé

Pendant le filtrage local, gardez le focus dans le champ. Une zone de statut peut annoncer la quantité de résultats sans déplacer ce focus.

```jsx
<p role="status">{matchingCourses.length} cours</p>
{matchingCourses.length === 0 && (
  <button type="button" onClick={resetFilters}>Effacer les filtres</button>
)}
```

Affichez le filtre vide après une réponse réussie. Une erreur de chargement peut proposer un bouton « Réessayer ».

## Exercice

Préparez quatre scénarios de test pour le catalogue. Pour chacun, notez le texte affiché, l’action disponible et l’emplacement attendu du focus.

## Correction

1. **Chargement initial.** Identifiez le message de chargement.
2. **Liste peuplée.** Vérifiez le nombre affiché et l’ouverture d’un cours.
3. **Filtre sans résultat.** Effacez les filtres et vérifiez que le champ reprend le focus.
4. **Panne puis reprise.** Cliquez sur « Réessayer », puis vérifiez que le catalogue réapparaît quand le service répond.$workbook$)
)
UPDATE opencampus.lessons AS lesson
SET content = material.formatted_content
FROM material
JOIN opencampus.courses AS course ON course.title = material.course_title AND course.status = 'PUBLISHED'
JOIN opencampus.chapters AS chapter ON chapter.course_id = course.id
WHERE lesson.chapter_id = chapter.id
  AND lesson.title = material.lesson_title
  AND encode(sha256(convert_to(replace(lesson.content, E'\r\n', E'\n'), 'UTF8')), 'hex') = material.previous_checksum;
