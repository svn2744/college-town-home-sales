Chart.defaults.font.family = "Inter, system-ui, sans-serif";
Chart.defaults.color = "#405870";
Chart.defaults.borderColor = "#e1e9ef";
Object.assign(Chart.defaults.plugins.tooltip, {
  backgroundColor: "#102e46",
  padding: 13,
  cornerRadius: 7,
  titleColor: "#9bead9",
  bodySpacing: 5,
  displayColors: false,
});
const $ = (s) => document.querySelector(s);
const num = (x) => (x?.trim() ? Number(x) : null);
const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const usd = (n) =>
  "$" +
  n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
const pct = (n) => n.toFixed(2) + "%";
const sum = (a) => a.reduce((x, y) => x + y, 0);
const mean = (a) => sum(a) / a.length;
function median(a) {
  const v = a.filter(Number.isFinite).sort((a, b) => a - b),
    i = v.length >> 1;
  return v.length ? (v[i] + v[(v.length - 1) >> 1]) / 2 : null;
}
const price = (r) => r.p;
const prices = (g) => g.map(price).filter(Number.isFinite);
const valid = (r) => r.p >= 10000 && r.p <= 5000000;
const unique = (a) =>
  [...new Set(a.filter((x) => x != null))].sort((a, b) =>
    typeof a === "number" ? a - b : a.localeCompare(b),
  );
const teal = "#008475",
  blue = "#507caa",
  orange = "#cd572e";
function section(n, title, note, controls = {}) {
  $("nav").insertAdjacentHTML(
    "beforeend",
    '<a href="#q' + n + '">Q' + n + "</a>",
  );
  const el = document.createElement("section");
  el.id = "q" + n;
  el.innerHTML =
    "<h2><b>Q" +
    n +
    "</b>" +
    title +
    "</h2><p>" +
    note +
    '</p><div class="controls"></div><p class="answer" aria-live="polite"></p><div class="scroll" tabindex="0" role="region" aria-label="Chart, scroll horizontally for more"><div class="plot"><canvas></canvas></div></div><details><summary>View exact values</summary><div class="scroll"><table></table></div></details>';
  $("main").append(el);
  el.querySelector("table").setAttribute("aria-label", title);
  el.querySelector("details .scroll").tabIndex = 0;
  const inputs = Object.entries(controls).map(([name, [value, options]]) => {
    const label = document.createElement("label");
    label.textContent = name;
    const input = document.createElement(options ? "select" : "input");
    if (options) options.forEach((x) => input.add(new Option(x, x)));
    else {
      input.type = "number";
      input.step = "any";
    }
    if (!options || options.includes(value)) input.value = value;
    label.append(input);
    el.querySelector(".controls").append(label);
    return input;
  });
  return (render) => {
    function update() {
      const result = render(
        ...inputs.map((i) =>
          i.tagName === "SELECT" ? i.value : i.valueAsNumber,
        ),
      );
      const canvas = el.querySelector("canvas");
      Chart.getChart(canvas)?.destroy();
      el.querySelector(".answer").textContent = result.answer;
      el.querySelector(".plot").hidden = el.querySelector("details").hidden =
        !result.rows?.length;
      if (!result.rows?.length) return;
      const {
        rows,
        headers,
        unit,
        format = fmt,
        type = "bar",
        series = [1],
      } = result;
      const horizontal = type === "bar",
        rank = n === 3;
      const labels = rows.map((r) => r[0]);
      const colors = rows.map((r) => (r.win ? teal : r.loss ? orange : blue));
      const table = el.querySelector("table");
      table.innerHTML = [headers, ...rows]
        .map(
          (row, i) =>
            '<tr class="' +
            (row.win ? "win" : "") +
            '">' +
            row
              .map((x, j) => {
                const tag = i && j ? "td" : "th";
                return (
                  "<" +
                  tag +
                  ">" +
                  (x == null
                    ? "—"
                    : i && j
                      ? (result.formats?.[j] || format)(x)
                      : x) +
                  "</" +
                  tag +
                  ">"
                );
              })
              .join("") +
            "</tr>",
        )
        .join("");
      el.querySelector(".plot").style.height =
        (horizontal ? rows.length * (n === 2 ? 41 : 31) + 100 : 330) + "px";
      const axis = (text) => ({
        display: true,
        text,
        font: { weight: "bold" },
      });
      const metric = {
        title: axis(unit),
        beginAtZero: !rank,
        ticks: {
          callback: format,
          ...(rank ? { stepSize: 1, autoSkip: false } : {}),
          precision: rank || !horizontal ? 0 : undefined,
        },
        ...(rank ? { min: 1, max: rows.length, offset: true } : {}),
      };
      const category = {
        title: axis(headers[0]),
        grid: { display: false },
        ticks: {
          autoSkip: false,
          color: (ctx) =>
            rows[ctx.index]?.win
              ? isDark()
                ? "#75f3d5"
                : "#006455"
              : isDark()
                ? "#d8e9f4"
                : "#36536a",
          font: (ctx) => ({ weight: rows[ctx.index]?.win ? 750 : 500 }),
        },
      };
      const datasets = series.map((j, k) => ({
        label: headers[j],
        data: rows.map((r) => r[j]),
        backgroundColor:
          series.length === 1
            ? (ctx) =>
                isDark() && rows[ctx.dataIndex]?.win
                  ? "#54e6c7"
                  : colors[ctx.dataIndex]
            : rows.map((r) =>
                r.win ? (k ? "#60cdbc" : teal) : k ? "#99b9d7" : blue,
              ),
        borderColor: teal,
        pointRadius: 5,
        pointBackgroundColor: colors,
        borderRadius: n === 10 ? 0 : 3,
        ...(n === 10
          ? {
              categoryPercentage: 1,
              barPercentage: 1,
              borderWidth: 1,
              borderColor: "white",
            }
          : {}),
        ...(rank
          ? {
              type: "scatter",
              data: rows.map((r) => ({ x: r[j], y: r[0] })),
              pointRadius: k ? 4 : 8,
              order: k ? 0 : 1,
              pointStyle: k ? "circle" : "rectRot",
              pointBackgroundColor: () =>
                k ? (isDark() ? "#ffffff" : "#102d49") : "#60cdbc",
            }
          : {}),
      }));
      if (rank)
        datasets.push({
          data: rows.map((r) => r.slice(1, 3)),
          backgroundColor: teal,
          barThickness: 3,
          order: 2,
        });
      new Chart(canvas, {
        type: type === "histogram" ? "bar" : type,
        data: { labels, datasets },
        options: {
          animation: false,
          maintainAspectRatio: false,
          indexAxis: horizontal ? "y" : "x",
          scales: {
            x: horizontal ? metric : category,
            y: horizontal ? { ...category, type: "category" } : metric,
          },
          plugins: {
            title: {
              ...axis(title),
              color: "#15364f",
              font: { size: 16, weight: 650 },
            },
            legend: {
              display: series.length > 1,
              labels: {
                filter: (item) => item.datasetIndex < series.length,
                usePointStyle: rank,
              },
            },
            tooltip: {
              callbacks: {
                title: (items) => labels[items[0].dataIndex],
                label: (item) =>
                  table.rows[item.dataIndex + 1]
                    ? Array.from(table.rows[item.dataIndex + 1].cells)
                        .slice(1)
                        .map(
                          (cell, i) => headers[i + 1] + ": " + cell.textContent,
                        )
                    : [],
              },
              mode: "index",
              filter: (item) => item.datasetIndex === 0,
              axis: horizontal ? "y" : "x",
              intersect: false,
            },
          },
        },
      });
    }
    el.querySelector(".controls").oninput = update;
    update();
  };
}
function build(data) {
  const cities = unique(data.map((r) => r.city)),
    campuses = unique(data.map((r) => r.campus));
  const clean = data.filter(valid);
  $("#status").textContent =
    fmt(data.length) +
    " sales  ·  " +
    fmt(clean.length) +
    " in range  ·  " +
    cities.length +
    " cities  ·  " +
    campuses.length +
    " campuses";
  if (!data.length) return;
  const city = "City, state",
    campus = "Campus area",
    count = "Sales";
  const group = (names, key, source, fn) =>
    names.map((name) => [name, ...fn(source.filter((r) => r[key] === name))]);
  const byCity = (fn, source = clean) => group(cities, "city", source, fn);
  const byCampus = (fn) => group(campuses, "campus", clean, fn);
  function extremes(rows, format, high, low, index = 1) {
    const values = rows.map((r) => r[index]).filter(Number.isFinite);
    if (!values.length)
      return "No eligible sales. Try a wider price range or a different bedroom count.";
    return [high, low]
      .map((label, i) => {
        if (!label) return "";
        const value = (i ? Math.min : Math.max)(...values);
        const winners = rows.filter((r) => r[index] === value);
        winners.forEach((r) => (r.win = true));
        return (
          label +
          " — " +
          winners.map((r) => r[0]).join(" · ") +
          " (" +
          format(value) +
          ")."
        );
      })
      .join(" ");
  }
  const descending = (a, b) => b[1] - a[1];
  section(
    1,
    "Median sale price by city",
    "Cities are ranked by the middle sale price within the valid range.",
  )(() => {
    const rows = byCity((g) => [median(prices(g)), g.length]).sort(descending);
    return {
      rows,
      answer: extremes(rows, usd, "Highest median"),
      headers: [city, "Median", count],
      unit: "Median sale price (USD)",
      format: usd,
      formats: { 2: fmt },
    };
  });
  section(
    2,
    "Mean and median sale prices",
    "All prices included. The gap is the difference between the mean and median divided by the median, expressed as a percentage.",
  )(() => {
    const rows = byCity((g) => {
      const p = prices(g).sort((a, b) => b - a),
        m = median(p);
      return [
        mean(p),
        m,
        (100 * (mean(p) - m)) / m,
        p[0],
        p[1],
        mean(p.slice(1)),
      ];
    }, data).sort((a, b) => b[3] - a[3]);
    const answer =
      extremes(rows, pct, "Largest gap", null, 3) +
      rows
        .filter((r) => r.win)
        .map(
          ([name, a, m, g, x, y, without]) =>
            " In " +
            name +
            ", the mean is " +
            usd(a) +
            " versus a median of " +
            usd(m) +
            ". Sales of " +
            usd(x) +
            " and " +
            usd(y) +
            " pull the mean upward. Removing just the largest lowers it to " +
            usd(without) +
            ". The median depends on the middle positions.",
        )
        .join("");
    return {
      rows,
      answer,
      headers: [
        city,
        "Mean",
        "Median",
        "Gap",
        "Highest",
        "Second highest",
        "Mean without highest",
      ],
      series: [1, 2],
      unit: "Sale price (USD)",
      format: usd,
      formats: { 3: pct },
    };
  });
  section(
    3,
    "City rankings by mean price",
    "Rank 1 has the highest mean. Diamonds show all prices and dots show valid prices. Overlapping marks indicate unchanged ranks.",
  )(() => {
    const means = byCity(
      (g) => [mean(prices(g)), mean(prices(g.filter(valid)))],
      data,
    );
    const rows = means
      .map(([name, a, b]) => {
        const rank = (v, j) => 1 + means.filter((r) => r[j] > v).length;
        const x = rank(a, 1),
          y = rank(b, 2);
        const row = [name, x, y, x - y, a, b];
        row.win = x !== y || y === 1;
        return row;
      })
      .sort((a, b) => a[1] - b[1]);
    showQuality(data, rows);
    return {
      rows,
      answer:
        rows
          .filter((r) => r[3])
          .map(
            ([name, a, b, d]) =>
              name +
              " " +
              a +
              " → " +
              b +
              " (" +
              (d > 0 ? "up " : "down ") +
              Math.abs(d) +
              ")",
          )
          .join(" · ") || "No rank changes.",
      headers: [
        city,
        "All prices",
        "Valid prices",
        "Rank gain",
        "All mean",
        "Valid mean",
      ],
      unit: "Mean price rank",
      series: [1, 2],
      formats: { 4: usd, 5: usd },
    };
  });
  section(
    4,
    "Change in campus median price",
    "Annual medians use closing dates in 2024 and 2025. Orange bars show declines.",
  )(() => {
    const rows = byCampus((g) => {
      const [a, b] = [2024, 2025].map((y) =>
        median(prices(g.filter((r) => r.year === y))),
      );
      return [a && b ? (100 * (b - a)) / a : null, a, b];
    }).sort(descending);
    const declines = rows
      .filter((r) => r[1] < 0)
      .map((r) => {
        r.loss = true;
        return r[0] + " (" + pct(r[1]) + ")";
      });
    return {
      rows,
      answer:
        extremes(rows, pct, "Largest increase") +
        " Decreases — " +
        (declines.join(" · ") || "none") +
        ".",
      headers: [campus, "Change", "2024", "2025"],
      unit: "Median price change (%)",
      format: pct,
      formats: { 2: usd, 3: usd },
    };
  });
  const days = (x) => fmt(x) + " days";
  section(
    5,
    "Time from listing to contract",
    "Only sales with both dates count. Missing dates vary by market, so these medians describe a subset of sales.",
  )(() => {
    const rows = byCampus((g) => [median(g.map((r) => r.days))]).sort(
      descending,
    );
    return {
      rows,
      answer: extremes(rows, days, "Slowest", "Fastest"),
      headers: [campus, "Median days"],
      unit: "Median days on market",
    };
  });
  section(
    6,
    "Annual property tax burden",
    "Total annual tax divided by total sale price for the same sales. Each tax bill must be positive and strictly below 10% of the sale price.",
  )(() => {
    const rows = byCampus((g) => {
      const t = g.filter((r) => r.tax > 0 && 10 * r.tax < r.p);
      return [(100 * sum(t.map((r) => r.tax))) / sum(prices(t)), t.length];
    }).sort(descending);
    return {
      rows,
      answer: extremes(rows, pct, "Highest", "Lowest"),
      headers: [campus, "Tax burden", count],
      unit: "Tax as a share of sale price (%)",
      format: pct,
      formats: { 2: fmt },
    };
  });
  const beds = [3, unique(data.map((r) => r.beds))];
  function compare(source, key, format, unit, label) {
    const rows = byCity(
      (g) => [median(g.map((r) => r[key])), g.length],
      source,
    ).sort((a, b) => (a[1] ?? Infinity) - (b[1] ?? Infinity));
    const answer =
      extremes(rows, format, null, label) +
      rows
        .filter((r) => r.win)
        .map(
          (r) =>
            " " +
            r[0] +
            " — " +
            fmt(r[2]) +
            (r[2] === 1 ? " sale." : " sales."),
        )
        .join("");
    return {
      rows,
      answer,
      unit,
      headers: [city, unit, count],
      format,
      formats: { 2: fmt },
    };
  }
  section(
    7,
    "Price by bedroom count",
    "Only homes with exactly this many bedrooms qualify.",
    { Bedrooms: beds },
  )((b) =>
    compare(
      clean.filter((r) => r.beds === +b),
      "p",
      usd,
      "Median price (USD)",
      "Lowest median",
    ),
  );
  section(
    8,
    "Time on market by price range",
    "Both endpoints are included within the valid range. Both listing and contract dates are required.",
    { "Minimum ($)": [200000], "Maximum ($)": [400000] },
  )((a, b) =>
    a <= b
      ? compare(
          clean.filter((r) => r.days != null && r.p >= a && r.p <= b),
          "days",
          fmt,
          "Median days on market",
          "Shortest median (days)",
        )
      : { answer: "Enter both prices with minimum ≤ maximum." },
  );
  section(
    9,
    "Monthly closed sales",
    "All prices included. Counts use recorded closing dates. Partial years may have incomplete coverage.",
    {
      City: [cities[0], cities],
      Year: [2025, unique(data.map((r) => r.year))],
    },
  )((name, y) => {
    const g = data.filter((r) => r.city === name && r.year === +y);
    const rows = Array.from({ length: 12 }, (_, i) => [
      new Date(2000, i, 1).toLocaleString("en-US", { month: "long" }),
      g.filter((r) => r.month === i + 1).length,
    ]);
    return {
      rows,
      type: "line",
      answer: extremes(
        rows,
        (x) => fmt(x) + " sales",
        "Peak months in " + name + ", " + y,
      ),
      unit: count,
      headers: ["Closing month", count],
    };
  });
  section(
    10,
    "Distance to campus",
    "Straight-line miles to the campus landmark. Each one-mile bin includes its lower bound and excludes its upper bound.",
    {
      Campus: [campuses[0], campuses],
      "Maximum budget ($)": [400000],
      "Minimum bedrooms": beds,
    },
  )((name, budget, b) => {
    if (!Number.isFinite(budget)) return { answer: "Enter a budget." };
    const g = clean.filter(
      (r) =>
        r.campus === name && r.p <= budget && r.beds != null && r.beds >= +b,
    );
    const distances = g.map((r) => r.miles).filter(Number.isFinite);
    const answer =
      fmt(g.length) +
      " matching sales in " +
      name +
      ". " +
      (distances.length
        ? "Median distance of " +
          fmt(median(distances)) +
          " miles across " +
          fmt(distances.length) +
          " recorded distances."
        : "No distances available. Try a higher budget or fewer bedrooms.");
    if (!distances.length) return { answer };
    const rows = Array.from(
      { length: Math.floor(Math.max(...distances)) + 1 },
      (_, i) => [i + "–" + (i + 1), 0],
    );
    distances.forEach((x) => rows[Math.floor(x)][1]++);
    rows[Math.floor(median(distances))].win = true;
    return {
      rows,
      answer,
      type: "histogram",
      unit: count,
      headers: ["Distance (miles)", count],
    };
  });
}
function parse(r) {
  const date = Date.parse(r.sale_date),
    delta = Date.parse(r.contract_date) - Date.parse(r.list_date);
  return {
    id: r.listing_id,
    lat: num(r.latitude),
    lng: num(r.longitude),
    garage:
      r.has_garage === "1" ? "Yes" : r.has_garage === "0" ? "No" : "Unknown",
    city: r.city + ", " + r.state,
    campus: r.university,
    p: num(r.sale_price),
    tax: num(r.tax_annual_amount),
    beds: num(r.beds),
    miles: num(r.miles_to_campus),
    days: Number.isFinite(delta) ? delta / 86400000 : null,
    year: Number.isFinite(date) ? new Date(date).getUTCFullYear() : null,
    month: new Date(date).getUTCMonth() + 1,
  };
}
fetch("data/college_town_home_sales.csv")
  .then((response) => {
    if (!response.ok) throw Error(response.status);
    return response.text();
  })
  .then((csv) => {
    const sales = Papa.parse(csv, {
      header: true,
      skipEmptyLines: true,
    }).data.map(parse);
    build(sales);
    if (sales.length) initExplorer(sales.filter(valid));
    trackChoices();
  })
  .catch((error) => {
    console.error(error);
    $("#status").textContent = "Unable to load the report. Please refresh.";
  })
  .finally(() => $("#status").setAttribute("aria-busy", "false"));
