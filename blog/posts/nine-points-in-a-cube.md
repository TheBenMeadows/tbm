---
title: "Nine points in a cube"
date: 2026-12-24
tags: [Mathematics, Technology]
related: [/papers/]
image: /blog/media/nine-points-in-a-cube/still.webp
figure: figure
image_alt: "A cube drawn in thin gray lines, with a dot at each of its eight corners and one at its centre."
description: "A search for the best way to place nine points in a cube stopped at 0.720, then 0.707, then 0.866. Whether the third run found the answer is a question the search cannot settle, and it is the same question every file in my packing-records repository leaves open. The argument that settles it for nine points, and the Lean proof that checks it."
---

I put nine points in a cube with sides of length 1 and ran a search that moves them so the closest two end up as far apart as it can get them. The first run stopped with the closest two points 0.720 apart. The second stopped at 0.707. The third reached 0.866. The figure runs those three searches, and then steps through whether the third one found the answer.

[[figure]]

## The search

Every pair of points pushes apart with a force that grows very fast as they get close (the inverse 13th power of the distance). At each of 600 steps, every point moves one fixed small step in the direction of its total push, and a coordinate that would leave the cube is set back to the wall. It is a small version of one of the searches behind my [packing-records](https://github.com/TheBenMeadows/packing-records) repository (Riesz-energy relaxation from random starts).

I ran it from 300 random starts. In 72 of them the nine points ended within 0.01 of the corners and the centre of the cube, with the closest two between 0.865 and 0.866 apart (the search stops a little short of the exact arrangement). The other 228 stopped at arrangements where the closest two points are nearer, about 0.72 apart in the typical run. The figure runs starts 12, 13 and 14 of that list, which end at 0.720, 0.707 and 0.866.

I do not need a proof to see that the 228 runs fell short. One better run shows that. The runs point at the corners and the centre. What 300 runs cannot rule out is an arrangement that beats the corners and the centre, or a different one that ties them.

## The records

That is the position every record in packing-records is in. As of version 1.7 it holds 7,634 record files, one for each table row it covers. Each is an arrangement (points on a sphere, balls in a ball, spheres in a cube, lines, subspaces) or a code, each came out of a numerical search (some started from an arrangement already posted for that row or a nearby one), and each beat the entry that one of eleven public record tables listed when it was checked. Four things can be on record about a file:

1) The search found it.
2) The checker in the repository recomputes its value and compares it with a saved copy of the table.
3) The table's keeper lists it (or the keeper's test server accepted it), or has not listed it yet, or now lists something equal or better.
4) For some of them, [[Lean::a proof assistant, a program that checks every step of a proof written in its language]] has checked a certificate that an arrangement or code with that value exists.

None of these rules out a better arrangement. For nine points in a cube, something does.

## The argument

J. Schaer proved in [1966](https://www.cambridge.org/core/journals/canadian-mathematical-bulletin/article/on-the-densest-packing-of-spheres-in-a-cube/C26EE16A299209D61DE00D8A621AA3B5) that the corners and the centre are the best arrangement. This is the argument as the Lean proof runs it, which also shows it is the only one. Suppose nine points in the cube are all at least √3/2 (about 0.866) apart.

1) Cut the cube into eight [[half-cubes::the eight smaller cubes with sides of length 1/2 that you get by cutting the cube in half three ways]], and give each point one of them: a coordinate of exactly 1/2 counts as the low side. With nine points and eight half-cubes, two points share one.
2) Two points in the same half-cube are at most its diagonal apart, √3/2. So those two are exactly √3/2 apart, which means they differ by 1/2 in every coordinate. Two coordinates on the high side (above 1/2 and at most 1) differ by less than 1/2, so the pair is in the half-cube at the corner (0, 0, 0), on opposite corners of it.
3) Pick any other corner of the cube. Mirroring the nine points in one, two or all three of the cube's middle planes moves that corner to (0, 0, 0), and the mirrored points are again nine points at least √3/2 apart, so steps 1 and 2 apply to them. Mirroring back, the half-cube at the corner I picked holds such a pair. So the half-cube at every corner does.
4) A half-cube has four diagonals. One goes from a corner of the cube to its centre, and the other three each join the middle of an edge to the centre of a face.
5) If the centre is not one of the nine points, then at every corner one point is the centre of a face through that corner. One face centre serves only the four corners of its face, so at least two face centres are points. Two neighbouring face centres are √2/2 (about 0.707) apart, which is too close. Take two opposite ones as the centres of the floor and the ceiling. Any other point is at most 1/2 above or below the nearer of the two, and at most 1/2 away from it in each sideways direction, so to be √3/2 from it the point has to be exactly 1/2 away in all three: halfway up one of the four vertical edges. That leaves four places for the other seven points, and two points in the same place are not √3/2 apart.
6) So the centre is one of the points. Every point of the cube is at most √3/2 from the centre, and only the corners are exactly that far, so the other eight points are the eight corners. That arrangement does work: each corner is √3/2 from the centre, and two corners are at least 1 apart.

## The proof

I had this checked in Lean. The theorem is `isUniqueMaxMinDist_nine` in [Cube9Unique.lean](https://github.com/TheBenMeadows/packing-records/blob/main/lean/Packing/Cube9Unique.lean). It states that nine points in the unit cube that are all at least √3/2 apart are the centre and the eight corners, and its proof follows the six steps above.

The repository has proofs of this kind for 2, 3, 4, 5, 6, 8, 9 and 10 points in a cube. For 10 points Lean has the best distance, 3/4, and does not yet say whether only one arrangement reaches it.
