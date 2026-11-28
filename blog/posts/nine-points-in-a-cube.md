---
title: "Nine points in a cube"
date: 2026-11-24
tags: [Mathematics, Technology]
related: [/papers/]
image: /blog/media/nine-points-in-a-cube/still.webp
figure: figure
image_alt: "A cube drawn in thin gray lines, with a dot at each of its eight corners and one at its centre."
description: "The packing-records repository holds 7,620 arrangements that each beat an entry in one of nine public record tables when it was checked, and none of the checks on them proves one is the best possible. What a search, a checker, a keeper and a Lean certificate each establish, and what it takes to prove an arrangement is the best, shown on nine points in a cube."
---

Version 1.6 of [packing-records](https://github.com/TheBenMeadows/packing-records) holds 7,620 arrangement files, one for each table row it covers (points on a sphere, balls in a ball, spheres in a cube, subspaces). Each came out of a numerical search, some of them started from an arrangement already posted for that row, and each beat the entry that one of nine public record tables listed when it was checked. None of the checks on these files proves that an arrangement is the best possible. The repository does have a few cases where that is proved, and the largest one where the best arrangement is also proved to be the only one is nine points in a cube: place nine points in a cube with sides of length 1 so that the closest two are as far apart as possible. The figure steps through it.

[[figure]]

## What a file shows

As of version 1.6 there are four things on record about a file:

1) The search found it.
2) The checker in the repository recomputes its value and compares it with a saved copy of the table. It uses exact rational arithmetic for the distance tables. The harmonic energy table needs a real power, so there it uses 60 significant digits.
3) What the table's keeper did with it: 6,377 files are accepted (the keeper lists the file or the keeper's test server accepted it), 457 are pending, and 786 are not listed, because the keeper's table now holds an equal or better value.
4) For some files, a certificate in [[Lean::a programming language and proof assistant, where a proof is a program that the computer checks line by line]]: Lean has checked that an arrangement with that value exists. There are certificates for 2,489 [[cells::a cell is one row of one table]], and 1,102 of them are for the file that is in the repository now (the other 1,387 files have been replaced by better ones since).

None of these rules out a better arrangement. The tables list the best values their keepers have. Three of them mark the rows where the best is proved, and the repository's rules leave those rows out.

## The search

The first step of the figure is a small version of one of the searches behind the repository (Riesz-energy relaxation from random starts): every pair of points pushes apart with a force that grows very fast as they get close (the inverse 13th power of the distance). At each of 600 steps, every point moves one fixed small step in the direction of its total push, and a coordinate that would leave the cube is set back to the wall.

I ran it from 300 random starts. In 72 of them the nine points ended within 0.01 of the corners and the centre, with the closest two between 0.865 and 0.866 apart (the search stops a little short of the exact arrangement). The other 228 stopped at arrangements where the closest two points are nearer, about 0.72 apart in the typical run. The figure runs starts 12, 13 and 14 of that list, which end at 0.720, 0.707 and 0.866.

I do not need a proof to see that the 228 runs fell short. One better run shows that. The runs point at the corners and the centre. What 300 runs cannot rule out is an arrangement that beats the corners and the centre, or a different one that ties them. A record file leaves the same question open.

## The argument

The answer, and the proof that it is the best, are J. Schaer's, from [1966](https://www.cambridge.org/core/journals/canadian-mathematical-bulletin/article/on-the-densest-packing-of-spheres-in-a-cube/C26EE16A299209D61DE00D8A621AA3B5). This is the argument as the Lean proof runs it. Suppose nine points in the cube are all at least √3/2 (about 0.866) apart.

1) Cut the cube into eight [[half-cubes::the eight smaller cubes with sides of length 1/2 that you get by cutting the cube in half three ways]], and give each point one of them: a coordinate of exactly 1/2 counts as the low side. With nine points and eight half-cubes, two points share one.
2) Two points in the same half-cube are at most its diagonal apart, √3/2. So those two are exactly √3/2 apart, which means they differ by 1/2 in every coordinate. Two coordinates on the high side (above 1/2 and at most 1) differ by less than 1/2, so the pair is in the half-cube at the corner (0, 0, 0), on opposite corners of it.
3) Pick any corner of the cube. Mirroring the nine points in one, two or all three of the cube's middle planes moves that corner to (0, 0, 0), and the mirrored points are again nine points at least √3/2 apart, so steps 1 and 2 apply to them. Mirroring back, the half-cube at the corner I picked holds such a pair. So the half-cube at every corner does.
4) A half-cube has four diagonals. One goes from a corner of the cube to its centre, and the other three each join the middle of an edge to the centre of a face.
5) If the centre is not one of the nine points, then at every corner one point is the centre of a face through that corner. One face centre serves only the four corners of its face, so at least two face centres are points. Two neighbouring face centres are √2/2 (about 0.707) apart, which is too close. Take two opposite ones as the centres of the floor and the ceiling. Any other point is at most 1/2 above or below the nearer of the two, and at most 1/2 away from it in each sideways direction, so to be √3/2 from it the point has to be exactly 1/2 away in all three: halfway up one of the four vertical edges. That leaves four places for the other seven points, and two points in the same place are not √3/2 apart.
6) So the centre is one of the points. Every point of the cube is at most √3/2 from the centre, and only the corners are exactly that far, so the other eight points are the eight corners. That arrangement does work: each corner is √3/2 from the centre, and two corners are at least 1 apart.

## The proof

I had this checked in Lean. The theorem is `isUniqueMaxMinDist_nine` in [Cube9Unique.lean](https://github.com/TheBenMeadows/packing-records/blob/main/lean/Packing/Cube9Unique.lean). It states that nine points in the unit cube that are all at least √3/2 apart are the centre and the eight corners, and its proof follows the six steps above through the lemmas `pair_low`, `pair_at`, `face_at`, `no_two_faces` and `exists_centre`. It uses only Lean's three standard axioms.

The repository has proofs of this kind for 2, 3, 4, 5, 6, 8, 9 and 10 points in a cube. For 10 points Lean has the best distance, 3/4, and not yet that only one arrangement reaches it.
