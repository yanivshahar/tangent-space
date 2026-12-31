# Tangent Space

[Open the interactive site](https://yanivshahar.github.io/tangent-space/)

Two visual studies ask how to compare arrows based at different points of a surface. Select a study on the homepage, use the logo to return, or open **Studies** to jump to any experiment. **See the math** gives a derivation and a further question or proof.

## Covariant derivative

- [Bend the sheet](https://yanivshahar.github.io/tangent-space/#covariant-derivative) to separate ambient change from tangential change. Switch fields and flatten it again.
- [A moving frame](https://yanivshahar.github.io/tangent-space/#moving-frame) splits the angular speed of a unit vector into the changes in its components and its basis.
- [Bring it back](https://yanivshahar.github.io/tangent-space/#difference) compares two vectors in one tangent plane. Press play to see transport followed by the difference quotient limit.

## Parallel transport

- [Along the equator](https://yanivshahar.github.io/tangent-space/#parallel-transport) starts with a draggable compass. Find all headings fixed in the surrounding space.
- [A loop with a twist](https://yanivshahar.github.io/tangent-space/#latitude) compares closed paths at different latitudes. See which ones reverse the arrow.
- [Two routes](https://yanivshahar.github.io/tangent-space/#routes) carries an arrow between points on the equator both directly and via the pole. Vary the angle between the meridians.

The diagrams use the Levi-Civita connection of the induced metric. The sphere has unit radius. The compass uses local east as zero with north positive. The globe camera follows the traveler so the active vector stays visible. Foreshortening changes projected lengths on the screen.

For background see John M. Lee’s *Introduction to Smooth Manifolds* (Chapters 3 and 8) and *Introduction to Riemannian Manifolds* (Chapters 4, 5, 7 and 9).

## Local use

Open `index.html` directly. There are no external dependencies or network requests. Sliders accept arrow keys. Left and right outside the diagram and controls move between experiments.

- `node --test test.mjs` checks the geometry, readouts and rendering at representative parameter values.
- `node bundle.mjs` creates a single offline `Tangent-Space.html`. Supply a fresh output path to make another copy.

The static source publishes from the root of `main` on GitHub Pages.
