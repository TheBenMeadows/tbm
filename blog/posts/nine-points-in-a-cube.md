---
title: "Nine points in a cube"
date: 2026-11-24
tags: [Mathematics, Technology]
related: [/papers/]
image: /blog/media/nine-points-in-a-cube/still.webp
figure: figure
image_alt: "A cube drawn in thin gray lines, with a dot at each of its eight corners and one at its centre."
description: "The packing-records repository holds 7,620 arrangements that beat entries in nine public record tables, and none of them is known to be the best possible. What a search, a checker, a keeper and a Lean certificate each establish, and what it takes to prove an arrangement is the best, shown on nine points in a cube."
---

[packing-records](https://github.com/TheBenMeadows/packing-records) holds 7,620 files. Each one is an arrangement (points on a sphere, balls in a ball, spheres in a cube, subspaces) that beats the entry in one of nine public record tables, and all of them came out of numerical searches. None of them is known to be the best possible. The smallest case where I can show both sides of that gap is nine points in a cube, which is what the figure steps through.

[[figure]]

## What a file shows

As of version 1.6 there are four things that can be said about a file, and they all say the same kind of thing:

1) The search found it.
2) The checker in the repository recomputes its value in exact rational arithmetic and compares it with the table.
3) The table's keeper has it: 6,377 files are accepted (the keeper lists the file or the keeper's server accepted it), 457 are pending, and 786 are not listed, because the keeper's table now holds an equal or better value.
4) [[Lean::a programming language and proof assistant, where a proof is a program that the computer checks line by line]] has a certificate for it. There are certificates for 2,489 cells, and 1,102 of them are for the file that is in the repository now (the other 1,387 files have been replaced by better ones since).

Every one of these says an arrangement this good exists. None says a better one does not. The tables are lists of the best arrangement anyone has found, and the repository's rules leave out the rows a table marks as proven optimal.

## The search

The first step of the figure is a small version of one of the searches behind the repository (Riesz-energy relaxation from random starts): every point pushes every other point away with a force that grows very fast as they get close (the inverse 13th power of the distance), each point moves a little along its total push, and points that would leave the cube stop at its wall. It runs 600 small moves from a random start.

I ran it from 300 random starts. 72 of them ended with the closest two points 0.866 apart, and all 72 ended at the same arrangement, the corners and the centre. The other 228 stopped at arrangements where the closest two points are nearer, about 0.72 apart in the typical run. The figure runs starts 12, 13 and 14 of that list, so the first two stop short (0.720 and 0.707) and the third finds it.

A search like this is evidence, not a proof. It says the corners and the centre are hard to beat, not that nothing beats them, and nothing about whether a different arrangement ties. Here the 228 stalled runs are easy to spot, because I know the answer. In the tables I do not, so a file in the repository may be one of the 72 or one of the 228.

## The argument

The figure walks through it:

1) Cut the cube into eight [[half-cubes::the eight smaller cubes with sides of length 1/2 that you get by cutting the cube in half three ways]]. With nine points and eight half-cubes, two points share one.
2) Two points in the same half-cube are at most its diagonal apart, √3/2 (about 0.866). If every pair is at least √3/2 apart, those two are exactly √3/2 apart, on opposite corners of the half-cube.
3) Reflecting the cube gives such a pair in the half-cube at every corner.
4) A half-cube has four diagonals. One goes from a corner of the cube to its centre, and the other three each join the middle of an edge to the centre of a face.
5) If the centre is not one of the nine points, then at every corner one point is the centre of a face through that corner. A face touches four corners, so at least two face centres are points. Two neighbouring face centres are √2/2 (about 0.707) apart, which is too close. Two opposite face centres leave the other seven points only the midpoints of the four edges between those faces, so two of the seven would have to be the same point.
6) So the centre is one of the points. Every other point of the cube is within √3/2 of the centre, and only the corners are exactly that far, so the other eight points are the eight corners.

## The proof

I had this checked in Lean. The theorem is `isUniqueMaxMinDist_nine` in [Cube9Unique.lean](https://github.com/TheBenMeadows/packing-records/blob/main/lean/Packing/Cube9Unique.lean). It states that nine points in the unit cube that are all at least √3/2 apart are the centre and the eight corners, and its proof follows the six steps above through the lemmas `pair_low`, `pair_at`, `face_at`, `no_two_faces` and `exists_centre`. It uses only Lean's three standard axioms.

The repository has proofs of this kind for 2, 3, 4, 5, 6, 8, 9 and 10 points in a cube. For 10 points Lean has the best distance, 3/4, and not yet that only one arrangement reaches it. The largest spheres-in-a-cube row with a file in the repository is 981 spheres.
