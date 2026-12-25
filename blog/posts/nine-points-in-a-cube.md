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

This is about one small [[packing problem::a problem that asks how to fit a number of things into a space as well as possible. Here the things are points, and "well" means keeping them far apart]]: put nine points in a cube with sides of length 1 so that the closest two are as far apart as possible. The best arrangement is the eight corners plus the centre, where every corner is √3/2 (about 0.866) from the centre. J. Schaer proved that in 1966. I ran a computer search for it, which came within 0.01 of it in 72 of 300 tries, and I had the full argument, including that no other arrangement does as well, checked by [[Lean::a proof assistant, a program that checks every step of a proof written in its language]]. I am writing it up because my [packing-records](https://github.com/TheBenMeadows/packing-records) [[repository::a public folder of files, here on GitHub, holding the results and the programs that check them]] holds 7,634 results that came out of searches like this one, and nine points is a case small enough to show what a search tells you and what it does not.

Here are three of those runs. One stopped with the closest two points 0.720 apart. Another stopped at 0.707. A third reached 0.866. The figure runs those three searches, and then steps through why the arrangement the third one came close to is the best, and the only one that good.

[[figure]]

## The search

Every pair of points pushes apart with a force that grows very fast as they get close (the inverse 13th power of the distance, so halving the distance makes the push 8,192 times as strong). At each of 600 steps, every point moves one fixed small step in the direction of its total push, and a coordinate that would leave the cube is set back to the wall. It is a small version of one of the searches behind packing-records ([[Riesz-energy relaxation::a search that moves the points as if they were charges that repel each other, with nearer pairs pushing harder]] from random starts).

I ran it from 300 random starts. In 72 of them the nine points ended within 0.01 of the corners and the centre of the cube, with the closest two between 0.865 and 0.866 apart (the search stops a little short of the exact arrangement). The other 228 stopped at arrangements where the closest two points are nearer, about 0.72 apart in the typical run. The figure runs starts 12, 13 and 14 of that list, which end at 0.720, 0.707 and 0.866.

I do not need a proof to see that the 228 runs fell short. One better run shows that. The runs point at the corners and the centre. What 300 runs cannot rule out is an arrangement that beats the corners and the centre, or a different one that ties them.

## The records

A record in packing-records is in the same position. As of version 1.7 it holds 7,634 record files, one for each case it covers. Each is an arrangement (points on a sphere, balls in a ball, spheres in a cube, lines, [[subspaces::lines, planes and their higher-dimensional versions, all passing through one fixed point, the origin]]) or a [[code::an error-correcting code, a set of strings of symbols chosen so that any two of them differ in many places]], each came out of a [[numerical search::a program that starts from a candidate answer and keeps changing it, keeping the changes that score better]] (some started from an arrangement already posted for that row or a nearby one), and each beat the entry that one of eleven public [[record tables::lists, each kept by one person or group, of the best known answer for each size of a problem that they track]] listed when it was checked. Four things can be on record about a file:

1) The search found it.
2) The checker in the repository recomputes its value (the number the table ranks entries by, such as the closest distance) and compares it with a saved copy of the table.
3) The table's [[keeper::the person or group that maintains a record table and decides what goes on it]] lists it (or an automatic checker the keeper runs accepted it), or has not listed it yet, or now lists something equal or better.
4) For some of them, Lean has checked a [[certificate::a proof, checked by Lean, that particular coordinates or code strings reach the stated value]] that an arrangement or code with that value exists.

None of these rules out a better arrangement. For nine points in a cube, something does.

## The argument

J. Schaer proved in [1966](https://www.cambridge.org/core/journals/canadian-mathematical-bulletin/article/on-the-densest-packing-of-spheres-in-a-cube/C26EE16A299209D61DE00D8A621AA3B5) that the corners and the centre are the best arrangement. This is the argument as the Lean proof runs it, which also shows it is the only one. Suppose nine points in the cube are all at least √3/2 (about 0.866) apart. If the only way to do that is the corners and the centre, then nothing does better and nothing else does as well.

1) Cut the cube into eight [[half-cubes::the eight smaller cubes with sides of length 1/2 that you get by cutting the cube in half three ways]], and give each point one of them: each of a point's three coordinates runs from 0 to 1, and a coordinate of exactly 1/2 counts as the low side. With nine points and eight half-cubes, two points share one.
2) Two points in the same half-cube are at most its long diagonal apart (corner to opposite corner, through the inside), which is √3/2. So those two are exactly √3/2 apart, which means they differ by 1/2 in every coordinate. Two coordinates on the high side (above 1/2 and at most 1) differ by less than 1/2, so the pair is in the half-cube at the corner (0, 0, 0), on opposite corners of it.
3) Pick any other corner of the cube. Mirroring the nine points in one, two or all three of the cube's middle planes (the three cuts from step 1) moves that corner to (0, 0, 0), and the mirrored points are again nine points at least √3/2 apart, so steps 1 and 2 apply to them. Mirroring back, the half-cube at the corner I picked holds such a pair. So the half-cube at every corner does.
4) A half-cube has four of those long diagonals. One goes from a corner of the cube to its centre, and the other three each join the middle of an edge to the centre of a face.
5) If the centre is not one of the nine points, then at every corner one point is the centre of a face through that corner. One face centre serves only the four corners of its face, so at least two face centres are points. Two neighbouring face centres are √2/2 (about 0.707) apart, which is too close. Take two opposite ones as the centres of the floor and the ceiling. Any other point is at most 1/2 above or below the nearer of the two, and at most 1/2 away from it in each sideways direction, so to be √3/2 from it the point has to be exactly 1/2 away in all three: halfway up one of the four vertical edges. That leaves four places for the other seven points, and two points in the same place are not √3/2 apart.
6) So the centre is one of the points. Every point of the cube is at most √3/2 from the centre, and only the corners are exactly that far, so the other eight points are the eight corners. That arrangement does work: each corner is √3/2 from the centre, and two corners are at least 1 apart.

## The proof

I had this checked in Lean. The theorem is `isUniqueMaxMinDist_nine` in [Cube9Unique.lean](https://github.com/TheBenMeadows/packing-records/blob/main/lean/Packing/Cube9Unique.lean). It states that nine points in the [[unit cube::a cube with sides of length 1]] that are all at least √3/2 apart are the centre and the eight corners, and its proof follows the six steps above.

The repository has proofs of this kind for 2, 3, 4, 5, 6, 8, 9 and 10 points in a cube. For 10 points Lean has the best distance, 3/4, and does not yet say whether only one arrangement reaches it.

## References

1) J. Schaer, "On the densest packing of spheres in a cube", Canadian Mathematical Bulletin 9 (1966), pages 265 to 270: [the paper](https://www.cambridge.org/core/journals/canadian-mathematical-bulletin/article/on-the-densest-packing-of-spheres-in-a-cube/C26EE16A299209D61DE00D8A621AA3B5). It covers 2, 3, 4, 8 and 9 points. Packing equal spheres in a cube and spreading points in a cube are the same problem: the points are the centres of the spheres, in a slightly smaller cube.
2) J. Schaer, "The densest packing of ten congruent spheres in a cube", in Intuitive Geometry (Szeged, 1991), North-Holland, 1994, pages 403 to 424.
3) Wikipedia, [Sphere packing in a cube](https://en.wikipedia.org/wiki/Sphere_packing_in_a_cube), for which cases are proved and which are only the best known.
4) Eckard Specht's Packomania table of [spheres in a cube](https://packomania.com/scu/scu.html), the record table for this problem, with pictures and coordinates for each number of spheres.
5) [packing-records](https://github.com/TheBenMeadows/packing-records), the repository, and [the notes on its Lean proofs](https://github.com/TheBenMeadows/packing-records/blob/main/lean/README.md), which give the theorems and say what a certificate does and does not show.
6) [Lean](https://lean-lang.org), the proof assistant.
