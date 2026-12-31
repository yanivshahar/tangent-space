# Moving Frames

An interactive visual companion to 80608, Fundamental Concepts in Differential Geometry.

Open `index.html` directly in a browser. There is no build step, server, external library or network request. The four scenes are a pilot from Lecture 1. Each URL fragment opens one scene, for example `index.html#torus`.

## The design rule

Give each concept a scene, a question and one action that changes the picture. Put the precise definition, hypothesis or proof within reach in **See the math**. Let the learner discover what stays fixed before introducing its name.

- A definition becomes a boundary to explore. What makes a point fall outside a chart?
- A theorem becomes a prediction. Where will the two tangent spaces stop spanning the ambient space?
- A proof becomes a sequence of reversible moves. Remove a vertex, count the pieces, compare with a disk.
- A counterexample changes just enough to break the argument. Keep a single cone instead of two.

## Implemented in course order

| Scene | Course source | Experiment |
| --- | --- | --- |
| Hemisphere charts | Lecture 1, example 1.4 | Move a point and flatten the open hemisphere. Recover z from the remaining coordinates. |
| Product spaces | Lecture 1, example 1.5 | Sweep out a torus. Follow the two circle angles as a point crosses their seams. |
| The double cone | Lecture 1, example 1.9 | Remove the tip. Compare connectivity with the single cone. |
| Smooth compatibility | Lecture 1, example 2.1 | At zero, swap x³ with its inverse and watch the tangent. |

The diagrams use orthographic projection. Gold curves and markers may be visible through a surface to help track them. The hemisphere's lower disk is drawn below the equator for clarity. The cone cut enlarges the removed point. The coordinate change uses a two-position slider.

Drag the diagram or focus it and use the arrow keys. Shift increases the step size. The slider endpoints also act as shortcuts. Use Escape to dismiss the math or scene list.

## Proposed sequence

Order by first appearance within the numbered lectures. Insert material introduced in recitation where the course first uses it. Keep a source reference for each scene. The following are candidate scenes, not completed chapters.

| Source | Next visual questions |
| --- | --- |
| L1–2 | Where does an angle jump? Can one point have two origins? How does a line through the origin become a projective point? Can a function be smooth in only one of two charts? |
| L3–4 | What information about a moving point survives differentiation? How do coordinate arrows change? Where does a map fold? Can an immersion cross itself? |
| L5–6 | When is a fiber a submanifold? Where do two tangent planes fail to span? How does a fiber product impose a shared constraint? |
| L7–8 | Which translations fail transversality? How does a projection hide a secant? Can a tiny detour detect a Lie bracket? |
| L9–10 | Does reversing two flows matter? Can a plane field be tiled by surfaces? Compare the lecture field with Quiz 2. |
| L11–12 | What does exponentiating a tangent vector do in a group? When does an orbit close? What does one point in a quotient represent? |
| R6–7 | Can two ordered vectors sweep negative area? What does pulling back a form do to a tiny parallelogram? |
| L13–14 | Why does a ruler change with height? Compare length, area and invariant metrics. |
| R8–9 | Which internal boundaries cancel? How can a circle integral obstruct a retraction? |
| L15–16 | What changes when an arrow stays parallel? Which part of acceleration is intrinsic? |
| L17–18 | Where do radial geodesics stop minimizing? What distinguishes the two exponential maps in the course? |
| L19–20 and R10–11 | Compare curvature of a torus of revolution with a flat quotient. How do sectional curvatures add up? |
| A11 | What does a shrinking circle measure? When can neighboring geodesics refocus? |

For the later holonomy scene, Lectures 19–20 and Assignment 11 question 2 use opposite curvature tensor conventions. Display the convention next to the loop orientation.

## Editing

- `scenes.js` holds the prose, reference, labels and initial state.
- `geometry.js` projects and shades the parameterized surfaces, and draws the overlays.
- `viewer.js` handles input, picking, navigation, resize and the cached drawing layer.
- `style.css` controls typography, focus and layout.

Before extending the site, try the first scene without instructions from a tutor. Ask the learner to explain why the lower hemisphere creates an ambiguity and why the rim is excluded. If the picture does not prompt that question, refine the interaction first.
