# Tangent Space

An interactive companion to 80608, Fundamental Concepts in Differential Geometry. Lecture 1 covers topological and smooth manifolds in **22 visual lessons and five proof exercises**.

Open `index.html` in a browser. The site works offline, without accounts, external assets, packages or a server.

## Three things to try

- Move the pendulum past its cut in `#pendulum`. The bob stays on the circle while the angle jumps across the ruler.
- In `#atlas`, widen the three open arcs until they just touch. Then go a little further.
- Go to `#bridge` and remove the middle chart. Look for the point where the factorization breaks.

Drag the diagrams, scrub the slider, or use its end labels. The scene menu jumps to any topic. Left and right arrows navigate. When the drawing or slider has focus, arrows adjust it instead. Shift takes a larger step. Escape closes the notes.

**See the math** gives the source location, definition and argument. In the final five scenes, the hint and proof open independently.

## Lecture 1 in order

| Scenes | Lecture material | Visual study |
| --- | --- | --- |
| 01–02 | Opening, definitions 1.1–1.2, example 1.3 | Circle coordinates, open neighborhoods and the identity chart |
| 03–06 | Examples 1.4–1.7 | Hemisphere, product torus, projective lines and regular level sets |
| 07–10 | Examples 1.8–1.11 | Crossing, single and double cones, two origins and uncountably many lines |
| 11–14 | Example 2.1 and definitions 2.2–2.4 | Cubic ruler, overlap maps, smooth atlas and maximality |
| 15–17 | Lemma 3.1, theorem 3.2, remark 3.3 | Local factorization, unique completion and a covering subatlas |
| 18–22 | Examples 4.1–4.4 | Standard structure, hemisphere and pole charts, reciprocal slopes and two smooth lines |
| 23–27 | Exercises 5.1–5.5 | Compare sphere charts, cover ℝP¹, find an insufficient test, flatten a cone, distinguish the cubic map from the identity |

The diagrams emphasize a particular operation. Orthographic views show highlighted markers through a surface. The hemisphere disk is offset for readability. Punctures are enlarged to reveal components. The many-lines picture is a finite illustration of a cardinality argument. The maximal atlas diagram uses a few representative charts for the standard line. The accompanying proof states the general result.

## Development

The source uses plain HTML, CSS, JavaScript and Canvas 2D. Stable fragments select individual scenes. No course PDFs are distributed.

- `scenes.js` holds the ordered content and mathematical arguments.
- `viewer.js` handles routes, keyboard and pointer input, and view state.
- `geometry.js` projects parametric surfaces and renders the cubic tangent experiment.
- `illustrations.js` draws the remaining models and computes their live values.
- `style.css` defines responsive layout and focus styles.

With Node.js installed, run `node --test test.mjs` for the mathematical checks. Run `node bundle.mjs` to produce a portable single HTML file. Supply an unused output path to create another edition. The bundler refuses to overwrite an existing file.

To extend a chapter, give each scene a stable ID, a course reference, one question, an initial state, and a drawing or surface model. Check the excluded points by hand. An open endpoint or a missing chart often carries the whole argument.
