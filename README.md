# VeriClaim Hackathon

VeriClaim est un prototype de tri et d'arbitrage de sinistres d'assurance. Le systeme recoit un dossier de sinistre automobile et produit une decision traceable, un score de risque de fraude et un projet de lettre.

Ce depot est le kit de depart des equipes. Il contient le sujet, le perimetre recommande, les contrats d'echange, un dossier de demonstration et la grille d'evaluation.

## Démonstration VeriClaim

Commencer par [l’installation de l’API](#executer-lapi-locale), puis consulter
[le parcours de démonstration et les mesures](ARCHITECTURE.md#prototype-du-hackathon).
Le frontend peut charger les cinq dossiers via `GET /api/claims`.

## Demarrage rapide

1. Lire [BRIEF.md](BRIEF.md), puis choisir un niveau d'ambition.
2. Prendre connaissance du contrat [contracts/evidence-store.schema.json](contracts/evidence-store.schema.json).
3. Executer la chaine sur [data/sample-claim](data/sample-claim/).
4. Mesurer le resultat avec [EVALUATION.md](EVALUATION.md).
5. Pour noter les equipes, suivre [EVALUATOR_GUIDE.md](EVALUATOR_GUIDE.md).
6. Completer [SUBMISSION.md](SUBMISSION.md) avant la soutenance.
7. Pour le workflow des branches et les acces directs, suivre [COLLABORATION.md](COLLABORATION.md).
8. Pour les resultats et metriques a fournir, suivre [RESULTS_EXPECTATIONS.md](RESULTS_EXPECTATIONS.md).

## Travail demande aux equipes

Construire un prototype qui transforme un dossier de sinistre automobile en decision exploitable et verifiable.

Le prototype doit au minimum :

- recevoir et valider un dossier de sinistre ;
- analyser au moins deux modalites, par exemple formulaire + image ou formulaire + document ;
- produire des conclusions structurees dans l'EvidenceStore ;
- rechercher les clauses pertinentes du contrat et citer les preuves utilisees ;
- calculer un score de risque de fraude avec des signaux explicables ;
- prendre une decision ou orienter le dossier vers une revue humaine ;
- gerer au moins un fichier manquant, une information contradictoire ou une sortie invalide ;
- fournir une demonstration, des tests et des mesures ;
- documenter les choix techniques, les limites, la latence et le cout estime.

Les equipes peuvent choisir le niveau de base, intermediaire ou avance decrit dans [BRIEF.md](BRIEF.md). Elles doivent privilegier une chaine complete et mesuree plutot qu'une couverture superficielle de toutes les modalites.

## Dataset principal recommande

Le projet recommande **VehiDE** pour l'analyse des dommages automobiles. Il contient environ 13 945 photos haute resolution et plus de 32 000 instances annotees. La page du dataset indique une licence Apache 2.0. Les instructions de telechargement reproductibles sont dans [data/vehide/README.md](data/vehide/README.md).

Les images ne sont pas incluses dans GitHub en raison de leur taille ; chaque equipe les telecharge localement.

Le pack de cas synthetiques inclut aussi des declarations, polices, clauses de contrat et resultats attendus pour tester le flux complet : [data/synthetic-dataset/README.md](data/synthetic-dataset/README.md).



## Principes non negociables

- Les donnees de demonstration sont synthetiques : ne jamais deposer de donnees personnelles reelles.
- L'arbitre ne lit que l'EvidenceStore, jamais les pieces brutes.
- Toute affirmation de decision doit citer un `evidence_id` existant.
- Une sortie invalide doit etre rejetee explicitement et rester observable.
- Les secrets restent dans un fichier `.env` local et ne sont jamais commites.

## Structure

```text
BRIEF.md                 Sujet et objectifs
ARCHITECTURE.md          Architecture cible et flux de demo
DATASETS.md              Donnees autorisees et regles de confidentialite
EVALUATION.md            Mesures et grille de notation
SUBMISSION.md            Checklist de rendu des equipes
EVALUATOR_GUIDE.md       Procedure de notation commune
contracts/               Contrats JSON de l'interface entre agents
data/sample-claim/       Dossier synthetique de demonstration
data/synthetic-dataset/  Cas, polices et contrat synthetiques
data/vehide/             Instructions pour le dataset image principal
```

## Services optionnels

Une implementation locale est acceptable. Les services suivants sont facultatifs : un fournisseur LLM, Supabase pour la persistance et Langfuse pour la tracabilite. Les equipes doivent documenter leurs choix et les limites de leur prototype.

## Licence des donnees

Chaque equipe doit verifier la licence des jeux de donnees externes utilises et l'indiquer dans sa presentation. Le dossier `data/sample-claim` est synthetique et fourni uniquement pour la demonstration.
## Executer l'API locale

Depuis la racine du depot, avec Python 3.10 ou plus recent :

```sh
python -m pip install -r requirements.txt
python -m uvicorn vericlaim.api:app --reload
```

```sh
curl http://127.0.0.1:8000/api/claims
curl -X POST http://127.0.0.1:8000/api/claims/CLM-SYN-001/analyze
curl -X POST http://127.0.0.1:8000/api/claims/CLM-DEMO-001/analyze
```

L'API charge les dossiers synthetiques. L'extraction valide l'EvidenceStore avant
de le transmettre au graphe LangGraph. L'arbitre applique des regles deterministes
aux preuves structurees. Le score de risque est un indicateur heuristique.
Le moteur lit le devis texte fourni. L'analyse photo est un endpoint complementaire.
Voir le [contrat API](contracts/claims-api.md) pour integrer le frontend.

## Interface web (Next.js)

L'interface vit dans [web/](web/). Avec l'API demarree sur le port 8000 :

```sh
cd web
npm install
npm run dev        # http://localhost:3000
npm test           # validation du contrat d'analyse
```

Pages : accueil, file des dossiers (`/claims`), analyse d'un dossier
(`/claims/CLM-SYN-001`), regles de decision (`/how-it-works`), clauses
(`/policy`) et mesures (`/results`). Les composants serveur appellent l'API
directement ; le navigateur passe par la reecriture `/api/*` de Next.js pour
l'envoi de photo. Les pages Politique et Resultats lisent les fichiers du depot.
Variable optionnelle : `VERICLAIM_API_URL` (par defaut `http://127.0.0.1:8000`).

Pour vérifier les cinq dossiers, les citations, la franchise et les erreurs de vision :

```sh
python -m unittest discover -s tests
```

## Évaluation reproductible

```sh
python -m vericlaim.evaluate
python -m vericlaim.evaluate --rounds 20 > results/evaluation.json
```

Le [rapport](results/evaluation.json) distingue les quatre cas publics et cinq
perturbations dérivées du premier dossier. Il vérifie les décisions, le routage,
les références et les clauses attendues. Ces tests de régression ne mesurent
pas la généralisation à des dossiers indépendants. Le programme retourne un
code non nul en cas d’échec. Après un tour de chauffe, chaque tour mesure cinq
appels successifs à FastAPI en mémoire. La moyenne et le p95 portent sur les
réponses HTTP 200, hors réseau et inférence.

Pour chronométrer aussi une requête photo réelle après installation d’Ollama,
exécuter `python -m vericlaim.evaluate --photo photo.jpg`. Le champ `vision`
indique la durée de la requête et de l’inférence. Il vaut `null` si cette étape
est omise. Une photo sans annotation permet uniquement de mesurer la latence.

## Analyse photo locale

Installer Ollama, demarrer son service local et telecharger le modele :
```sh
ollama pull gemma4:e4b
```

Avec l'API demarree, envoyer une photo synthetique ou une photo VehiDE conservee localement :
```sh
curl --fail-with-body -H 'Content-Type: image/jpeg' --data-binary @photo.jpg \
  http://127.0.0.1:8000/api/claims/CLM-SYN-001/photo-analysis
```

L'API retourne les observations du modele comme preuves image, avec les zones
estimees et la latence. Ces observations sont complementaires et le calcul de
couverture conserve ses regles deterministes. Les scores sont donnes par le
modele et ne sont pas calibres. La qualite de detection sur VehiDE reste a mesurer.
