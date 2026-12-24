// Match the local calendar used by hexo-generator-archive.
function buildStandings(posts) {
    const years = new Map();
    posts.forEach(({ date }) => {
        const year = date.year();
        if (!years.has(year)) years.set(year, Array(12).fill(null));

        const months = years.get(year);
        const cell = months[date.month()] ??= { count: 0, daySum: 0 };
        cell.count++;
        cell.daySum += date.date();
    });

    const teams = Array.from(years, ([year, months]) => {
        const active = months.filter(Boolean);
        const penalty = active.reduce((sum, cell) => sum + cell.daySum, 0);
        return { year, months, solved: active.length, penalty };
    });
    teams.sort((a, b) => b.solved - a.solved || a.penalty - b.penalty || b.year - a.year);

    // Equal scores share a rank. All tied monthly minima get dark green.
    const best = Array.from({ length: 12 }, (_, month) =>
        Math.min(...teams.map(team => team.months[month]?.daySum ?? Infinity))
    );
    teams.forEach((team, index) => {
        const previous = teams[index - 1];
        const tied = previous && previous.solved === team.solved && previous.penalty === team.penalty;
        team.rank = tied ? previous.rank : index + 1;
        team.months.forEach((cell, month) => {
            if (cell) cell.best = cell.daySum === best[month];
        });
    });
    return teams;
}

module.exports = buildStandings;
