---
title: "ABX Explorer: Files"
date: 2026-12-08
tags: [Art, Blockchain, Technology]
related: [abx-explorer-abx-fs-find3r-fork]
image: /blog/media/abx-explorer-files/libraries.webp
image_alt: "The Libraries view of ABX Explorer: the 20 entries in the Art Blocks dependency registry, the ABX FS files 13 of them point at, and the collections that name them."
description: "ABX Explorer now lists and searches the files stored on ABX FS. By December 8 the Art Blocks dependency registry pointed 13 of its 20 libraries at those files."
---

[ABX Explorer](https://abx.thebenmeadows.com/#files) has a new section, Files. It lists everything stored on [[ABX FS::Art Blocks' file store on Ethereum, Base, Arbitrum and Robinhood Chain. A file is cut into chunks that are stored as contract code, and its address is a hash of its contents, so the same bytes get the same address whoever stores them]] and searches it by name. Drop a file on it and it says whether those bytes are already on chain. It also shows which JavaScript libraries are stored there and which collections use them.

By 03:07 UTC on December 8 the Art Blocks [[dependency registry::an on-chain list of JavaScript libraries (p5, three, tone and others). A collection names the library it needs there and does not carry its own copy. An entry can point at a file, which means it records the ABX FS address of the file holding that library]] pointed 13 of its 20 entries at files on ABX FS. At 20:07 UTC the day before it pointed at none. ryley-o.eth [posted](https://x.com/RyleyOh/status/2130145662394368101) at 03:41, "should be all ready for you on mainnet!" Both readings are from the section's [Libraries view](https://abx.thebenmeadows.com/?view=libraries#files).

![The Libraries view: 20 registry entries, 14 with a file stored on ABX FS, 13 of those pointed at by the registry.](/blog/media/abx-explorer-files/libraries.webp)

**Files.** The section has been up since December 6. A [[Cloudflare Worker::a small program that Cloudflare runs on a schedule, here once an hour]] reads the ABX FS file and folder events on Ethereum, Base, Arbitrum and Robinhood Chain once an hour and writes one index for the page: 743 files in 176 folders as I write this, 27.2 MB as stored, the oldest from November 3. (A file stored on several chains counts once.) The search box takes a file name, a library, a [[CID::content id: the hash ABX FS uses as a file's address]], a project or an uploader. Searches, files and folders each have their own address, so any of them can be linked: [p5 1.9.0](https://abx.thebenmeadows.com/?file=0x844bec3f01d7c791ff6a3fde5fb5abcde35d9e615abbe0560df62ca0d7fe9578#files).

![A search for "p5 1.9": the file p5-1.9.0.min.js, stored gzip on four chains, with the registry line and the collection that names it.](/blog/media/abx-explorer-files/search-p5.webp)

**The on-chain check.** Drop a file or a folder on the section and the page hashes it in the browser, with [abxfs-rs](https://github.com/mdws-org/abxfs-rs) compiled to [[WebAssembly::a format that lets code written in another language, here Rust, run in the browser]], and says whether those bytes are stored, either as the same file or as a copy stored compressed. Nothing dropped is uploaded. The page sends only the resulting ids to [[public RPC nodes::servers anyone can ask to read a chain]], to catch anything stored since the last hourly read. One drop reads at most 64 MB or 2,000 files. It also takes a URL, which the browser fetches itself, so it works only for sites that allow [[cross-origin requests::a page on one site reading a file from another site, which the other site has to permit]].

![The check given the unpkg address of p5.min.js 1.9.0: "p5.min.js is on ABX FS as p5 1.9.0 on Ethereum, Base, Arbitrum, Robinhood Chain, stored gzip."](/blog/media/abx-explorer-files/drop-check.webp)

**Libraries.** The registry has 20 entries, among them p5, three and tone, most with a CDN address. On November 21 Art Blocks stored eleven of the libraries themselves on ABX FS, on all four chains. three 0.160.0 went onto three chains that day; another wallet had stored the same bytes on Base on November 6. cannon-es 0.20.0 followed on December 3. Before the registry pointed at any of those files, the page named them by fetching each library from the registry's CDN address and comparing bytes with every stored file. That found 13.

Twelve of the 13 files the registry now points at are ones the byte comparison had already found. The thirteenth is cannon-es 0.20.0. The file the registry points at does not have the same bytes as the copy at its own CDN address, so the comparison did not find it and the page showed that file with no library name. The page now takes the registry's pointer as a name too. three 0.167.0 is stored and matched by bytes, but the registry does not point at it. Of the six other entries with no pointer, four have no version (`js@na`, `svg@na`, `custom@na`, `js-legacy@na`) and two, aframe 1.5.0 and babylon 6.36.0, matched no stored file.

These are the registry's pointers only. I have not checked that a token's generator fetches its library from ABX FS when it renders.

**Used by.** The Worker also reads the dependency list of every [[code collection::a collection whose art is drawn by a program stored on chain, as opposed to stored images]] from its contract, 20 collections an hour, 171 collections as I write this. Nine name at least one dependency. Four name a library the registry lists: Squeegee by Bryan Brinkman (p5 1.0.0), Marfa Light (three 0.124.0), Marfa Project - 1997 (tone 14.8.15) and The garden in spring (p5 1.9.0, on Base). A library's row links to the collections that name it, and a collection's page links back to the file. Polyphony names p5 1.11.11 and cc0py ABX site names ethers 6.17.0, neither of which the registry lists, and Under the Influence names 100 entries. Two collections list contract addresses instead of library names, and the page does not show those.

The Worker still fits the Workers free plan. A daily check fails if the index is more than 6 hours old or the last full pass over the dependency lists more than 48. The source is at [mdws-org/abx-explorer](https://github.com/mdws-org/abx-explorer), and bug reports go to its [issues](https://github.com/mdws-org/abx-explorer/issues).
