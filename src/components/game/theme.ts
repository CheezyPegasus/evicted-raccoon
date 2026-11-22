export const C = {
  bg: "#292f2c",
  panel: "#333b35",
  cream: "#f3eddf",
  paper: "#e7e0cf",
  ink: "#384940",
  muted: "#aaa99c",
  green: "#9eaf94",
  gold: "#dfbd7b",
  rose: "#cba4b5",
  red: "#d18f80",
  line: "#596052",
};
export const display = "Berkshire Swash";
export const sans = "Alegreya";
export const timeLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
