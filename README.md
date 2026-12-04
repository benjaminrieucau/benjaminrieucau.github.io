# Portfolio — Benjamin Rieucau

Site vitrine one-page (HTML/CSS/JS) présentant mon parcours, mes expériences et mes compétences.

## Structure

- `index.html` — la page unique (navbar, hero, sections Formation / Expériences / Compétences, footer)
- `style.css` — les styles (palette orange/pêche, police Montserrat, responsive mobile)
- `script.js` — le menu mobile rétractable
- `assets/photo.jpg` — ma photo de profil

## Mise en ligne gratuite avec GitHub Pages

1. Créer un dépôt public nommé `benjamin383.github.io` sur GitHub (ce nom activera le site à l'adresse `https://benjamin383.github.io`).
2. Depuis le dossier du projet :

   ```bash
   git init
   git add .
   git commit -m "Première version du portfolio"
   git branch -M main
   git remote add origin https://github.com/benjamin383/benjamin383.github.io.git
   git push -u origin main
   ```

3. Sur GitHub : Settings → Pages → Source : `main` / racine. Le site est en ligne après 1 à 2 minutes.

> Alternative : si vous préférez garder un dépôt avec un autre nom (ex. `portfolio`), utilisez Settings → Pages → Source `main` / racine, et le site sera servi à `https://benjamin383.github.io/portfolio/`. Il faut alors vérifier que les chemins (`assets/photo.jpg`, `style.css`) restent relatifs, ce qui est déjà le cas ici.

## Ouvrir en local

Ouvrir simplement `index.html` dans un navigateur, ou lancer un petit serveur :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```
