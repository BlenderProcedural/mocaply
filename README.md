# The product page of Mocaply

A static site without any build step on the server: put the files of this folder into a repository and switch on GitHub Pages for it
(Settings > Pages > Deploy from a branch > main, / (root)). The page is made for the address `https://blenderprocedural.github.io/mocaply/`.

| File | What it is |
|---|---|
| `index.html` | The page |
| `docs.html` | The user guide |
| `release.js` | Version, date, address of the product, and the numbers of the films on YouTube. The only file that is edited by hand |
| `embed-preview.html` | Shows the page as it stands in the description on Superhive, measures its height and writes the code for the frame |
| `404.html` | For addresses that do not exist |
| `assets/` | Style and scripts. `media.js` lists the loops that there are |
| `media/` | The silent loops, each with its first picture |
| `images/` | The picture that messengers show for a link |
| `fonts/` | Archivo, with its license |

## In the description on Superhive

The description contains one frame that shows this page. Its height is fixed by `aspect-ratio: 832 / HEIGHT`, so it is right at every
width. When the page gets longer or shorter, open `embed-preview.html`, copy the new code from there and put it into the description.

GitHub and browsers keep old copies for some minutes. The number behind `?v=` in the code makes the shop fetch the new page: count it up by one
with every change.

## Licenses

The typeface is Archivo, Copyright 2020 The Archivo Project Authors, under the SIL Open Font License 1.1 (`fonts/OFL.txt`).

The pictures show characters by others. Snow Rig (CC), Rain Rig (CC) and Einar Rig (CC-BY) Blender Foundation | studio.blender.org, and characters of Mixamo, Microsoft Rocketbox and Quaternius.
Clips of people: Mixkit. Places: Poly Haven.
