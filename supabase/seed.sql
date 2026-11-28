-- =====================================================================
-- Données initiales (PROVISOIRES) du portfolio
-- Reprend le contenu de src/lib/demo-content.ts pour que le site ne soit pas vide.
-- Tout ce contenu sera ensuite modifié depuis l'Admin.
-- À exécuter UNE SEULE FOIS, après le script de création des tables.
-- Transaction : en cas d'erreur, rien n'est inséré.
-- =====================================================================

begin;

-- PROFIL
insert into public.profil (
  nom, titre_fr, titre_en, accroche_fr, accroche_en, mot_en_valeur_fr, mot_en_valeur_en,
  intro_fr, intro_en, presentation_fr, presentation_en, photo_alt_fr, photo_alt_en,
  email, whatsapp, cv_url
) values (
  'Aissatou FAYE',
  'Référente digitale',
  'Digital Officer',
  'Je transforme les besoins des entreprises en expériences digitales claires et engageantes.',
  'I turn business needs into clear and engaging digital experiences.',
  'digitales',
  'digital',
  'Je m''appelle Aissatou FAYE. J''allie gestion de projet, design UI/UX et création audiovisuelle pour accompagner les entreprises dans leurs projets digitaux.',
  'My name is Aissatou FAYE. I combine project management, UI/UX design and audiovisual creation to support companies in their digital projects.',
  'Référente digitale en formation à Orange Digital Center, je fais le lien entre les besoins des entreprises et les solutions numériques. Mon atout : une double culture, technique grâce à ma formation en réseaux et télécommunications, et humaine grâce à plusieurs années de relation client. Je structure les projets, je conçois des interfaces et je crée des contenus audiovisuels, toujours à l''écoute des utilisateurs.',
  'Digital officer in training at Orange Digital Center, I bridge the gap between business needs and digital solutions. My strength: a dual background, technical through my studies in networks and telecommunications, and human through several years in customer relations. I structure projects, design interfaces and create audiovisual content, always listening to users.',
  'Portrait d''Aissatou FAYE',
  'Portrait of Aissatou FAYE',
  'aissatoufayewane@gmail.com',
  '+221772775076',
  null
);

-- APPARENCE (valeurs par défaut de REGLES_DESIGN.md)
insert into public.apparence (couleur_principale, police_titres, police_texte, theme_par_defaut)
values ('bordeaux', 'playfair', 'poppins', 'systeme');

-- SEO
insert into public.seo (titre_fr, titre_en, description_fr, description_en)
values (
  'Aissatou FAYE · Référente digitale',
  'Aissatou FAYE · Digital Officer',
  'Portfolio d''Aissatou FAYE, référente digitale : gestion de projet, design UI/UX, création web et audiovisuelle.',
  'Portfolio of Aissatou FAYE, digital officer: project management, UI/UX design, web and audiovisual creation.'
);

-- SECTIONS
insert into public.sections (cle, titre_fr, titre_en, mot_en_valeur_fr, mot_en_valeur_en, intro_fr, intro_en) values
  ('a-propos', 'À propos de moi', 'About me', 'moi', 'me', null, null),
  ('competences', 'Mes compétences', 'My skills', 'compétences', 'skills',
   'Une palette de compétences complémentaires pour mener un projet digital de bout en bout.',
   'A set of complementary skills to lead a digital project from start to finish.'),
  ('projets', 'Mes projets', 'My projects', 'projets', 'projects',
   'Une sélection de projets menés en formation et en accompagnement, de la stratégie à la réalisation.',
   'A selection of projects carried out in training and support, from strategy to delivery.'),
  ('parcours', 'Mon parcours', 'My background', 'parcours', 'background', null, null),
  ('contact', 'Un projet digital en tête ? Parlons-en.', 'A digital project in mind? Let''s talk.',
   'Parlons-en.', 'Let''s talk.',
   'Écrivez-moi via le formulaire ou contactez-moi directement, je vous réponds rapidement.',
   'Write to me using the form or contact me directly, I will reply quickly.');

-- CENTRES D'INTÉRÊT
insert into public.centres_interet (libelle_fr, libelle_en, icone, ordre) values
  ('Inclusion numérique', 'Digital inclusion', 'globe', 1),
  ('Mentorat et formation continue', 'Mentoring and lifelong learning', 'graduation-cap', 2),
  ('Leadership collaboratif', 'Collaborative leadership', 'users', 3),
  ('Lecture', 'Reading', 'book-open', 4),
  ('Sports collectifs', 'Team sports', 'volleyball', 5);

-- LANGUES
insert into public.langues (libelle_fr, libelle_en, niveau_fr, niveau_en, ordre) values
  ('Français', 'French', 'Courant', 'Fluent', 1),
  ('Anglais', 'English', 'Intermédiaire', 'Intermediate', 2);

-- CATÉGORIES DE COMPÉTENCES ET COMPÉTENCES
with categories as (
  insert into public.categories_competences (nom_fr, nom_en, icone, ordre) values
    ('Gestion de projet', 'Project management', 'target', 1),
    ('Création web', 'Web creation', 'code', 2),
    ('Design UI/UX', 'UI/UX design', 'layout-dashboard', 3),
    ('Design graphique', 'Graphic design', 'palette', 4),
    ('Création audiovisuelle', 'Audiovisual creation', 'video', 5),
    ('Outils collaboratifs', 'Collaboration tools', 'users', 6)
  returning id, nom_fr
)
insert into public.competences (categorie_id, nom_fr, nom_en, ordre)
select c.id, s.nom_fr, s.nom_en, s.ordre
from categories c
join (values
  ('Gestion de projet', 'Cadrage et cahier des charges', 'Scoping and specifications', 1),
  ('Gestion de projet', 'Planification et suivi', 'Planning and monitoring', 2),
  ('Gestion de projet', 'Méthode Scrum', 'Scrum method', 3),
  ('Gestion de projet', 'Recettage', 'Acceptance testing', 4),
  ('Gestion de projet', 'Veille et benchmark', 'Monitoring and benchmarking', 5),
  ('Création web', 'Sites vitrines', 'Showcase websites', 1),
  ('Création web', 'Sites e-commerce', 'E-commerce websites', 2),
  ('Création web', 'WordPress', 'WordPress', 3),
  ('Création web', 'Lovable', 'Lovable', 4),
  ('Création web', 'Claude (IA)', 'Claude (AI)', 5),
  ('Création web', 'Vibe coding', 'Vibe coding', 6),
  ('Design UI/UX', 'Recherche utilisateur et personas', 'User research and personas', 1),
  ('Design UI/UX', 'Parcours utilisateur', 'User journeys', 2),
  ('Design UI/UX', 'Wireframes et prototypes', 'Wireframes and prototypes', 3),
  ('Design UI/UX', 'Figma (Auto Layout, composants)', 'Figma (Auto Layout, components)', 4),
  ('Design UI/UX', 'Balsamiq', 'Balsamiq', 5),
  ('Design graphique', 'Logos et chartes graphiques', 'Logos and brand guidelines', 1),
  ('Design graphique', 'Illustrator', 'Illustrator', 2),
  ('Design graphique', 'Photoshop', 'Photoshop', 3),
  ('Design graphique', 'Moodboards (Milanote)', 'Moodboards (Milanote)', 4),
  ('Création audiovisuelle', 'Scénario et storyboard', 'Script and storyboard', 1),
  ('Création audiovisuelle', 'Tournage', 'Filming', 2),
  ('Création audiovisuelle', 'Montage (Premiere Pro, DaVinci Resolve, Filmora)', 'Editing (Premiere Pro, DaVinci Resolve, Filmora)', 3),
  ('Outils collaboratifs', 'Trello', 'Trello', 1),
  ('Outils collaboratifs', 'Notion', 'Notion', 2),
  ('Outils collaboratifs', 'Slack', 'Slack', 3),
  ('Outils collaboratifs', 'Google Workspace', 'Google Workspace', 4)
) as s(categorie, nom_fr, nom_en, ordre) on s.categorie = c.nom_fr;

-- EXPÉRIENCES ET FORMATIONS (dates au 1er du mois)
insert into public.experiences (type, intitule_fr, intitule_en, organisation, date_debut, date_fin, description_fr, description_en, ordre) values
  ('experience', 'Création de sites web (freelance)', 'Website creation (freelance)', 'Indépendante',
   '2026-10-01', null,
   'Conception de sites vitrines et e-commerce pour de petites entreprises, avec WordPress, Lovable et l''IA (Claude).',
   'Design of showcase and e-commerce websites for small businesses, with WordPress, Lovable and AI (Claude).', 1),
  ('experience', 'Conseillère support client', 'Customer Support Representative', 'Wave Digital Finance, Dakar',
   '2022-09-01', '2026-01-01',
   'Gestion d''un volume important d''appels, traitement des réclamations jusqu''à leur résolution, communication adaptée aux procédures.',
   'Handling a high volume of calls, resolving complaints end to end, communication adapted to procedures.', 2),
  ('experience', 'Conseillère commerciale et gestionnaire back-office', 'Sales advisor and back-office manager', 'Sonatel, Dakar',
   '2018-05-01', '2020-05-01',
   'Relation commerciale et gestion back-office des services Selfcare et Eshop.',
   'Customer relations and back-office management of the Selfcare and Eshop services.', 3),
  ('experience', 'Stages en environnement technique', 'Internships in technical environments',
   'SOTRACOM, MHA, DSI de La Poste, ministère de l''Environnement',
   '2014-08-01', '2017-02-01',
   'Quatre stages en réseaux et télécommunications.',
   'Four internships in networks and telecommunications.', 4),
  ('formation', 'Formation Référent digital', 'Digital Officer training', 'Orange Digital Center, Dakar',
   '2026-02-01', null,
   'Fin prévue en décembre 2026.', 'Expected completion in December 2026.', 1),
  ('formation', 'Master Réseaux et Télécommunications', 'Master''s degree in Networks and Telecommunications',
   'Institut Supérieur d''Informatique (ISI), Dakar', '2015-10-01', '2017-07-01', null, null, 2),
  ('formation', 'Licence Réseaux et Télécommunications', 'Bachelor''s degree in Networks and Telecommunications',
   'Institut Supérieur d''Informatique (ISI), Dakar', '2012-10-01', '2015-07-01', null, null, 3);

-- PROJETS
insert into public.projets (
  slug, titre_fr, domaine_fr, domaine_en, description_courte_fr, description_courte_en, outils,
  image_couverture_alt_fr, video_url, demo_url, contexte_fr, role_fr, resultats_fr, publie, phare, ordre
) values
  ('clip-birima', 'Clip Birima', 'Audiovisuel', 'Audiovisual',
   'Scénario, storyboard, coordination du tournage et postproduction d''un clip musical.',
   'Script, storyboard, shoot coordination and post-production of a music video.',
   array['Premiere Pro', 'DaVinci Resolve'], 'Image du projet Clip Birima', null, null,
   'Projet Clip Factory d''Orange Digital Center : réaliser en une semaine, en équipe, le clip musical du titre « Birima », de l''idée jusqu''à la diffusion.',
   'Coordination de production : répartition des rôles, suivi du planning de tournage et du montage, contrôle de la cohérence entre le scénario et les images.',
   'Un clip finalisé et un making-of, livrés dans les délais du brief, ainsi qu''une méthode de production réutilisable pour de futurs projets vidéo.',
   true, true, 1),
  ('joj-dakar-2026', 'JOJ Dakar 2026', 'Identité visuelle', 'Visual identity',
   'Logo, mascotte, charte graphique et déclinaisons print et digitales.',
   'Logo, mascot, brand guidelines and print and digital applications.',
   array['Illustrator', 'Photoshop', 'Milanote'], 'Image du projet JOJ Dakar 2026', null, null,
   'Projet Design Junior : créer en dix jours une identité visuelle complète pour les Jeux Olympiques de la Jeunesse Dakar 2026, déclinable sur tous les supports.',
   'Conception graphique et organisation des étapes, du benchmark jusqu''aux mockups, avec la justification de chaque choix.',
   'Une identité cohérente et déclinable : logo, mascotte, charte graphique, affiche, brochure, kakémonos, visuels sociaux et mockups produits.',
   true, true, 2),
  ('dakarloisirs', 'DakarLoisirs', 'UX/UI mobile', 'Mobile UX/UI',
   'Recherche utilisateur, parcours et refonte d''une application de loisirs à Dakar.',
   'User research, journeys and redesign of a leisure app in Dakar.',
   array['Figma', 'Balsamiq'], 'Image du projet DakarLoisirs', null, null,
   'Refonte d''une application mobile qui aide les habitants de Dakar à trouver des activités de loisirs : danse, sport, cuisine, musique, photo…',
   'Recherche utilisateur et design UX/UI : analyse des irritants, priorisation des améliorations et conception des écrans dans Figma.',
   'Un parcours plus clair et plus rassurant : suggestions personnalisées, filtres complets (prix, lieu, jour), informations clés et contact WhatsApp visibles, organisateurs vérifiés.',
   true, true, 3),
  ('calendrier-editorial', 'Calendrier éditorial', 'Gestion de projet', 'Project management',
   'Planification des publications d''une agence digitale : cibles, formats, objectifs.',
   'Content planning for a digital agency: targets, formats, goals.',
   array['Notion'], 'Image du projet Calendrier éditorial', null, null, null, null, null, true, false, 4),
  ('outils-collaboratifs', 'Projet outils collaboratifs', 'Gestion de projet', 'Project management',
   'Organisation d''un projet d''équipe : formulaires, présentation, agenda partagé.',
   'Organising a team project: forms, presentation, shared calendar.',
   array['Trello', 'Google Workspace'], 'Image du projet outils collaboratifs', null, null, null, null, null, true, false, 5),
  ('brochure-farmer-market', 'Brochure Farmer Market', 'Design graphique', 'Graphic design',
   'Conception d''une brochure pour un marché de producteurs locaux à Dakar.',
   'Design of a brochure for a local farmers'' market in Dakar.',
   array['Illustrator', 'Photoshop'], 'Image du projet Brochure Farmer Market', null, null, null, null, null, true, false, 6),
  ('site-vitrine', 'Site vitrine', 'Création web', 'Web creation',
   'Création d''un site vitrine pour une petite entreprise (à remplacer par un vrai projet).',
   'Showcase website for a small business (to be replaced by a real project).',
   array['WordPress'], 'Image du projet Site vitrine', null, null, null, null, null, true, false, 7),
  -- Projet MASQUÉ volontairement : sert à vérifier que la RLS le cache au public
  ('projet-masque-test', 'PROJET MASQUÉ (test)', 'Test', null,
   'Ce projet ne doit jamais apparaître sur le site public.', null,
   array['Test'], 'Projet de test masqué', null, null, null, null, null, false, true, 0);

-- ÉTAPES DE DÉMARCHE des 3 projets phares
insert into public.projet_etapes (projet_id, titre_fr, description_fr, ordre)
select p.id, e.titre, e.description, e.ordre
from public.projets p
join (values
  ('clip-birima', 'Écriture et storyboard', 'Scénario, découpage plan par plan et storyboard pour fixer les intentions avant le tournage.', 1),
  ('clip-birima', 'Préparation du tournage', 'Plan de tournage, répartition des rôles dans l''équipe, repérages et liste du matériel.', 2),
  ('clip-birima', 'Tournage', 'Coordination sur le plateau pour respecter le plan de tournage et les délais.', 3),
  ('clip-birima', 'Postproduction', 'Suivi du montage, du son et de la colorimétrie sous Premiere Pro et DaVinci Resolve.', 4),
  ('joj-dakar-2026', 'Benchmark et moodboard', 'Analyse des identités olympiques existantes et moodboard sur Milanote pour définir l''univers visuel.', 1),
  ('joj-dakar-2026', 'Logo et mascotte', 'Recherche de pistes, sélection du concept et conception du logo et de la mascotte.', 2),
  ('joj-dakar-2026', 'Charte graphique', 'Couleurs, typographies et règles d''usage pour garantir la cohérence de tous les supports.', 3),
  ('joj-dakar-2026', 'Déclinaisons print et digitales', 'Affiche, brochure, kakémonos, visuels pour les réseaux sociaux et mockups d''objets (gourdes).', 4),
  ('dakarloisirs', 'Recherche utilisateur', 'Personas, parcours utilisateur et repérage des irritants de l''application existante.', 1),
  ('dakarloisirs', 'Wireframes', 'Premières structures d''écrans sur Balsamiq pour tester l''organisation des contenus.', 2),
  ('dakarloisirs', 'Maquettes haute fidélité', 'Cinq écrans repensés dans Figma : accueil personnalisé, recherche et filtres, détail d''une activité, profil de l''organisateur et favoris.', 3),
  ('dakarloisirs', 'Tests et ajustements', 'Tests auprès d''utilisateurs et priorisation des améliorations à apporter.', 4)
) as e(slug, titre, description, ordre) on e.slug = p.slug;

-- La galerie (projet_images) et les liens sociaux restent vides :
-- ils seront ajoutés depuis l'Admin avec les vrais fichiers et les vraies adresses.

commit;
