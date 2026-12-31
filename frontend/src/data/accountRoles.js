export const accountRoles = {
  STUDENT: {
    label: 'Étudiant',
    permissions: 'Suivre les cours publiés, passer les quiz et télécharger ses propres certificats.',
  },
  INSTRUCTOR: {
    label: 'Formateur',
    permissions: 'Créer, modifier et publier ses propres cours, leçons, ressources et quiz.',
  },
  ADMIN: {
    label: 'Administrateur',
    permissions: 'Gérer tous les cours et attribuer les rôles Étudiant et Formateur aux comptes inscrits.',
  },
};
