const paths = [
  "M9 9h14v32H9zM26 9h14v32H26zM12 16h4m15 0h4M12 33h4m15 0h4M23 14h3m-3 11h3m-3 11h3",
  "M6 41Q23 29 37 6l6 5Q29 31 11 46zM9 40l6 1M34 12l6 4",
  "M5 42l14-17 5 5L9 46zM19 25L45 4Q45 20 24 30M11 40l2-2",
  "M5 45l18-18M14 29L44 5 25 37l-2-10zM23 27L44 5",
  "M9 47L33 6l4 3L14 47zM27 14L20 9 6 22Q20 21 23 26M29 21l7 5 6-7-9-7",
  "M6 44l23-27 5 4L11 48zM16 10l8-8 22 20-8 9z",
  "M5 45L39 9M28 13L45 4l-8 16 1-10zM9 39L7 31l9-9 1 9 10 1-10 9z",
  "M8 39l21-23 6 6-21 23zM21 10l20 20M7 37l10 10M15 32l8 3m-3-9 8 3m-3-9 8 3",
  "M4 31Q6 10 24 6Q42 9 45 31L44 36H5zM4 30h40M21 6v38h5V6M10 34h2m23 0h2",
  "",
  "M5 45l13-13M9 24l17 17M15 29L38 6l8-2-2 9-23 23zM18 32L42 9",
  "M17 6L4 13l3 14 7-3-2 20h27l-3-20 8 3 3-14-13-7Q26 17 17 6zM14 31h22M14 36h22M14 40h22",
];
function icon(i) {
  return (
    '<svg viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' +
    (i === 9
      ? Array.from(
          { length: 16 },
          (_, j) =>
            '<circle r="6" cx="' +
            (9 + (j % 4) * 10) +
            '" cy="' +
            (9 + Math.floor(j / 4) * 10) +
            '"/>',
        ).join("")
      : '<path d="' + paths[i] + '"/>') +
    "</svg>"
  );
}
