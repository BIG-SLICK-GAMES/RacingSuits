import { normalizeTransform, toCssTransform } from "../engine/transform-utils.js";

function applyPanelTransform(panelElement, panelConfig) {
  const transform = normalizeTransform(panelConfig?.transform);
  const hasOffset = transform.position.x !== 0 || transform.position.y !== 0;
  if (hasOffset) {
    panelElement.style.position = "relative";
    panelElement.style.left = `${transform.position.x}px`;
    panelElement.style.top = `${transform.position.y}px`;
  }
  panelElement.style.transform = toCssTransform(transform);
}

export function createLeaderboardPanel({ container, config }) {
  const panel = document.createElement("section");
  panel.className = "ui-panel";
  panel.id = config?.id || "leaderboard-panel";

  applyPanelTransform(panel, config);

  if (config?.size?.width > 0) {
    panel.style.width = `${config.size.width}px`;
  }
  if (config?.size?.height > 0) {
    panel.style.height = `${config.size.height}px`;
  }

  const title = document.createElement("h2");
  title.className = "ui-panel__title";
  title.textContent = "Leaderboard";
  panel.appendChild(title);

  const list = document.createElement("ol");
  list.className = "leaderboard-list";
  panel.appendChild(list);

  panel.style.display = config?.visibleByDefault ? "block" : "none";
  container.appendChild(panel);

  return {
    element: panel,
    setVisible(visible) {
      panel.style.display = visible ? "block" : "none";
    },
    setRows(entries, maxVisibleRows) {
      list.replaceChildren();
      const rows = entries.slice(0, maxVisibleRows > 0 ? maxVisibleRows : entries.length);
      if (!rows.length) {
        const empty = document.createElement("li");
        empty.textContent = "No scores submitted yet.";
        list.appendChild(empty);
        return;
      }
      rows.forEach((entry) => {
        const row = document.createElement("li");
        row.textContent = `${entry.playerName} - ${entry.score}`;
        list.appendChild(row);
      });
    },
  };
}
