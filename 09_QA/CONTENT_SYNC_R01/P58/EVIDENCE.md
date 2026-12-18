# P58 — pz_pvalve W03 COPPER PULSE art

Source: P58_INSTALL_SOURCE.zip (Drive 110ydGG4NMuB0dVYHu85E1S3HJxmYQRM-), owner «اعتمد». All copied files match package SHA256.txt.
Ported (asset map from P58_COPPER_PULSE_LOCAL_ASSET_MAP_VIEW + CSS image rules): copper valve rims (both orientations), valve rotor, tank glass shell, closed-loop ornament (aria-hidden, no events, not a water path), water texture in tanks, gauge rim+paper, R01 pointer.
Not ported: VERTICAL layout CSS (relayout of the whole stage; references icon/pressure assets missing from the package), clue reading page, pipe_straight/elbow (drawn for the vertical geometry; host horizontal pipe slots keep g5 glass pipes), L01 background, DSP audio, package pointer handler (host keeps its newer drag-return-not-tap fix).
Engine, stages, abyss-engine, driver and SaveStore untouched.

```
40342b98401ce0238d66377f9ec627b4cdac17c17830a27c8007bd5c6a83d36a  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/gauge_paper.webp
c57632f2bd00b30f6dd02bd47ddd41beb72a333f521ceddd330c3ec1dac45777  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/gauge_rim.webp
01e9215002fb2c60b78e9fdd8689a1478108f864fef0b025c2059ca4612c228e  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/ornament_quadrant.webp
87826986f58edd705b5350cec90dc66ac287d30dea2bee00bde33181487e03c8  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/pointer.webp
2659964fc53c7da25c9c7b90f107dad3e718842bd9da3af17cf0516f4575b453  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/tank_glass_shell.webp
e8734831db064c8ad83b8f990342bd7f6ac6b40acc1d4666b89f1a9dc4bb9a49  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/valve_rim.webp
0614bb8aa95630bf90c7d721e0baef6e0f1761a68603eb05c5b07372edf0862e  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/valve_rotor.webp
863de4991389f0f02be779384d778cc9234aae0e827e5361fa9b7e479003c728  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/water_texture.webp
e713348f9e15d096c0990c2dee626bbfb3722f0577a481fe49d038fe7c52e98b  04_PUZZLES/dragonwar1/005/view/abyssal-view.mjs
8d50781641c237d8d4455833781b813275462431f51dfaa36c3d305ab9729fd0  04_PUZZLES/dragonwar1/005/view/abyssal-world-style.mjs
```

Evidence before/ after/: real taps from fresh profile, first move saved -> browser closed -> reopened (save byte-equal, «تابع» resume button when staged), full real solve -> win dialog «تم حفظ تقدمك», reopen after win byte-equal. Save after first move compared before vs after: identical.

## Background overlap fix (22:56 question)
Layer scan of the 6 merged puzzles: no replaced old element art visible. One real overlap: .ab-stage drew the older opaque g5/ivory_teal_wash_bg over the approved L01_BACKGROUND (host experience/art copy is byte-identical to the package L01, sha 837b2fd5…). Fixed: .ab-stage transparent in pz_pvalve only. Evidence after_bg/ (win, save, reopen pass), WASH_vs_L01.jpg.
