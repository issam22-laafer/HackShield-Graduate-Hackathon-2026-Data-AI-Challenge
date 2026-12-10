# Prototype du hackathon

## Parcours de démonstration

Lancer l’API depuis le [README](README.md#executer-lapi-locale).
Dans `/docs`, exécuter `GET /api/claims`, puis `POST /api/claims/{claim_id}/analyze`.
Ouvrir les citations pour comparer le formulaire, le devis et la clause appliquée.

| Dossier | Résultat | Vérification |
| --- | --- | --- |
| CLM-SYN-001 | Couvert, automatique | 1 850 € de devis moins 300 € de franchise donnent 1 550 € selon C-01 et C-05. |
| CLM-SYN-003 | Revue fraude | Le devis du 18 novembre précède le choc déclaré le 25. Les montants de 1 850 € et 9 800 € divergent. C-04 demande une vérification humaine. |
| CLM-DEMO-001 | Revue humaine | Le formulaire inclut une garantie collision et une franchise. Il manque les dates de validité exigées par C-01. |
| CLM-SYN-002 | Revue humaine | Le dossier contient une image et aucun devis exploitable. C-03 justifie la demande de pièce. |
| CLM-SYN-004 | Exclusion automatique | La panne mécanique déclarée sans collision relève de C-02. |

## Fonctionnement actuel

1. FastAPI charge les quatre dossiers de `data/synthetic-dataset` et le formulaire autonome de `data/sample-claim`. Ce dernier contient la police, le montant dans l’incident et des pièces décrites par des objets. Le mot « choc » permet de reconnaître la collision dans sa description.
2. Le moteur lit le devis texte et les cinq clauses Markdown. Il associe chaque fait à un identifiant et à sa source, puis valide la structure avec le schéma JSON fourni.
3. LangGraph exécute un unique nœud de décision. La fonction `decide` reçoit uniquement l’EvidenceStore. Les règles sélectionnent les clauses par identifiant, contrôlent les dates et calculent la franchise. Une référence absente interrompt la production du résultat.
4. Le frontend affiche la décision, le routage et les extraits cités. Un écart de montant et un devis antérieur au sinistre ajoutent chacun 0,5 à l’indicateur de risque. Cette heuristique peut signaler une simple erreur de saisie.

La route photo appelle Gemma 4 via Ollama sur demande. Elle vérifie la structure et les coordonnées des observations avant affichage. Le flux principal fonctionne sans serveur d’inférence. Les observations photo restent indépendantes de la décision. Les fichiers SVG du kit servent d’illustrations.

## Mesures et limites

Les quatre cas de développement reproduisent les quatre décisions et routages attendus.
Les tests vérifient les clauses requises, le calcul avec une franchise modifiée,
la suppression du devis et le rejet d’une citation absente. Le dossier autonome
sert à vérifier la compatibilité du format. La suite utilise des réponses simulées
pour tester la vision. La précision sur des photos VehiDE reste à mesurer.

Sur cette machine, 100 requêtes séquentielles via FastAPI TestClient ont pris
1,809 ms en moyenne et 3,973 ms au 95e percentile selon le [rapport](results/evaluation.json). Protocole sous Python 3.14 :
un passage de chauffe sur les cinq dossiers, puis 20 passages dans le même ordre.
Seul l’appel à `POST /analyze` est chronométré en mémoire, hors réseau et vision.
Le flux de décision local ne facture aucun appel à un fournisseur externe.
Le coût matériel et la capacité sous charge restent à mesurer.

## Passage à l’échelle envisagé

Pour un pilote, conserver les pièces et la version de police, historiser les
décisions et attribuer les revues aux gestionnaires. Placer les tâches de vision
dans une file persistante avec reprise sur erreur. Mesurer la latence de bout en
bout, le coût par dossier et le temps de revue sur un lot indépendant avant de
dimensionner les ressources. Le schéma de référence ci-dessous décrit la cible.

## Architecture de reference

```text
Dossier entrant
    |
    v
Validation -> Classification -> Orchestrateur deterministe
                                |        |        |
                                v        v        v
                         Image agent  PDF agent  Form/audio agent
                                \        |        /
                                 v       v       v
                              EvidenceStore
                                  |
                 +----------------+----------------+
                 v                                 v
          Raisonneur contrat                 Agregateur fraude
                 |                                 |
                 +----------------+----------------+
                                  v
                         Auditeur de coherence
                                  |
                         Arbitre aveugle
                                  |
                    Decision ou revue humaine
                                  |
                         Lettre de sortie
```

## Regle d'architecture

Le coordinateur est du code. Il determine les etapes, les retries et les etats d'erreur. Un modele de langage ne doit pas decider dynamiquement quelles etapes de controle sont necessaires.

## Frontiere EvidenceStore

Les specialistes lisent les pieces qui correspondent a leur role et ecrivent des preuves structurees. L'arbitre recoit uniquement le contenu valide de l'EvidenceStore. Le test minimal consiste a executer l'arbitre avec les pieces brutes indisponibles.

## Etats d'erreur minimaux

- `invalid_input` : dossier incomplet ou type de fichier non supporte ;
- `low_quality` : image, audio ou document inutilisable ;
- `extraction_failed` : extraction partielle ou en echec ;
- `citation_invalid` : preuve citee absente de l'EvidenceStore ;
- `needs_human_review` : ambiguite, risque eleve ou confiance insuffisante.

## Technologies possibles

Python, Pydantic, FastAPI, pytest, Next.js et TypeScript sont recommandes mais non obligatoires. LiteLLM, Transformers, Supabase et Langfuse sont des options. Une solution sans cloud est recevable si elle est reproductible.