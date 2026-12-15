// Use the same unrounded city means and competition ranks as Q3.
function showQuality(data, rankings) {
  const all = prices(data),
    scoped = prices(data.filter(valid));
  const focus = rankings.find((row) => row[0] === "Athens, GA");
  if (!focus) return;
  const [city, before, after, , original, adjusted] = focus;
  const local = data.filter((r) => r.city === city);
  const middle = median(prices(local)),
    filteredMiddle = median(prices(local.filter(valid)));
  const changed = rankings.filter((row) => row[3]);
  $("#quality").innerHTML = `
 <p>How much can a few sales change the way two cities compare? The data description sheet flags unusually low and high prices. Across ${fmt(all.length)} sales, ${all.filter((p) => p < 10000).length} fall below $10,000 and ${all.filter((p) => p > 5000000).length} exceed $5,000,000. Keeping prices between those limits, including both endpoints, lowers the overall mean from <strong>${usd(mean(all))} to ${usd(mean(scoped))}</strong>.</p>
 <p>Athens, Georgia, shows why this matters. Its highest recorded price is ${usd(Math.max(...prices(local)))}. Every dollar of that sale enters the sum used to calculate the mean. After the price filter removes ${local.filter((r) => !valid(r)).length} Athens sales, the city’s mean falls by ${usd(original - adjusted)}. Athens moves from rank ${before} to rank ${after}, allowing Madison and State College to move ahead. Madison gains a place even though its own mean stays the same.</p>
 <div class="scroll" tabindex="0"><table><caption>Every city that changed rank · highest mean ranks first</caption>
 <thead><tr><th>City</th><th>Mean before</th><th>Mean after</th><th>Rank before</th><th>Rank after</th></tr></thead>
 <tbody>${changed.map(([name, a, b, , x, y]) => `<tr class="${name === city ? "win" : ""}"><th scope="row">${name}</th><td>${usd(x)}</td><td>${usd(y)}</td><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table></div>
 <p>In Athens, the median is ${usd(middle)} before filtering and ${usd(filteredMiddle)} afterward. The median depends on the middle position or pair of positions in a sorted list. Raising the highest price leaves those positions alone. Removing sales can shift the middle, but here the middle price holds steady.</p>
 <p>The range defines which transactions I use to compare markets. An unusually expensive property could be a genuine sale. Determining whether any particular record is wrong would require checking the underlying transaction.</p>`;
}
