# R04.0 MECHANICAL MASTER R01
Base 19eed3733d7d8a59df16627f96b27149a7000f1f. Prior organic and water engines passed; browser jobs pending at start.
Six view-only targets:
005 Abyssal valves: 360ms wheel response, 520ms water-level settlement; replace forced layout rate pulse with bounded WAAPI pulse; fixed body retained.
035 Clock tower: continuous signed dial angles across modulo-12 wrap, 290ms interpolation, no backspin on 11→0 or 0→11.
074 Temple door: unwrapped linked ring motion, 340ms response; inverse undo; original 12-pull limit.
047 Locks: damped 260ms rocking on changed lock only.
049 Color mirrors: bounded 280ms mirror flip with immediate authoritative beam result.
048 Rotating maze: quarter-turn animation of rotating rooms after an accepted step, 300ms; authoritative corridors and position immediate.
No puzzle engine, level, save schema, asset bytes or main changed. Added dial and temple rule checks, browser interaction checks for clock/temple/lock/mirror and maze mounting. Reduced motion retained; no physical device verification yet. This is visual approximation, not rigid-body simulation.