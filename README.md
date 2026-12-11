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
python3 -m venv .venv
source .venv/bin/activate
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

Dans un second terminal, lancer l’interface avec l’API locale sur le port 8000.

```sh
cd web
npm ci
npm run dev
```

Ouvrir `http://localhost:3000/claims/CLM-SYN-001`. Le volet de preuves
affiche le formulaire, le devis et les clauses citées. Après un envoi dans
« Photo check », il affiche aussi les observations photo associées à cet envoi.

Pour vérifier les cinq dossiers, les citations, la franchise et les erreurs de vision :

```sh
python -m unittest discover -s tests -v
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

Pour chronométrer aussi une requête photo réelle après configuration du modèle local,
exécuter `python -m vericlaim.evaluate --photo photo.jpg`. Le champ `vision`
indique la durée de la requête et de l’inférence. Il vaut `null` si cette étape
est omise. Une photo sans annotation permet uniquement de mesurer la latence.

## Analyse photo locale

La route utilise VehiDE YOLOv8-seg sur CPU par défaut. Dans le même
environnement Python que l’API, installer les dépendances optionnelles :

```sh
python -m pip install -r requirements-vision.txt
```

Placer le checkpoint `best.pt` du [projet VehiDE YOLOv8-seg](https://github.com/Phuong6fois7/automatic-car-damage-detection-ml2)
dans `data/vehide/models/vehide-yolov8-best.pt`, ou indiquer un chemin
avec `VERICLAIM_VISION_CHECKPOINT`. Le [benchmark de sélection](data/vehide/README.md#benchmark-de-localisation-sur-200-photos)
présente les résultats du modèle.

Avec l'API demarree, envoyer une photo synthetique ou une photo VehiDE conservee localement :
```sh
curl --fail-with-body -H 'Content-Type: image/jpeg' --data-binary @photo.jpg \
  http://127.0.0.1:8000/api/claims/CLM-SYN-001/photo-analysis
```

L'API retourne les observations du modele comme preuves image, avec les zones
estimees et la latence. Ces observations sont complementaires et le calcul de
couverture conserve ses regles deterministes. Les scores sont donnes par le
modele et ne sont pas calibres. Le [guide VehiDE](data/vehide/README.md)
explique aussi comment générer la galerie et évaluer une sélection de photos.

Pour utiliser Gemma, démarrer Ollama, télécharger le modèle avec
`ollama pull gemma4:e4b` et lancer l’API avec
`VERICLAIM_VISION_BACKEND=ollama`. `VERICLAIM_VISION_MODEL` permet de
choisir un autre modèle Ollama.
