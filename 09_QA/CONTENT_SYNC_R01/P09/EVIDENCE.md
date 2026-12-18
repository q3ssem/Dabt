# P09 — pz_rush W01 R10 approved fleet

Source: P09_R10_CLAUDE_INSTALL_CANDIDATE.zip (Drive 1r0Eb47TAm3BSXDiBlJYmMUC-iSqzqNc3).
Ported: 25 R10 vehicle masters + per-stage fleet map (40 stages master+classic; index, colour and length verified 0 mismatches against host stages). Falls back to the old PNG if a fleet entry ever mismatches.
Not ported: R10 yard/paving/exit-sill/dust/laurel UI scene, journal storage, audio. Engine, stages, hint worker, state and SaveStore untouched.
Input in evidence: real keyboard focus + Arrow keys on the car buttons (host keyboard path), 18 moves to exit.

```
8728777ade42800e65e43f653a02b9354f38cd70155b09890bd98936a5af2053  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L03_gold.webp
ebf0af8fdf9050aa01fa6b6ebde6b36ed02e453cb24e01c4ac592d7e95a4980c  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L03_gold_long.webp
2af288b8f00be877ea013c385cc50e275fd2b3724a21a7643d80c2ef4d418b08  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L03_purple.webp
b3a633e293540d347cb119448771983f982cd921cbedcaad4b4d3322cdce7e7a  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L03_purple_long.webp
858328395a2988aea6c01f3866a52f1babb7b8d7c0accbc788fe1defd7c68e4f  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L03_red.webp
9917a9732ab046b5f235da969061fb4712e9417a905ff85048e870c2bdcd1121  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L03_teal.webp
8c9de7e16984b4969a526027237e5894354c561be4a1509ab229c4efb68608f4  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L03_teal_long.webp
1566c0f00761d1524e668c8e6d7cc0a5a874cba1b75a88e30bd6cc7ea4d420f3  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L08_gold.webp
f22c0ff0016ead6864026cd1bdc2f9819d5a6c7fe9ef35009fbb8ecdaf4687d0  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L08_gold_long.webp
fb9508cbe8126fdb78b85bc87531f58081e2091589124aba222bda70dfcc95aa  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L08_purple.webp
db8cb97238659a8067e6a154f3cf1ffcc3cfa8aa7ce7bcc81509b7ba41b624ea  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L08_purple_long.webp
e57368eb4c4a32f753c1236c67d11aeae08d91c5f6118bde4c5c3314114974c4  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L08_teal.webp
71826750e3babcd9cafac9739579c035cf9c6cb38f576019b972c340f0c2e152  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L08_teal_long.webp
8112e50cc07128240c18b739bdf3db70d456d7b68daf6986bfdf68625bf782d2  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_classic_gold.webp
95306c8341d7379be46c26566c5a911721bce79fb526a8258507d8a5544671fc  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_classic_purple.webp
8eae1090e9f030c509447e960190c31c53ab59afe17f5caa224ebe946f630ede  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_classic_teal.webp
6fbb994f92aac9d10304f874540589d9d690ece5869bd9feaa0a8e384823f818  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_pickup_gold_long.webp
d79a7a00e0d98e0401e61f0ec9baac7087decdfca406136beb919f6e1b98ef41  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_pickup_purple_long.webp
b9b0f15d6249207932bd32a53b6227745cceb1de3c0e7a7ad7e620acd9c414bd  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_pickup_teal_long.webp
2d017b0d5298cb931737286168dde6322008a54f5f57ac49a7bff8a34e1cec4a  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_sport_gold.webp
6614fd5d502aa792a493ee044bbe3b396a84721b5d6c85a08459edc9f110bc78  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_sport_purple.webp
cf0e1898524f23a918e172af7511951a891c62570f04981aca2e2729bd8c41ab  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_sport_teal.webp
30a9d667670a5afd91141c660334d152bbca5e8da997930a5aa68c920fa95f2e  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_suv_gold_long.webp
9c96dbf24dae9f3d057ce390a5667f76f1cbf50420b57fe93d86dfe6a0ca914d  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_suv_purple_long.webp
92fbf272bbec8e68537eba37983c564d26bb448a7e4b75dfd7713670cdb63738  04_PUZZLES/dragonwar1/004/assets/w01-r10/fleet/L09_suv_teal_long.webp
9130ab3fefc048f53cbf22acae6a2893c75c7f041117333d451fd3f1e544f504  04_PUZZLES/dragonwar1/004/fleet-r10.mjs
e496abdf13f299a7586a13ceabd603f8b8119b7735d7a6d1e1c4eda7303b2409  04_PUZZLES/dragonwar1/004/rush.css
9994989747d31a486700452192834184a437bbd9e0603acdb8a604c9fcf1d0bb  04_PUZZLES/dragonwar1/004/view.mjs
```

Evidence before/ after/: real taps from fresh profile, first move saved -> browser closed -> reopened (save byte-equal, «تابع» resume button when staged), full real solve -> win dialog «تم حفظ تقدمك», reopen after win byte-equal. Save after first move compared before vs after: DIFFERENT.
