function initExplorer(sales) {
  const el = (id) => document.getElementById(id);
  const cities = unique(sales.map((r) => r.city));
  const campuses = unique(sales.map((r) => r.campus));
  const maxMiles = Math.max(
    ...sales.map((r) => r.miles).filter(Number.isFinite),
  );
  const defaults = {
    campus: "",
    city: "",
    year: "",
    beds: "",
    garage: "",
    low: "",
    high: "",
    near: 0,
    far: maxMiles,
    left: campuses[0],
    right: campuses[1],
  };
  const params = new URLSearchParams(location.search);
  for (const [id, values] of Object.entries({
    campus: campuses,
    city: cities,
    year: unique(sales.map((r) => r.year)),
    beds: unique(sales.map((r) => r.beds)),
    garage: ["Yes", "No", "Unknown"],
    left: campuses,
    right: campuses,
  })) {
    const select = el(id);
    if (defaults[id] === "") select.add(new Option("Any", ""));
    values.forEach((v) => select.add(new Option(v, v)));
  }
  for (const [key, value] of Object.entries(defaults)) {
    const input = el(key);
    input.value = params.get(key) ?? value;
    if (!input.value) input.value = value;
  }
  const slider = noUiSlider.create(el("slider"), {
    start: [0, maxMiles],
    connect: true,
    range: { min: 0, max: maxMiles },
    step: 0.1,
    handleAttributes: [
      { "aria-label": "Minimum distance" },
      { "aria-label": "Maximum distance" },
    ],
  });
  function syncDistance(changed) {
    const near = el("near"),
      far = el("far");
    const clamp = (v, fallback) =>
      v === "" ? fallback : Math.min(maxMiles, Math.max(0, +v));
    let a = clamp(near.value, 0),
      b = clamp(far.value, maxMiles);
    if (a > b) {
      if (changed === "far") a = b;
      else b = a;
    }
    slider.set([a, b]);
    const [lo, hi] = slider.get().map(Number);
    if (near.value !== "" && +near.value !== lo) near.value = lo;
    if (far.value !== "" && +far.value !== hi) far.value = hi;
  }
  syncDistance();
  const map = L.map("map", {
    scrollWheelZoom: false,
    zoomSnap: 0.25,
    maxZoom: 14,
  });
  const markers = new Map();
  for (const city of cities) {
    const group = sales.filter((r) => r.city === city);
    const center = ["lat", "lng"].map((key) =>
      median(group.map((r) => r[key])),
    );
    const marker = L.circleMarker(center, {
      radius: 7,
      color: "white",
      weight: 2,
      fillOpacity: 1,
    })
      .addTo(map)
      .bindTooltip(city);
    marker.on("click", () => {
      el("city").value = city;
      el("city").dispatchEvent(new Event("change"));
      map.setView(center, 10, { animate: false });
      update();
    });
    markers.set(city, marker);
  }
  const fit = () =>
    map.fitBounds(
      [...markers.values()].map((m) => m.getLatLng()),
      { padding: [20, 20], animate: false },
    );
  el("explorer").hidden = false;
  map.invalidateSize();
  fit();
  for (const marker of markers.values()) {
    const node = marker.getElement();
    node.setAttribute("role", "button");
    node.setAttribute("tabindex", "0");
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        marker.fire("click");
      }
    });
    node.addEventListener("focus", () => marker.openTooltip());
    node.addEventListener("blur", () => marker.closeTooltip());
  }
  new ResizeObserver(() => map.invalidateSize()).observe(el("map"));
  fetch("vendor/states-10m.json")
    .then((r) => r.json())
    .then((atlas) => {
      L.geoJSON(topojson.feature(atlas, atlas.objects.states), {
        interactive: false,
        attribution:
          'US Census Bureau via <a href="https://github.com/topojson/us-atlas">US Atlas</a>',
        style: {
          color: "#90acbf",
          weight: 1,
          fillColor: "#fafbf7",
          fillOpacity: 1,
        },
      })
        .addTo(map)
        .bringToBack();
    })
    .catch(
      () =>
        (el("notice").textContent =
          "State boundaries unavailable. City markers remain active."),
    );
  const names = [
    "Number of sales",
    "Median sale price",
    "Median days on market",
    "Median distance to campus",
  ];
  const show = (v, i) =>
    v == null ? "—" : i === 1 ? usd(v) : fmt(v) + (i === 3 ? " mi" : "");
  function metrics(group) {
    return [
      group.length,
      ...["p", "days", "miles"].map((k) => median(group.map((r) => r[k]))),
    ];
  }
  function compare(base) {
    const [a, b] = ["left", "right"].map((id) =>
      metrics(base.filter((r) => r.campus === el(id).value)),
    );
    el("comparison").innerHTML = names
      .map((name, i) => {
        const max = Math.max(a[i] ?? 0, b[i] ?? 0, 1e-9);
        return (
          "<div>" +
          name +
          "</div>" +
          [a, b]
            .map(
              (vals) =>
                "<div>" +
                show(vals[i], i) +
                '<i style="width:' +
                (100 * (vals[i] ?? 0)) / max +
                '%"></i></div>',
            )
            .join("")
        );
      })
      .join("");
  }
  function chart(id, labels, values) {
    const canvas = el(id),
      horizontal = id === "medians",
      line = id === "trend";
    const existing = Chart.getChart(canvas);
    existing?.destroy();
    const valueAxis = {
      title: {
        display: true,
        text: horizontal ? "Median price (USD)" : "Sales",
        font: { weight: 600 },
      },
      beginAtZero: true,
      ticks: { precision: 0, callback: horizontal ? usd : fmt },
    };
    const categories = {
      title: {
        display: true,
        text: horizontal ? "City" : line ? "Closing month" : "Sale price (USD)",
        font: { weight: 600 },
      },
      grid: { display: false },
      ticks: { autoSkip: !horizontal, font: { size: 11 } },
    };
    new Chart(canvas, {
      type: line ? "line" : "bar",
      data: {
        labels,
        datasets: [
          {
            label: horizontal ? "Median price" : "Sales",
            data: values,
            backgroundColor: () =>
              horizontal
                ? isDark()
                  ? "#87bcdb"
                  : "#275573"
                : line
                  ? "#00847518"
                  : isDark()
                    ? "#42cbb3"
                    : teal,
            borderColor: () => (isDark() ? "#60dfcb" : teal),
            borderWidth: line ? 2 : 0,
            pointRadius: 2,
            pointBackgroundColor: () => (isDark() ? "#60dfcb" : teal),
            fill: line,
            borderRadius: 3,
          },
        ],
      },
      options: {
        animation: false,
        maintainAspectRatio: false,
        indexAxis: horizontal ? "y" : "x",
        scales: {
          x: horizontal ? valueAxis : categories,
          y: horizontal ? categories : valueAxis,
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: "index",
            intersect: false,
            axis: horizontal ? "y" : "x",
            callbacks: {
              label: (item) =>
                horizontal ? usd(item.raw) : fmt(item.raw) + " sales",
            },
          },
        },
      },
    });
  }
  function charts(rows) {
    document
      .querySelectorAll(".graph")
      .forEach((g) => (g.hidden = !rows.length));
    if (!rows.length) return;
    const prices = rows.map((r) => r.p);
    const min = Math.min(...prices),
      max = Math.max(...prices);
    const step = Math.max(1, Math.ceil((max - min + 1) / 12));
    const bins = Array(Math.floor((max - min) / step) + 1).fill(0);
    prices.forEach((p) => bins[Math.floor((p - min) / step)]++);
    chart(
      "distribution",
      bins.map(
        (_, i) =>
          usd(min + i * step) +
          "–" +
          usd(Math.min(max, min + (i + 1) * step - 1)),
      ),
      bins,
    );
    const months = new Map();
    for (const r of rows)
      if (r.year) {
        const month = r.year * 12 + r.month - 1;
        months.set(month, (months.get(month) || 0) + 1);
      }
    const dates = [];
    for (
      let m = Math.min(...months.keys());
      m <= Math.max(...months.keys());
      m++
    )
      dates.push(m);
    chart(
      "trend",
      dates.map((m) =>
        new Date(Math.floor(m / 12), m % 12).toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
      ),
      dates.map((m) => months.get(m) || 0),
    );
    el("trend").closest(".graph").querySelector("p").textContent = dates.length
      ? "Closings by month, excluding missing sale dates"
      : "No recorded sale dates for these matches.";
    const groups = new Map();
    for (const row of rows) {
      if (!groups.has(row.city)) groups.set(row.city, []);
      groups.get(row.city).push(row.p);
    }
    const sorted = Array.from(groups, ([name, p]) => [name, median(p)]).sort(
      (a, b) => b[1] - a[1],
    );
    chart(
      "medians",
      sorted.map((r) => r[0]),
      sorted.map((r) => r[1]),
    );
  }
  el("sales").setAttribute("aria-label", "Matching sales, sortable columns");
  el("sales").parentElement.tabIndex = 0;
  const columns = {
    city: "City",
    campus: "Campus area",
    p: "Price",
    beds: "Beds",
    days: "Days on market",
    miles: "Miles",
    garage: "Garage",
  };
  let results = [],
    page = 0,
    key = "p",
    direction = -1;
  const size = 10;
  for (const [field, title] of Object.entries(columns)) {
    const th = document.createElement("th");
    th.innerHTML =
      "<button>" +
      title +
      '<svg aria-hidden="true" width="14" height="18" viewBox="0 0 14 18"><path d="M2 8L7 2L12 8Z"/><path d="M2 10L7 16L12 10Z"/></svg></button>';
    th.querySelector("button").onclick = () => {
      direction = key === field ? -direction : 1;
      key = field;
      sort();
    };
    $("#sales tr").append(th);
  }
  function sort() {
    page = 0;
    Array.from($("#sales tr").cells).forEach((th, i) =>
      th.setAttribute(
        "aria-sort",
        Object.keys(columns)[i] === key
          ? direction === 1
            ? "ascending"
            : "descending"
          : "none",
      ),
    );
    results.sort((a, b) => {
      const x = a[key],
        y = b[key];
      if (x == null || y == null) return Number(x == null) - Number(y == null);
      return direction * (typeof x === "number" ? x - y : x.localeCompare(y));
    });
    renderPage();
  }
  function renderPage() {
    const start = page * size;
    el("prev").disabled = !page;
    el("next").disabled = start + size >= results.length;
    el("page").textContent = results.length
      ? fmt(start + 1) +
        "–" +
        fmt(Math.min(start + size, results.length)) +
        " of " +
        fmt(results.length)
      : "No matching sales";
    $("#sales tbody").innerHTML = results
      .slice(start, start + size)
      .map(
        (row) =>
          "<tr>" +
          Object.keys(columns)
            .map(
              (k) =>
                "<td>" +
                (row[k] == null ? "—" : k === "p" ? usd(row[k]) : row[k]) +
                "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("");
  }
  el("prev").onclick = () => {
    page--;
    renderPage();
  };
  el("next").onclick = () => {
    page++;
    renderPage();
  };
  function update() {
    const f = Object.fromEntries(
      Object.keys(defaults).map((k) => [k, el(k).value]),
    );
    $("#map").previousElementSibling.textContent = f.city
      ? "Selected city · " +
        f.city +
        " · Choose another marker or clear the city."
      : "Choose a marker to filter. Zoom in to separate nearby cities.";
    const url = new URL(location.href);
    for (const [k, v] of Object.entries(f)) url.searchParams.set(k, v);
    history.replaceState(null, "", url);
    el("notice").textContent = "";
    const [lo, hi] = slider.get().map(Number);
    const base = sales.filter(
      (r) =>
        (!f.year || r.year === +f.year) &&
        (!f.beds || r.beds === +f.beds) &&
        (!f.garage || r.garage === f.garage) &&
        (!f.low || r.p >= +f.low) &&
        (!f.high || r.p <= +f.high) &&
        r.miles != null &&
        r.miles >= lo &&
        r.miles <= hi,
    );
    results = base.filter(
      (r) =>
        (!f.city || r.city === f.city) && (!f.campus || r.campus === f.campus),
    );
    for (const [city, marker] of markers) {
      const active = f.city === city;
      marker.setRadius(active ? 11 : 7);
      marker.setStyle({
        fillColor: active ? orange : teal,
      });
      marker.getElement().setAttribute("aria-pressed", String(active));
      if (active && document.activeElement !== marker.getElement())
        marker.bringToFront();
      marker.getElement().setAttribute("aria-label", city);
    }
    $(".metrics").innerHTML = metrics(results)
      .map(
        (v, i) =>
          "<div>" + names[i] + "<strong>" + show(v, i) + "</strong></div>",
      )
      .join("");
    el("empty").textContent = results.length
      ? ""
      : "No sales match these filters. Widen the range, clear the city or reset filters.";
    charts(results);
    compare(base);
    sort();
  }
  slider.on("slide", () => {
    const values = slider.get().map(Number);
    el("near").value = values[0];
    el("far").value = values[1];
    update();
  });
  for (const id of Object.keys(defaults)) {
    el(id).oninput = () => {
      if (id === "near" || id === "far") syncDistance(id);
      if (id === "city") fit();
      update();
    };
  }
  el("clear").onclick = () => {
    el("city").value = "";
    fit();
    update();
  };
  el("reset").onclick = () => {
    for (const [id, v] of Object.entries(defaults)) el(id).value = v;
    syncDistance();
    fit();
    update();
  };
  el("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href.split("#")[0]);
      el("notice").textContent = "View link copied.";
    } catch {
      el("notice").textContent =
        "Copy the current address from your browser to share this view.";
    }
  };
  update();
}
