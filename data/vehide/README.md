# VehiDE - dataset principal

VehiDE est le dataset recommande pour l'agent d'evaluation des dommages automobiles.

## Source

- Page Kaggle : https://www.kaggle.com/datasets/hendrichscullen/vehide-dataset-automatic-vehicle-damage-detection
- Taille indiquee sur la page : environ 2.35 GB
- Contenu indique : 13 945 photos haute resolution, plus de 32 000 instances annotees et fichiers JSON de regions
- Licence indiquee sur la page : Apache 2.0

Les equipes doivent verifier la licence et citer la source dans leur presentation. Ne pas commiter les images dans ce depot.

## Installation locale

### Option A : interface Kaggle

1. Ouvrir la page du dataset.
2. Cliquer sur `Download`.
3. Extraire l'archive dans ce dossier `data/vehide/`.

### Option B : Kaggle CLI

Apres avoir configure l'acces Kaggle localement :

```powershell
kaggle datasets download -d hendrichscullen/vehide-dataset-automatic-vehicle-damage-detection -p data/vehide --unzip
```

La configuration Kaggle et les jetons restent locaux et ne doivent jamais etre ajoutes au depot.

## Structure attendue

La page du dataset fournit notamment un dossier d'images et des fichiers d'annotations JSON. Les noms exacts peuvent evoluer ; adaptez le chemin dans votre code plutot que de renommer les donnees originales.

Exemple de configuration :

```text
data/vehide/
  image/
  0Train_via_annos.json
  0Val_via_annos.json
```

## Regle de demonstration

Le cas `data/sample-claim/` reste le jeu minimal de demonstration, afin que le prototype fonctionne meme sans telecharger VehiDE. VehiDE sert ensuite a entrainer, tester ou mesurer l'agent de vision.

## Évaluer la vision sur le jeu de validation

### Benchmark de localisation sur 200 photos

Les sept modèles ont traité les mêmes 200 photos de validation et leurs
495 régions annotées, sans erreur d’inférence. La sélection utilise la
graine 42 et exclut les 50 photos du benchmark précédent ainsi que les
doublons de fichier exacts. Le contrôle des annotations a écarté 28 photos
avant la constitution du lot final.

Le F1 mesure la localisation des rectangles à IoU ≥ 0,50 avec un seuil de
confiance de 0,25, indépendamment de la classe. La latence est la moyenne
observée par photo sur CPU pour le benchmark local, hors HTTP.

| Modèle | F1 | Régions trouvées | Faux positifs | Latence moyenne |
| --- | ---: | ---: | ---: | ---: |
| **VehiDE YOLOv8-seg** | **49,8 %** | **227 / 495** | 190 | **71 ms** |
| Naiscorp Mask R-CNN | 48,3 % | 202 / 495 | 140 | 1 849 ms |
| ColCar YOLO11m-seg | 28,7 % | 122 / 495 | 234 | 237 ms |
| AUTOPS YOLO26s-seg | 25,2 % | 97 / 495 | 177 | 90 ms |
| AutoInspect YOLO26m-seg | 22,6 % | 85 / 495 | 172 | 228 ms |
| DamageLens ONNX | 22,4 % | 74 / 495 | 91 | 581 ms |
| Harpreet YOLO11x-seg | 22,4 % | 79 / 495 | 131 | 791 ms |

Le F1 de VehiDE YOLOv8-seg dépasse celui de Naiscorp de 1,5 point sur ce lot.
L’intervalle à 95 % de l’écart, estimé par rééchantillonnage apparié des
photos, va de −2,3 à +5,3 points. Le choix de YOLOv8-seg pour la démo
s’appuie aussi sur sa latence. Les photos proviennent du split utilisé
pendant le développement du checkpoint VehiDE, ce qui limite la portée
des résultats.

La sélection et les mesures détaillées sont dans les fichiers locaux
`benchmark-200-selection.json` et `benchmark-200-summary.json`.
Voir le [plan d’intégration](../../ARCHITECTURE.md#plan-dintégration-de-la-vision-pour-la-démo).

### Premier essai avec Gemma

Démarrer Ollama avec `gemma4:e4b` disponible et exécuter depuis la racine
du dépôt, après installation des dépendances.

```sh
python3 -m vericlaim.evaluate_vision \
  --annotations data/vehide/0Val_via_annos.json \
  --images data/vehide/image --limit 10 --seed 42
```

Adapter les chemins à l’archive extraite. Fixer le nombre d’images et la graine
avant les mesures finales. Le rapport donne la précision, le rappel et le F1
de localisation à IoU ≥ 0,5, sans tenir compte des classes de dégâts. Les polygones
sont convertis en rectangles englobants. Chaque prédiction peut correspondre à
une seule annotation et inversement. La latence inclut la préparation de la
photo et l’inférence Ollama. Les métriques portent sur les images traitées.
Les erreurs et les images non tentées sont comptées à part et entraînent un
code de sortie non nul. Utiliser `VERICLAIM_VISION_MODEL` pour changer de modèle.

### Comparer ColCar à Gemma

Utiliser un environnement Python avec les dépendances du projet et installer
`numpy` et `onnxruntime` pour ce benchmark facultatif. Télécharger
[`car_defects_model.onnx`](https://huggingface.co/beaunix/colcar-vision/tree/main)
dans `data/vehide/models/`.

```sh
python -m vericlaim.evaluate_vision \
  --annotations data/vehide/0Val_via_annos.json \
  --images data/vehide/image --limit 10 --seed 42 --iou 0.5 \
  --yolo-onnx data/vehide/models/car_defects_model.onnx --confidence 0.25
```

ColCar utilise les rectangles de la sortie ONNX et une suppression des doublons
par classe à IoU > 0,7. La session ONNX est chargée avant le chronométrage. Sur
les mêmes 10 photos et 27 régions, ColCar a trouvé 7 correspondances contre 2
pour Gemma. Le F1 est de 32,56 % contre 10,26 %, et la latence moyenne est de
0,284 s contre 15,83 s. Ces chiffres décrivent un petit échantillon local.

### Comparaison de deux exports YOLO

Les modèles ont été évalués sur les mêmes 10 images, avec la graine 42 et
IoU ≥ 0,50. Les latences CPU excluent le chargement de la session ONNX.

| Modèle | Seuil | VP | FP | FN | F1 | Latence moyenne |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| ColCar YOLO11m-seg | 0,25 | 7 | 9 | 20 | 32,56 % | 0,284 s |
| DamageLens YOLO11x-seg | 0,25 | 4 | 2 | 23 | 24,24 % | 0,540 s |
| ColCar YOLO11m-seg | 0,10 | 7 | 23 | 20 | 24,56 % | 0,248 s |
| DamageLens YOLO11x-seg | 0,10 | 6 | 5 | 21 | 31,58 % | 0,509 s |

Le seuil 0,10 est un essai exploratoire sur le même échantillon. Confirmer
les résultats sur de nouvelles images avant de sélectionner un seuil.

Pour reproduire DamageLens, télécharger [`car_damage_seg.onnx`](https://huggingface.co/tommy33355/damagelens-onnx/tree/main)
et le passer à `--yolo-onnx`. Cet export utilise des poids entraînés sur CarDD.
Le [projet YOLOv8-seg entraîné sur VehiDE](https://github.com/Phuong6fois7/automatic-car-damage-detection-ml2)
publie le checkpoint PyTorch retenu après le benchmark sur 200 photos.

## Choisir les photos à tester

Créer ou actualiser la galerie après avoir ajouté des images locales :

```sh
python -m vericlaim.vision_gallery \
  --annotations data/vehide/0Val_via_annos.json \
  --images data/vehide/image --output data/vehide/gallery.html
open data/vehide/gallery.html
```

Cocher les photos, puis cliquer sur **Download selection**. Utiliser le fichier
JSON téléchargé pour évaluer exactement cette sélection, dans le même ordre :

```sh
python -m vericlaim.evaluate_vision \
  --annotations data/vehide/0Val_via_annos.json --images data/vehide/image \
  --selection "$HOME/Downloads/vehide-selection.json" \
  --yolo-onnx data/vehide/models/car_defects_model.onnx
```

La galerie affiche les photos téléchargées qui possèdent une annotation.
Les résultats d'une sélection manuelle décrivent uniquement ces photos.
