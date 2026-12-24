const test = require('node:test');
const assert = require('node:assert/strict');
const buildStandings = require('../lib/standings');

// Hexo provides Moment dates with zero-based months.
function post(year, month, day) {
    return { date: { year: () => year, month: () => month - 1, date: () => day } };
}

test('rank by active months, then total day sum, with shared ranks for ties', () => {
    const teams = buildStandings([
        post(2023, 1, 1), post(2023, 1, 6),
        post(2024, 1, 7),
        post(2025, 1, 8),
        post(2026, 1, 10), post(2026, 12, 31)
    ]);
    assert.deepEqual(teams.map(t => [t.year, t.rank, t.solved, t.penalty]), [
        [2026, 1, 2, 41], [2024, 2, 1, 7], [2023, 2, 1, 7], [2025, 4, 1, 8]
    ]);
    assert.deepEqual(teams.map(t => t.months[0].best), [false, true, true, false]);
    assert.equal(teams[2].months[0].count, 2);
    assert.equal(teams[0].months[11].best, true);
    assert.equal(teams[0].months[1], null);
});
