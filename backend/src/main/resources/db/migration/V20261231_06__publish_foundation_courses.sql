-- OpenCampus foundation courses. Each checkpoint is attached to the last lesson in its chapter.
DO $catalog$
DECLARE
    course_id bigint;
    chapter_id bigint;
    lesson_id bigint;
    planned_quizzes jsonb := '[]';
    quiz jsonb;
BEGIN
    INSERT INTO opencampus.courses (title, description, status)
    VALUES ('Git en équipe', 'Préparer des commits lisibles, travailler sur une branche, relire une pull request et résoudre un conflit sans perdre le travail de l’équipe.', 'PUBLISHED')
    RETURNING id INTO course_id;

    INSERT INTO opencampus.chapters (course_id, title, position)
    VALUES (course_id, 'Préparer et partager un changement', 1) RETURNING id INTO chapter_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Du fichier modifié au commit', $lesson$Objectif
Préparer un commit qui correspond à une seule modification vérifiable.

Git distingue trois états. Le dossier de travail contient les fichiers que vous éditez. L’index contient les versions prêtes pour le prochain commit. Le dernier commit sert de point de comparaison. Une modification peut donc être présente dans le dossier sans être dans l’index.

Exemple guidé
Dans une branche de travail, vous corrigez une instruction dans README.md et ajoutez un fichier notes.txt pour vos idées. Lancez git status pour repérer les deux fichiers. Exécutez git diff -- README.md et relisez la correction. Puis lancez git add README.md et git diff --cached. Le second diff affiche ce que Git enregistrera. Créez le commit avec git commit -m "Clarifier le démarrage local". Les notes restent dans le dossier.

Exercice
Sur un dépôt d’exercice, modifiez deux lignes éloignées d’un fichier. La première corrige une commande, la seconde ajoute une idée pour plus tard. Utilisez git add -p pour choisir le premier bloc, puis inspectez git diff --cached avant le commit.

Correction
Le diff de l’index contient uniquement la correction. Après le commit, git diff montre encore la seconde modification et git status indique que le fichier a des changements à enregistrer. Si vous avez préparé le mauvais bloc, git restore --staged nom-du-fichier le retire de l’index tout en conservant votre travail.$lesson$, 1)
    RETURNING id INTO lesson_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Branches et pull requests', $lesson$Objectif
Proposer un changement que quelqu’un d’autre peut comprendre et tester.

Une branche désigne le dernier commit d’une ligne de travail. Créez-la depuis la branche de référence à jour avec git switch -c docs/demarrage. Lorsque le changement est prêt, git push -u origin docs/demarrage publie la branche et configure son suivi. Dans la pull request, vérifiez que la branche de destination correspond à celle attendue par l’équipe.

Exemple guidé
Vous ajoutez une instruction pour choisir le port du backend. Rédigez une description qui explique le problème, identifie la commande ajoutée et rapporte ce que vous avez essayé. Un résultat vérifiable serait « Le backend répond à /actuator/health sur le port configuré ».

Exercice
Deux changements sont prêts. Le premier corrige un lien brisé dans le guide. Le second renomme plusieurs endpoints. Proposez un découpage en branches et écrivez une phrase de test pour chaque changement.

Correction
Deux branches permettent de relire et de fusionner indépendamment les changements. Pour le lien, ouvrez la cible depuis le guide. Pour les endpoints, vérifiez les clients existants et les réponses aux nouvelles routes. Dans la description, signalez toute incompatibilité afin que la personne qui relit puisse tester les bons scénarios.$lesson$, 2)
    RETURNING id INTO lesson_id;

    planned_quizzes := planned_quizzes || jsonb_build_array(jsonb_build_object(
        'lessonId', lesson_id, 'title', 'Vérification du flux de contribution', 'questions', $questions$[
        {"prompt":"Quelle commande affiche le contenu déjà préparé pour le prochain commit ?","options":["git status","git diff --cached","git log -1"],"answer":1},
        {"prompt":"Que fait git restore --staged README.md dans l’exemple de la leçon ?","options":["Il annule la dernière fusion","Il annule les modifications du fichier","Il retire le fichier de l’index et garde ses modifications locales"],"answer":2},
        {"prompt":"Quel résultat de test aide le plus à relire une pull request sur un nouveau port ?","options":["La réponse du point de contrôle sur le port configuré","Le nom de la branche locale uniquement","Le nombre de fichiers du dépôt"],"answer":0},
        {"prompt":"Quel découpage convient à deux changements indépendants ?","options":["Une branche avec des commits répartis au hasard","Une branche par changement","Un commit contenant les changements et les notes de travail"],"answer":1}
    ]$questions$::jsonb));

    INSERT INTO opencampus.chapters (course_id, title, position)
    VALUES (course_id, 'Réconcilier deux versions', 2) RETURNING id INTO chapter_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Comprendre et résoudre un conflit', $lesson$Objectif
Fusionner deux modifications concurrentes en reconstruisant le résultat attendu.

Git détecte un conflit lorsqu’il ne peut pas combiner automatiquement des changements. Il s’arrête et laisse le choix à la personne qui effectue la fusion. Commencez par git status pour identifier les fichiers concernés. Dans un fichier en conflit, les marqueurs délimitent les versions à comparer. Lisez aussi les commits qui expliquent pourquoi les lignes ont changé.

Exemple guidé
Une branche affiche « Publier le cours » sur un bouton. L’autre ajoute la traduction « Publier le brouillon » pour indiquer que le cours n’est pas encore accessible aux élèves. Vérifiez ce que fait réellement le bouton. S’il enregistre un brouillon, « Enregistrer le brouillon » décrit son action. Écrivez ce résultat, retirez les marqueurs, puis testez le bouton.

Exercice
Le guide de la branche principale mentionne le port 8080. Une autre branche indique 18080 pour Docker. Proposez une résolution qui garde les deux usages explicites.

Correction
Indiquez 8080 pour un lancement direct et le port publié par Compose pour Docker, avec 18080 comme exemple si ce port est configuré. Après résolution, exécutez git add sur le fichier et terminez la fusion avec git merge --continue. Un diff lisible et un test des deux commandes valent mieux qu’un choix fondé sur l’ordre des versions.$lesson$, 1)
    RETURNING id INTO lesson_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Relire, corriger et vérifier après fusion', $lesson$Objectif
Corriger un changement partagé et vérifier son effet sur la branche de destination.

Après une fusion, comparez le comportement à la description de la pull request. Sur un projet React, lancez le build et parcourez au moins le chemin modifié dans le navigateur. Pour une API, vérifiez une réponse attendue et un cas d’erreur pertinent. Un test qui réussit sur une branche ne prouve pas que le résultat combiné fonctionne.

Exemple guidé
Un commit déjà partagé modifie un lien vers le mauvais catalogue. Identifiez le commit dans git log, créez une branche de correction et utilisez git revert avec son identifiant si vous devez inverser l’ensemble de ce commit. Git prépare alors un nouveau commit inverse. Vérifiez le diff avant de l’envoyer.

Exercice
Un commit ajoute trois liens utiles et en casse un quatrième. L’équipe utilise déjà les trois liens. Décidez entre annuler tout le commit et appliquer une correction ciblée. Décrivez le test à consigner.

Correction
Un commit de correction pour le quatrième lien conserve les trois ajouts. Ouvrez les quatre cibles depuis l’interface et notez leur destination attendue. Réservez l’annulation complète à un changement qui doit être retiré dans son ensemble.$lesson$, 2)
    RETURNING id INTO lesson_id;

    planned_quizzes := planned_quizzes || jsonb_build_array(jsonb_build_object(
        'lessonId', lesson_id, 'title', 'Vérification de la fusion et de la relecture', 'questions', $questions$[
        {"prompt":"Quelle commande indique les fichiers encore en conflit ?","options":["git status","git push","git tag"],"answer":0},
        {"prompt":"Comment signaler à Git qu’un fichier fusionné a été vérifié ?","options":["Fermer l’éditeur","Supprimer la branche distante","Exécuter git add sur le fichier résolu"],"answer":2},
        {"prompt":"Quel est l’effet de git revert sur un commit partagé ?","options":["Il réécrit la branche distante","Il ajoute un commit qui inverse les changements","Il crée uniquement un fichier de sauvegarde"],"answer":1},
        {"prompt":"Que faut-il vérifier après la fusion de deux changements ?","options":["Uniquement le titre de chaque commit","Le résultat combiné sur la branche de destination","Uniquement les tests de la première branche"],"answer":1}
    ]$questions$::jsonb));

    INSERT INTO opencampus.courses (title, description, status)
    VALUES ('SQL pour un catalogue de cours', 'Modéliser cours, leçons et inscriptions, écrire des jointures qui préservent les cours vides et vérifier les résultats d’une agrégation.', 'PUBLISHED')
    RETURNING id INTO course_id;

    INSERT INTO opencampus.chapters (course_id, title, position)
    VALUES (course_id, 'Modéliser les données', 1) RETURNING id INTO chapter_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Identifier les entités et leurs clés', $lesson$Objectif
Modéliser un cours et ses leçons dans deux tables liées.

Chaque cours a un identifiant stable et un titre. Chaque leçon a son propre identifiant, un intitulé, une position et l’identifiant du cours auquel elle appartient. Utilisez une clé primaire pour identifier chaque ligne et une clé étrangère pour imposer l’existence de la ligne parent. Deux cours peuvent avoir le même titre sans représenter le même cours.

Exemple guidé
Une table cours contient les colonnes id et titre. La table lecons contient id, cours_id, titre et position. Déclarez cours_id avec REFERENCES cours(id) et NOT NULL pour qu’aucune leçon ne soit enregistrée sans cours. Une contrainte CHECK (position > 0) empêche les positions négatives ou nulles lorsque position est aussi NOT NULL.

Exercice
Le même étudiant peut suivre plusieurs cours et chaque cours peut accueillir plusieurs étudiants. Dessinez les tables nécessaires. Précisez comment empêcher deux inscriptions du même étudiant au même cours.

Correction
Ajoutez une table inscriptions avec etudiant_id et cours_id, chacun référant à sa table. Une clé primaire composée (etudiant_id, cours_id) empêche les doublons et identifie une inscription. Un statut ou une date d’inscription décrit la relation. Ces champs appartiennent à inscriptions, où leur valeur peut varier d’un cours à l’autre pour le même étudiant.$lesson$, 1)
    RETURNING id INTO lesson_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Choisir et vérifier une contrainte', $lesson$Objectif
Faire respecter les règles du catalogue même lorsque les données sont écrites en dehors de l’interface.

Une validation d’interface donne un retour rapide. Une contrainte en base protège la règle pour toutes les écritures. Utilisez NOT NULL pour une valeur obligatoire, UNIQUE pour une valeur ou une combinaison unique, CHECK pour une condition sur la ligne et REFERENCES pour un lien vers une autre table.

Exemple guidé
Pour un ordre de lecture, imposez une position entière positive. Si votre produit interdit deux leçons au même rang dans un cours, ajoutez UNIQUE (cours_id, position). Une contrainte UNIQUE (position) serait trop large car chaque cours doit pouvoir commencer à la position 1. Si vous autorisez les rangs identiques, choisissez un second critère pour obtenir un ordre déterministe, par exemple ORDER BY position, id.

Exercice
Pour une politique qui interdit deux leçons au même rang dans un cours, prévoyez trois insertions de vérification. La première doit réussir, la deuxième échouer et la troisième réussir dans un autre cours.

Correction
Insérez une leçon au rang 1 du cours 10. Une autre leçon au rang 1 du cours 10 viole la contrainte composée. Le rang 1 du cours 20 reste disponible. Dans une base de test, exécutez chaque insertion dans une transaction séparée ou rétablissez un point de sauvegarde après l’erreur, car PostgreSQL interrompt la transaction courante lorsqu’une instruction échoue.$lesson$, 2)
    RETURNING id INTO lesson_id;

    planned_quizzes := planned_quizzes || jsonb_build_array(jsonb_build_object(
        'lessonId', lesson_id, 'title', 'Vérification du schéma et des contraintes', 'questions', $questions$[
        {"prompt":"Quel champ relie une leçon à son cours dans le modèle proposé ?","options":["lecons.cours_id","cours.titre","lecons.position"],"answer":0},
        {"prompt":"Quelle contrainte interdit une double inscription au même cours ?","options":["UNIQUE (cours_id)","UNIQUE (etudiant_id, cours_id)","UNIQUE (etudiant_id)"],"answer":1},
        {"prompt":"Quelle règle permet d’avoir une position 1 dans deux cours différents ?","options":["UNIQUE (position)","CHECK (position = 1)","UNIQUE (cours_id, position)"],"answer":2},
        {"prompt":"Quelle combinaison assure qu’une position ne peut être ni absente ni négative ?","options":["NOT NULL et CHECK (position > 0)","CHECK (position > 0) uniquement","Une clé étrangère sur le titre"],"answer":0}
    ]$questions$::jsonb));

    INSERT INTO opencampus.chapters (course_id, title, position)
    VALUES (course_id, 'Interroger le catalogue', 2) RETURNING id INTO chapter_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Joindre deux tables sans perdre les cours vides', $lesson$Objectif
Choisir une jointure en fonction des lignes que le résultat doit conserver.

Une jointure interne retourne les paires de lignes dont la condition correspond. Une jointure gauche conserve toutes les lignes de la table de gauche. Lorsqu’un cours n’a aucune leçon, les colonnes de la leçon valent NULL dans le résultat.

Exemple guidé
SELECT c.id, c.titre, l.titre AS lecon
FROM cours AS c
LEFT JOIN lecons AS l ON l.cours_id = c.id
ORDER BY c.id, l.position, l.id;

Si le cours 1 contient deux leçons et le cours 2 est vide, le résultat contient trois lignes. Le cours 1 apparaît deux fois. Le cours 2 apparaît une fois avec une leçon à NULL.

Exercice
Ajoutez une condition qui ne joint que les leçons de position 1, tout en gardant les cours sans leçon de position 1. Comparez les résultats en plaçant la condition dans ON puis dans WHERE.

Correction
ON l.cours_id = c.id AND l.position = 1 limite les correspondances et garde les lignes de gauche sans correspondance. WHERE l.position = 1 supprime ensuite les lignes dont la position est NULL. Le choix dépend de l’information demandée. Pour afficher tous les cours, placez cette condition dans ON.$lesson$, 1)
    RETURNING id INTO lesson_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Compter les lignes au bon niveau', $lesson$Objectif
Calculer le nombre de leçons par cours et repérer les comptages gonflés.

COUNT(*) compte les lignes du résultat. COUNT(l.id) compte les identifiants non nuls. Avec une jointure gauche, cette différence compte précisément pour les cours vides.

Exemple guidé
SELECT c.id, c.titre, COUNT(l.id) AS nombre_lecons
FROM cours AS c
LEFT JOIN lecons AS l ON l.cours_id = c.id
GROUP BY c.id, c.titre
ORDER BY c.id;

Construisez un petit jeu d’essai. Le cours 1 a deux leçons et trois inscriptions. Le cours 2 n’a aucune leçon. La requête retourne 2 et 0. Si vous joignez également inscriptions au même niveau, chaque leçon du cours 1 correspond aux trois inscriptions et le comptage naïf donne 6.

Exercice
Proposez une requête qui retourne le nombre de leçons et d’inscriptions sur la même ligne sans multiplication des résultats.

Correction
Calculez un total par cours dans une sous-requête sur lecons et un autre dans une sous-requête sur inscriptions. Joignez ensuite ces deux résultats à cours. Utilisez COALESCE(total, 0) pour représenter un compte absent. Vérifiez le cours 1 qui doit donner 2 et 3, puis le cours 2 qui doit donner 0 pour les leçons.$lesson$, 2)
    RETURNING id INTO lesson_id;

    planned_quizzes := planned_quizzes || jsonb_build_array(jsonb_build_object(
        'lessonId', lesson_id, 'title', 'Vérification des jointures et agrégations', 'questions', $questions$[
        {"prompt":"Quelle jointure conserve un cours sans leçon lorsque cours est la table de gauche ?","options":["INNER JOIN","LEFT JOIN","Une jointure interne avec ORDER BY"],"answer":1},
        {"prompt":"Où placer l.position = 1 pour conserver les cours sans première leçon ?","options":["Dans ON avec la condition de jointure","Dans WHERE après la jointure","Dans la liste GROUP BY seulement"],"answer":0},
        {"prompt":"Quel total retourne COUNT(l.id) pour un cours sans leçon après une jointure gauche ?","options":["Un","NULL","Zéro"],"answer":2},
        {"prompt":"Comment éviter de multiplier les leçons par les inscriptions ?","options":["Trier les lignes par identifiant","Agréger chaque relation par cours avant de joindre","Renommer les tables avec des alias différents"],"answer":1}
    ]$questions$::jsonb));

    INSERT INTO opencampus.courses (title, description, status)
    VALUES ('Construire une interface accessible avec React', 'Réaliser une recherche et une navigation de cours utilisables au clavier. Tester les formulaires, les résultats et les états d’erreur.', 'PUBLISHED')
    RETURNING id INTO course_id;

    INSERT INTO opencampus.chapters (course_id, title, position)
    VALUES (course_id, 'Donner une structure et des commandes à la page', 1) RETURNING id INTO chapter_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Choisir les bons éléments HTML', $lesson$Objectif
Utiliser les éléments HTML natifs pour transmettre la structure et les actions d’une page React.

Le balisage décrit les rôles de l’interface. Un lien mène à une destination et possède une adresse. Un bouton déclenche une action dans l’interface. Un titre annonce le contenu d’une section. React garde les propriétés de ces éléments lorsqu’il les rend dans le navigateur.

Exemple guidé
Dans un catalogue, faites du titre du cours un lien vers sa page. Pour retirer un domaine sélectionné sans quitter le catalogue, utilisez un bouton de type button. Utilisez un titre principal pour le catalogue et des titres de niveau 2 pour les résultats. Le niveau suit la structure du contenu. Les styles CSS définissent séparément sa taille.

Exercice
Un composant React rend une carte qui ouvre une page de cours au clic. À l’intérieur, une commande enregistre le cours dans une liste de lecture. Proposez une structure utilisable au clavier.

Correction
Placez un lien sur le titre et un bouton distinct pour enregistrer le cours. Les deux commandes peuvent être atteintes avec Tab et leurs noms indiquent leur fonction. Vérifiez que l’activation du bouton ne suit pas le lien. Préférez cette structure à un bouton imbriqué dans un lien, qui rend l’interaction ambiguë.$lesson$, 1)
    RETURNING id INTO lesson_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Nommer les champs et annoncer les erreurs', $lesson$Objectif
Créer un formulaire dont chaque champ et chaque erreur sont identifiables.

Un champ doit avoir un nom accessible. Le texte d’un label lié à un identifiant le fournit. En JSX, utilisez htmlFor sur le label et id sur le champ, ou placez le champ directement dans le label. Un placeholder peut donner un exemple, mais disparaît dès que la personne saisit une valeur.

Exemple guidé
<label htmlFor="course-email">Adresse e-mail</label>
<input id="course-email" type="email" required />

Pour une erreur renvoyée par le serveur, affichez un message à côté du champ. Donnez-lui un identifiant et référencez-le avec aria-describedby. Ajoutez aria-invalid au champ associé si sa valeur est à corriger. Utilisez un message général annoncé si le serveur est indisponible et conservez les saisies utiles.

Exercice
Un formulaire refuse une adresse déjà utilisée. Rédigez le message, déterminez à quel champ il appartient puis expliquez ce qui doit rester après l’erreur.

Correction
Le message « Cette adresse est déjà utilisée. Connectez-vous ou choisissez une autre adresse » propose une action. Il est lié au champ e-mail. Conservez le nom et l’adresse pour que l’utilisateur puisse corriger son choix. Vérifiez au clavier que le message et le champ sont accessibles et que le bouton de soumission redevient utilisable.$lesson$, 2)
    RETURNING id INTO lesson_id;

    planned_quizzes := planned_quizzes || jsonb_build_array(jsonb_build_object(
        'lessonId', lesson_id, 'title', 'Vérification du balisage et des formulaires', 'questions', $questions$[
        {"prompt":"Quel élément mène à la page d’un cours ?","options":["Un bouton sans destination","Une div cliquable","Un lien avec une adresse"],"answer":2},
        {"prompt":"Comment relier un label à un champ en JSX ?","options":["Avec htmlFor sur le label et le même id sur le champ","Avec className identique sur les deux","Avec un placeholder seul"],"answer":0},
        {"prompt":"Quel attribut peut associer un champ à son message d’erreur ?","options":["aria-hidden","aria-describedby","tabIndex"],"answer":1},
        {"prompt":"Comment proposer une action d’enregistrement sur une carte qui contient un lien ?","options":["Imbriquer un bouton dans le lien","Remplacer le lien par une div cliquable","Placer un bouton indépendant à côté du lien"],"answer":2}
    ]$questions$::jsonb));

    INSERT INTO opencampus.chapters (course_id, title, position)
    VALUES (course_id, 'Tester les interactions et les retours', 2) RETURNING id INTO chapter_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Piloter un parcours avec le clavier', $lesson$Objectif
Contrôler que chaque action importante est atteignable et visible au clavier.

Commencez au début de la page et avancez avec Tab. Repérez l’ordre des éléments et gardez un indicateur de focus visuellement distinct. Essayez Maj+Tab pour revenir. Utilisez Entrée sur les liens et Entrée ou Espace sur les boutons natifs. Notez les actions qui demandent une souris ou laissent le focus derrière elles.

Exemple guidé
La recherche d’un catalogue ne renvoie aucun cours. Le bouton « Effacer les filtres » réinitialise la liste puis disparaît. Placez le focus dans le champ de recherche après ce clic. Sans cette étape, le navigateur peut rendre le focus au corps de la page et obliger la personne à recommencer sa navigation.

Exercice
Sur un lecteur de cours, activez « Leçon suivante » et supposez que le bouton disparaît lorsque vous atteignez la dernière leçon. Décrivez une destination de focus logique et la façon de la tester.

Correction
Focalisez le titre de la nouvelle leçon après le changement. Un titre avec tabIndex={-1} accepte un focus programmatique sans ajouter un arrêt permanent dans la séquence Tab. Testez l’activation par Entrée, vérifiez le focus, puis pressez Tab pour atteindre la prochaine commande pertinente.$lesson$, 1)
    RETURNING id INTO lesson_id;

    INSERT INTO opencampus.lessons (chapter_id, title, content, position)
    VALUES (chapter_id, 'Distinguer chargement, résultats et erreurs', $lesson$Objectif
Donner un retour compréhensible quand la recherche ou le chargement modifie la page.

Pendant une requête, indiquez ce qui charge. Une fois la réponse reçue, affichez le contenu ou un état vide. Une réponse vide signifie que la requête a réussi avec zéro élément. Si le serveur ne répond pas, expliquez que le chargement a échoué et fournissez une commande de nouvelle tentative.

Exemple guidé
Un champ de recherche reste actif lors du filtrage local. Affichez la quantité de résultats dans une zone role="status" afin qu’un changement puisse être annoncé sans déplacer le focus. Lorsque zéro résultat correspond au filtre, proposez de le retirer. Gardez un message et un bouton distincts pour une erreur HTTP.

Exercice
Préparez quatre scénarios de vérification pour la page du catalogue. Incluez la situation où une recherche ne correspond à rien et celle où le serveur se remet après un échec.

Correction
Vérifiez le chargement initial, une liste peuplée, un filtre sans résultat avec remise à zéro et une erreur réseau suivie d’une nouvelle tentative réussie. Pour chacun, notez le texte affiché, l’action possible et l’emplacement du focus. Les quatre scénarios couvrent des décisions différentes de l’utilisateur.$lesson$, 2)
    RETURNING id INTO lesson_id;

    planned_quizzes := planned_quizzes || jsonb_build_array(jsonb_build_object(
        'lessonId', lesson_id, 'title', 'Vérification du clavier et des états', 'questions', $questions$[
        {"prompt":"Où renvoyer le focus lorsque le bouton Effacer les filtres disparaît ?","options":["Au champ de recherche","Au bas de la page","À une image non interactive"],"answer":0},
        {"prompt":"Quel réglage permet de focaliser un titre sans l’ajouter à Tab ?","options":["tabIndex={1}","tabIndex={-1}","aria-hidden=\"true\""],"answer":1},
        {"prompt":"Quel retour correspond à une erreur de chargement ?","options":["Afficher zéro cours sans explication","Cacher tous les éléments","Expliquer l’échec et proposer de réessayer"],"answer":2},
        {"prompt":"Quel rôle annonce discrètement le nombre de résultats sans déplacer le focus ?","options":["status","presentation","img"],"answer":0}
    ]$questions$::jsonb));

    FOR quiz IN SELECT value FROM jsonb_array_elements(planned_quizzes)
    LOOP
        INSERT INTO opencampus.quizzes (lesson_id, title, passing_percent, definition)
        SELECT (quiz->>'lessonId')::bigint, quiz->>'title', 75, jsonb_build_object(
            'questions', jsonb_agg(jsonb_build_object(
                'id', gen_random_uuid(),
                'prompt', question.value->>'prompt',
                'points', 1,
                'options', choices.options,
                'correctOptionId', choices.options->((question.value->>'answer')::integer)->'id'
            ) ORDER BY question.position)
        )
        FROM jsonb_array_elements(quiz->'questions') WITH ORDINALITY AS question(value, position)
        CROSS JOIN LATERAL (
            SELECT jsonb_agg(jsonb_build_object('id', gen_random_uuid(), 'text', option.value)
                             ORDER BY option.position) AS options
            FROM jsonb_array_elements_text(question.value->'options')
                WITH ORDINALITY AS option(value, position)
        ) AS choices;
    END LOOP;
END;
$catalog$;
