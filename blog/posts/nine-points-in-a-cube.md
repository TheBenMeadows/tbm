---
title: "Nine points in a cube"
date: 2026-11-24
tags: [Mathematics, Technology]
related: [/papers/]
image: /blog/media/nine-points-in-a-cube/still.webp
figure: figure
image_alt: "A cube drawn in thin gray lines, with a dot at each of its eight corners and one at its centre."
description: "Put nine points in a cube and spread them as far apart as you can. The best you can do is the eight corners and the centre, and it is the only way to do it. A search that finds it, the argument for why nothing else works, and the Lean proof that checks the argument."
---

Put nine points in a cube with sides of length 1 and move them so the closest two are as far apart as possible. The answer is the eight corners plus the centre, where every corner is √3/2 (about 0.866) from the centre, and no other arrangement gets there. The figure below steps through why.


[[figure]]

## The search

The first step of the figure is the kind of search I ran for the [packing records](https://github.com/TheBenMeadows/packing-records): every point pushes every other point away with a force that grows very fast as they get close (the inverse 13th power of the distance), each point moves a little along its total push, and points that would leave the cube stop at its wall. It runs 600 small moves from a random start.

I ran it from 300 random starts. 72 of them ended with the closest two points 0.866 apart, and all 72 ended at the same arrangement, the corners and the centre. The other 228 stopped at arrangements where the closest two points are nearer, about 0.72 apart in the typical run. The figure runs starts 12, 13 and 14 of that list, so the first two stop short (0.720 and 0.707) and the third finds it.

A search like this is evidence, not a proof. It says the corners and the centre are hard to beat, not that nothing beats them, and nothing about whether a different arrangement ties.

## The argument

The figure walks through it:

1) Cut the cube into eight [[half-cubes::the eight smaller cubes with sides of length 1/2 that you get by cutting the cube in half three ways]]. With nine points and eight half-cubes, two points share one.
2) Two points in the same half-cube are at most its diagonal apart, √3/2. If every pair is at least √3/2 apart, those two are exactly √3/2 apart, on opposite corners of the half-cube.
3) Reflecting the cube gives such a pair in the half-cube at every corner.
4) A half-cube has four diagonals. One goes from a corner of the cube to its centre, and the other three each join the middle of an edge to the centre of a face.
5) If the centre is not one of the nine points, then at every corner one point is the centre of a face through that corner. A face touches four corners, so at least two face centres are points. Two neighbouring face centres are √2/2 (about 0.707) apart, which is too close. Two opposite face centres leave the other seven points only the midpoints of the four edges between those faces, so two of the seven would have to be the same point.
6) So the centre is one of the points. Every other point of the cube is within √3/2 of the centre, and only the corners are exactly that far, so the other eight points are the eight corners.

## The proof

I had this checked in [[Lean::a programming language and proof assistant, where a proof is a program that the computer checks line by line]]. The theorem is `isUniqueMaxMinDist_nine` in [Cube9Unique.lean](https://github.com/TheBenMeadows/packing-records/blob/lean-cube9/lean/Packing/Cube9Unique.lean), on the `lean-cube9` branch of the packing-records repository. It states that nine points in the unit cube that are all at least √3/2 apart are the centre and the eight corners, and its proof follows the six steps above through the lemmas `pair_low`, `pair_at`, `face_at`, `no_two_faces` and `exists_centre`. It uses only Lean's three standard axioms.
