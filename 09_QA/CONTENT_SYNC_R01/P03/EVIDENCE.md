# P03 pz_yhold — W01 R10 (approved R08 art derivatives)

Source: P03_R10_CLAUDE_INSTALL_CANDIDATE.zip (Drive 169RfBwsFH2rPZV8HYszcZ1RKM7zEwduM). Every extracted asset matches ART_BASELINE runtime_sha256.
Ported: cabin frame per cell, painted flood water, 24-frame registered lever (000→230) on the confirmed gate transition only.
Not ported: package storage/audio dispatcher (host SaveStore/AudioService kept), paper panel texture (shell UI), unused bubbles/glint/shells.
Engine/definition/level/driver unchanged.

```
e30f9a99c53f1505df272df4964e985c3db24f62ba43955addf73c5e3f3f2bd5  04_PUZZLES/dragonwar1/075/assets/w01-r10/cabin.webp
54a16ebe8c9298e649c933727aa3ce44952f7f06b358860c47cded1cd1aa8b8d  04_PUZZLES/dragonwar1/075/assets/w01-r10/flood.webp
cdd23722dda377329096be871b6a47f8e9de435f306f8632e5b84c6049916aa5  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_000.webp
1666e26f67eaaa76e5d4b697fcacf39960a937ca38d39f2286f34747fec5db66  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_010.webp
be2944ca36b4904020ca07addde9e62b768b72d599374345ce213e29daed8d78  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_020.webp
c3176964aa3bda305101dff1ffd0d8c760d5a6f98817a8fb3a44982fba50b109  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_030.webp
9bdad9c6c061ce8bc2f97cd6bea57eb818883140689625e927ce401c31941eea  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_040.webp
1101c5f6c11c080df48bc6ba4b96b89e39c24a1b92fcd4e1651661ada7d7a9a1  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_050.webp
4cb15de625936564675eb74d80840940874c7c46cea3c9e7b78efecd23a17208  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_060.webp
2ffa3f0069599866956a624f08779deac8a02e5540afbb76556fbe565abe0b2d  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_070.webp
58f1873942868cdffbc455478ae2d25fa41fbac3239cf6ad5d2bdc3787631560  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_080.webp
198aec17674a79b1f4a9ae10dad589859cd721673e969761028fae155e49116a  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_090.webp
9bcf4780b44103f35e471f4cb378497636814fca289f74e351a9952ceff1076f  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_100.webp
f55d15c25ee7ff08670d8e02e6a6b0333cad46eb721e5318c80289b567a65eb3  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_110.webp
1ba57b8f4b63b5d435a93ea0539bdabc4a1259eb20597abd6425846a0ff438a7  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_120.webp
3288aed49f442b8f11dcf0a92df607f265a7b061bd6322ee9f506324016ab666  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_130.webp
2067b7319aada44ab2193b6dce79f2d5ab252ab49e4a9fff362aefc6178d1579  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_140.webp
ffc19442d9c72356d5083b5d65bf09c2330aa2059da421c3595d778db628d198  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_150.webp
2d36648b02cf5824deb2110c54c8b0750fee9e662612ed3b2990a4605f6a9af9  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_160.webp
ba632c2744f56c4908dca716727daf5b4f0526df2591e029f5895affd53e06fd  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_170.webp
6a62f902e67bb8f06b09e6875ca1116ca27cc502457e8f8c5797a6aa0d7f8d2e  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_180.webp
f20c81dd32eca7101fe1cd0ce7ae2cae295a5cc935bc233db0fc87ad037f0895  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_190.webp
80773867b97f53e352f2156c94ed6764b26e5de91fe2dfb4fc390f7fd8e3491a  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_200.webp
fe515dddebc9befdc68365f459d92d6af421351a951bf21c7a7518d901511c1a  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_210.webp
fe71e223a821b4240e4035c9c7c00cc34d93e5fd6e6a04a5718c6565dbb0bac3  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_220.webp
757f937f3f088af86bbfd7be60d95ecba61a79c92f43b65c57bf62d39d940df9  04_PUZZLES/dragonwar1/075/assets/w01-r10/lever_230.webp
93de34f88158627e3157c11bc796ee9c8e7cd2218560b3338cee39d6df8dbbb1  04_PUZZLES/dragonwar1/075/style.css
90e7eb1bd115c62f73cac90c678af3fa779545c511608faab690aa3b5e227b4c  04_PUZZLES/dragonwar1/075/view.mjs
```

Evidence: before/ after/ — 18 real taps BFS path, partial save→reopen equal, win «تم حفظ تقدمك», reopen win equal; save bytes after first move identical before vs after. after/lever_frames.json: frames sampled during real gate tap.
