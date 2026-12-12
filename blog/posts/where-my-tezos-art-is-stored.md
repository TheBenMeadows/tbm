---
title: "Where my Tezos art is stored"
date: 2026-12-11
tags: [Art, Blockchain, Technology]
related: [phthalo-tunnel-reissue, abx-explorer-files]
image: /blog/media/where-my-tezos-art-is-stored/storage-check.webp
image_alt: "A page titled Tezos storage check: 441 live Tezos tokens across 129 contracts, read from TzKT on 2026-12-03. A bar divides 8 fully on-chain tokens from 431 on IPFS, a line below it lists 2 that are not artwork, and under that is a list of my own 8 works."
description: "I checked what each of the 441 Tezos tokens in my wallets points to and tried to fetch every file. 431 depend on IPFS. 14 of their files would not download in full to my node in 2 hours, and I got all 14 back from objkt's cache and two IPFS gateways."
---

Between December 3 and 8 I checked where the artwork behind every Tezos token in my wallets is kept, and then tried to download all of it. Of 441 tokens, 8 store the artwork on chain and 431 point to a file on [[IPFS::a network where a file's address is a hash computed from its contents. Any online computer holding the file can serve it, and it stays available only while at least one does]]. Every one of those files passed a quick test. When my own node downloaded them in full, 14 never arrived in 2 hours. I recovered all 14 from objkt's cache and two IPFS gateways, checked that each was the original file, and now keep a copy of everything on two of my own machines.

I did this with Claude Code, after seeing the [Boring Onchain Checker](https://theboringart.xyz/boringonchainchecker/) ask the same question of a wallet. The other 2 of the 441 are [[Tezos Domains::names like `something.tez`, which are tokens too but not artwork]] names. The 431 tokens share 370 distinct files across 123 contracts.

**The classification.** For each token I read the [[`artifactUri`::the field in a Tezos token's metadata that says where the artwork is]] from the [[TzKT::a public index of the Tezos chain with a free API, at tzkt.io]] API and sorted it by scheme: `data:` is on chain, `ipfs://` is IPFS, `ar://` is [[Arweave::a network that takes a one-time fee and pays it out over time to the nodes that keep the file, so the file is meant to last indefinitely]], and any other URL is one operator's server. No token of mine used Arweave or a plain server. The 8 on-chain pieces are essentialism #1 and #4 (mine), bootloader: selfie #378, 2025 The Builders by JestemZero, A N C I E N T V A P O R by MAX CAPACITY, Murderous Intent by Zackboy, and two [[8bidou::a Tezos platform for 8x8 and 24x24 pixel art, where the pixels are written into the contract]] pieces, iloveyou by C4RC0 and Mini Loom 3 by Anna Lucia.

8 of the 441 are my own work. 2 are on chain, and the other 6 (Rule of Four #1 and #2, The Maw, Overhead, The Door, All-Seeing Eye) are five PNGs and one GIF on IPFS. Those 6 were minted through [[objkt's collection factory::objkt.com is the main Tezos art marketplace. It deploys a contract for an artist's collection from a shared template, and the code of a deployed collection contract cannot be changed]]. Both contracts do have a `set_metadata` call. It takes a key and a value for the collection's metadata though, not a token's, and I found nothing else that would let me repoint a token.

![Rule of Four #1 - Fēstra: a bright cyan oval and a dimmer blue one, blurred, on dark blue.](/blog/media/where-my-tezos-art-is-stored/rule-of-four-1.webp)

(Rule of Four #1 - Fēstra, one of the 6. The token's only link to this PNG is an `ipfs://` address.)

**Who holds the files.** From a server running an IPFS node, I asked the network for up to 3 [[providers::computers that have announced to the network that they can supply a given file. The announcement is not checked, and it can be out of date]] of each of the 370 files, with a 60 second limit. 221 files returned 1 provider record, 96 returned 2, and 53 returned 3 or more. A record is a node saying it has the file (not proof that it does), and a longer search can find more, so these are rough counts. So 60% of my files had one node vouching for them.

Then I fetched the [[first block::IPFS cuts a file bigger than 256 KB into pieces, and the block its address points to is a small index that lists them. Getting that index says nothing about whether the pieces can be fetched]] of each one. 350 answered inside 60 seconds and the other 20 answered when I raised the limit to 5 minutes, so on that test nothing was missing.

**The 14.** The first block is not the file. My own 6 were already [[pinned::told to an IPFS node to keep, so the node downloads every block and holds on to them until the pin is removed]], which left 364 collected files (3.94 GB). When I pinned those on my own node, 350 arrived and 14 did not, after a 30 minute attempt and a second one with a 2 hour limit. The provider count did not predict which: 7 of the 14 had shown 1 provider, 5 had shown 2 and 2 had shown 3 or more. My node could find a provider for each of these and get the first block, and in 2 hours it never got the rest. That is one node's view of the network, and I don't know why they stalled.

![Bar chart of my 364 collected files by provider records found in 60 seconds: 221 files with 1 record, 7 of which did not arrive; 92 with 2 records, 5 of which did not arrive; 51 with 3 or more, 2 of which did not arrive.](/blog/media/where-my-tezos-art-is-stored/stalls-by-records.webp)

(The same counts as above for the 364 collected files only, which is why they read 92 and 51 here where the 370 read 96 and 53.)

The 14 were:

- [Drifting](https://objkt.com/tokens/KT1CSPkrz8tW8uN6tMF6koVfz3YHeg1b2mLB/14) by claireujma
- [Rudolph](https://objkt.com/tokens/KT19pUuwF1Sc1Zvr41dvogTaPGkQKpZT8567/60) by Virginia Lori
- [Amor AI Verde](https://objkt.com/tokens/KT1GgJCpGpGwwAxAN8mF8ndAE27iHszebnmp/7) by NeuralBricolage
- [Mini Collage, 12-23 #19](https://objkt.com/tokens/KT1FmNQSgPCTpS6KS4EFf9kU8h5EsXKonWaz/19) by Nate Nolting
- [GM](https://objkt.com/tokens/KT1Sc7vyCJ2SZtfjqDAytU36NwedpTksG69q/0) by Ivy Chen
- [Coffee & TV](https://objkt.com/tokens/KT1Sc7vyCJ2SZtfjqDAytU36NwedpTksG69q/3) by Ivy Chen
- [Carthage](https://objkt.com/tokens/KT1RkuggUH6KAHwtrgyFcXQ5yLVRFYaymrXD/22) by Laurence Fuller
- [Harmony - Field of Wishes](https://objkt.com/tokens/KT1QoKRWhb4MoE1gu1iLJvGMq1vSQgrD8cGP/215) by Wren
- [Hakki-Qi](https://objkt.com/tokens/KT1TsVYgzyxGYwCAesU6nPmQqgGwXF2sbKix/2) by Stark Light
- [Echoes in red](https://objkt.com/tokens/KT1H4jN9pG15QSMAsdymgTLPA7HkoPxLSf9n/82) by sara kian
- [Secret Life of Plants - Around](https://objkt.com/tokens/KT1GgJCpGpGwwAxAN8mF8ndAE27iHszebnmp/3) by Presstube
- [Rosewater](https://objkt.com/tokens/KT1Uzbd7QXznw7TzuwMg6Z1azyijgsC62bAf/18) by Sine
- [Paradox of Progress](https://objkt.com/tokens/KT1TxwJ2LJKhuQfiDgUhvuSGN9Ynks66bw4i/3) by adhd
- [Cielo Plaza](https://objkt.com/tokens/KT1XexAYkFBA8Tbdxkar7fzM9mvd5bHQKRqN/32) by alice

Nothing here says the artists did anything wrong. A pin can lapse when a service changes plans or a node goes offline, and nothing tells the artist or the collector when it does.

**Getting them back.** objkt shows artwork from its own cache, and I found 12 of the 14 there in full, at `https://assets.objkt.media/file/assets-003/<CID>/artifact`. (That path is theirs and they could move it tomorrow.) Cielo Plaza came from the Filebase [[gateway::a web server that hands over an IPFS file as an ordinary download, from its own copy or by fetching it from the network]]. Paradox of Progress is a directory, which a gateway serves as a single page, so I asked two gateways for the whole thing as a [[CAR archive::one file that packs up the blocks of an IPFS file or folder. Nothing in the format makes sure all of them are there]] (`?format=car`) and got 34,081,572 bytes from each.

A file from a cache could be a resized preview, so I kept one only if hashing it gave back the address in the token:

```
ipfs add --only-hash -Q <file>
```

The output has to equal the [[CID::content identifier, the file's IPFS address. It is computed from the file's blocks and is the part after `ipfs://` in the token]]. A match proves the bytes. A miss proves less, because the same bytes give a different CID under another chunk size or layout (I tried it: `--chunker=size-1048576` and `--raw-leaves=false` each change the result), so a miss means trying other settings before throwing the file away. I didn't have to: every `Qm` address matched on the defaults, and the three `bafy` ones matched with `--cid-version=1`. For the CAR, `ipfs dag import` checks each block against its hash, but an archive that was cut short imports cleanly too, so the test there was a recursive `ipfs pin add` of the token's CID afterward, which finishes only when every block is present (177 blocks). All 14 passed (286 MB together). After `ipfs add` and `ipfs pin add` on my node, the original `ipfs://` links in those 14 tokens have somewhere to resolve again, for as long as my machines stay up. (I asked a third node who had one of them, and it listed mine.)

**What runs now.** All 370 files are pinned on two of my own machines in different places. On the 1st of each month a script reads the pin list from both and then walks every block of all 370 files on each one (`ipfs dag stat --offline`, about 5 minutes a machine), and I get a message if a pin or a block is gone. (I added an address neither machine has to the list, and both steps failed on both machines, so a month with no message means every block is still there.)

**What went wrong.** 1) The first classifier put essentialism #1 under "single server". TzKT returns some `artifactUri` values as hex, and that one decodes to bytes that are not valid UTF-8 (the description has an é in Latin-1), so my decoder gave up and the raw hex fell through to the last category. 2) The two 8bidou pieces came out as "no artwork link". An 8bidou token's metadata holds one link its creator typed in (one of mine says `http://localhost:9999/`) and no artwork field. The pixels are in a [[big map::a key-value table inside a Tezos contract's storage]] called `rgb` in the contract, so a check that only reads metadata will call them missing. 3) I uploaded my 6 IPFS works to Arweave for $2.46 and then found that my own art site's database already listed Arweave copies of the same files from November 4, with the same SHA-256. I had not looked there first.

**Checking your own.** 1) TzKT lists what a wallet holds at `/v1/tokens/balances?account=<tz1>&balance.gt=0` (100 rows a page), and gives each token's `artifactUri` at `/v1/tokens?contract=<KT1>&tokenId.in=<ids>&select=tokenId,metadata`. 2) A gateway answering 200, or a first block, told me nothing about the 14. What found them was `ipfs pin add <CID>` on a node I control, and waiting to see if the whole file came. 3) For any that stall, try objkt's cache address above and a second gateway, and trust a file once `ipfs add --only-hash` returns the token's CID. 4) Pin what you recover. The token never changes, and it does not need to, because an IPFS address is satisfied by anyone who serves the right bytes.

If one of the 14 is yours and you want the file I recovered, I have it.
