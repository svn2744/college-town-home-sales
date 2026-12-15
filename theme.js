const themeButton = document.querySelector("#theme");
const isDark = () => document.documentElement.dataset.theme === "dark";
function useTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeButton.setAttribute(
    "aria-label",
    dark ? "Switch to light mode" : "Switch to dark mode",
  );
  themeButton.textContent = dark ? "☀ Light mode" : "☾ Dark mode";
  for (const chart of Object.values(Chart.instances)) chart.update("none");
}
let savedTheme;
try {
  savedTheme = localStorage.getItem("housing-theme");
} catch {
  /* Storage may be disabled. */
}
useTheme(savedTheme === "dark");
themeButton.onclick = () => {
  useTheme(!isDark());
  try {
    localStorage.setItem(
      "housing-theme",
      document.documentElement.dataset.theme,
    );
  } catch {
    /* Keep the session theme. */
  }
};

// Reapply colors on new filtered charts and on existing charts without resetting filters.
Chart.register({
  id: "housingTheme",
  beforeUpdate(chart) {
    const dark = isDark();
    const ink = dark ? "#d8e9f4" : "#354f66";
    const grid = dark ? "#365367" : "#dce6ec";
    const plugins = chart.options.plugins;
    plugins.title.color = ink;
    plugins.legend.labels.color = ink;
    Object.assign(plugins.tooltip, {
      backgroundColor: dark ? "#e1f5f4" : "#102e46",
      titleColor: dark ? "#065c54" : "#9bead9",
      bodyColor: dark ? "#102e46" : "#fff",
    });
    for (const axis of Object.values(chart.scales)) {
      const options = axis.options;
      options.grid.color = grid;
      options.border.color = grid;
      options.title.color = ink;
      if (axis.type !== "category" || !chart.canvas.closest("main"))
        options.ticks.color = ink;
    }
  },
  afterUpdate(chart) {
    const canvas = chart.canvas;
    canvas.setAttribute("role", "img");
    const panel = canvas.closest(".graph");
    canvas.setAttribute(
      "aria-label",
      panel
        ? panel.querySelector("h3").textContent
        : chart.options.plugins.title.text + ". Exact values follow the chart.",
    );
  },
});

// Native selects truncate long campus names. Keep the full choice available on narrow layouts.
function trackChoices() {
  const context = document.createElement("canvas").getContext("2d");
  for (const select of document.querySelectorAll("select")) {
    const note = document.createElement("span");
    note.className = "selection";
    note.setAttribute("aria-hidden", "true");
    select.after(note);
    const refresh = () => {
      const label = select.selectedOptions[0]?.text || "";

      context.font = getComputedStyle(select).font;
      note.textContent =
        context.measureText(label).width > select.clientWidth - 42 ? label : "";
      note.hidden = !note.textContent;
    };
    select.addEventListener("input", refresh);
    select.addEventListener("change", refresh);
    new ResizeObserver(refresh).observe(select);
    for (const button of document.querySelectorAll("#reset,#clear"))
      button.addEventListener("click", refresh);
  }
}
