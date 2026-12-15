//! Majlis TV deterministic arithmetic ABI, R01.
//! No external crates, network, storage, allocations or user identifiers.
//! JavaScript owns state, ordering, validation, and game rules.
#[no_mangle]
pub extern "C" fn abi_version() -> u32 { 1 }

#[no_mangle]
pub extern "C" fn score_base(elapsed: f64, duration: f64, streak: f64) -> f64 {
    if !elapsed.is_finite() || !duration.is_finite() || duration <= 0.0 || !streak.is_finite() {
        return f64::NAN;
    }
    let speed = 600.0 * (1.0 - elapsed / duration).clamp(0.0, 1.0);
    // Match Math.round for nonnegative values, without rounding x+0.5 first.
    let floor = speed.floor();
    let rounded = floor + if speed - floor >= 0.5 { 1.0 } else { 0.0 };
    let bonus = if streak >= 3.0 { (100.0 * (streak - 2.0)).min(500.0) } else { 0.0 };
    400.0 + rounded + bonus
}
#[no_mangle]
pub extern "C" fn bet_cap(score: f64) -> f64 {
    if !score.is_finite() { return f64::NAN; }
    (score / 2.0).floor().max(300.0)
}
#[no_mangle]
pub extern "C" fn wager_loss(bet: f64, score: f64) -> f64 {
    if !bet.is_finite() || !score.is_finite() { return f64::NAN; }
    // JS Math.min preserves negative zero even if only the second operand is -0.
    if bet == 0.0 && score == 0.0 {
        return if bet.is_sign_negative() || score.is_sign_negative() { 0.0 } else { -0.0 };
    }
    -bet.min(score)
}
#[no_mangle]
pub extern "C" fn objection_limit(players: f64, percent: f64) -> f64 {
    if !players.is_finite() || !percent.is_finite() { return f64::NAN; }
    (players * percent / 100.0).ceil().max(1.0)
}
#[no_mangle]
pub extern "C" fn fooled_bonus(count: f64) -> f64 {
    if !count.is_finite() { return f64::NAN; }
    (100.0 * count).min(500.0)
}
#[no_mangle]
pub extern "C" fn steal_amount(score: f64) -> f64 {
    if !score.is_finite() { return f64::NAN; }
    score.min(300.0)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn normal_and_boundaries() {
        assert_eq!(abi_version(), 1);
        assert_eq!(score_base(0.0, 20_000.0, 1.0), 1000.0);
        assert_eq!(score_base(20_000.0, 20_000.0, 1.0), 400.0);
        assert_eq!(score_base(10_000.0, 20_000.0, 3.0), 800.0);
        assert_eq!(score_base(0.0, 20_000.0, 12.0), 1500.0);
        assert!(score_base(0.0, 0.0, 1.0).is_nan());
        assert_eq!(bet_cap(601.0), 300.0);
        assert_eq!(bet_cap(1201.0), 600.0);
        assert_eq!(wager_loss(300.0, 25.0), -25.0);
        assert!(wager_loss(0.0, 25.0).is_sign_negative());
        assert_eq!(objection_limit(3.0, 40.0), 2.0);
        assert_eq!(objection_limit(0.0, 40.0), 1.0);
        assert_eq!(fooled_bonus(20.0), 500.0);
        assert_eq!(steal_amount(95.0), 95.0);
    }
}
