"use strict";
(() => {
  const paths = {
    file: "M5 3h10l5 5v13H5ZM14 3v6h6M9 13h7m-7 4h5",
    book: "M4 5h3m-3 5h3m-3 5h3M6 3h14v18H6ZM11 7h5",
    search: "M10 17a7 7 0 1 0-.01 0M15 15l6 6",
    share:
      "M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 11l8-5M8 13l8 5",
    pen: "m4 16 12-12 4 4-12 12-5 1ZM13 7l4 4",
    heart: "M12 21C9 18 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-7 10-10 13Z",
    users:
      "M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 20a7 7 0 0 1 14 0M15 5a4 4 0 0 1 0 7m2 2q5 0 5 6",
    plus: "M5 12h14M12 5v14",
    close: "M6 6l12 12M6 18 18 6",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    calendar:
      "M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1",
    route:
      "M8 18H6q-4 0-4-4t4-4h12q4 0 4 4t-4 4h-2M4 4l4 4 4-4M12 21a3 3 0 1 0-.01 0",
    undo: "M3 10h10q8 0 8 9M9 4l-6 6 6 6",
    pin: "M12 22s-8-8-8-13a8 8 0 1 1 16 0c0 5-8 13-8 13ZM12 12a3 3 0 1 1 .01 0",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    out: "M6 18 18 6H8m10 0v10",
    copy: "M3 15V3h12M9 9h12v12H9Z",
    down: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
    printer: "M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6Z",
  };
  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 24 24");
    const shape = document.createElementNS(svg.namespaceURI, "path");
    shape.setAttribute("d", paths[name]);
    svg.append(shape);
    return svg;
  }
  // Static illustrated stamps for each destination. Only internal constants form the SVG.
  const stamps = {
    haeundae: [
      "#b5dcde",
      "#fbe9cb",
      '<path d="M6 54V30h10v24m3 0V18h9v36m3 0V11h9v43m3 0V26h7v28m9-2 12-20v20Z" fill="#266578"/><path d="M33 15v32M22 23V45M9 34v14" stroke="#d2eee0" stroke-width="3"/>',
    ],
    gwangalli: [
      "#f7b797",
      "#ffe5b9",
      '<path d="M2 47h85M20 22v34m48-40v40" stroke="#44416b" stroke-width="4"/><path d="M0 40q12 0 20-18Q44 68 68 16q10 21 24 18" fill="none" stroke="#44416b" stroke-width="2"/><path d="M28 35v12m9-6v6m12-5v5m10-14v14" stroke="#44416b"/>',
    ],
    songjeong: [
      "#99d9d2",
      "#ffedbe",
      '<path d="M0 60q24-44 55-20 12 9 5 15Q37 46 34 67" fill="#0f818a"/><ellipse cx="52" cy="42" rx="7" ry="31" fill="#f26039" transform="rotate(29 52 42)"/><path d="M42 60l21-38" stroke="#ffe8b0" stroke-width="2"/>',
    ],
    songdo: [
      "#a7cfdf",
      "#fff0bd",
      '<path d="M-3 34 100 5M36 24v12" fill="none" stroke="#173c4c" stroke-width="2"/><rect x="17" y="32" width="37" height="23" rx="5" fill="#db5032"/><path d="M21 38h29" stroke="#fff5d3" stroke-width="7"/>',
    ],
    "dadaepo-west": [
      "#e9a7a6",
      "#ffb351",
      '<circle cx="44" cy="45" r="24" fill="#fff5bb"/><path d="M0 56Q18 35 33 47L50 55 67 43 90 48V62H0Z" fill="#aa5a68"/>',
    ],
    "dadaepo-east": [
      "#fed19b",
      "#fff6d6",
      '<path d="M0 51 34 32 56 43 89 32v36H0" fill="#428674"/><path d="M23 35h32v8H23ZM20 47h40v4H20Z" fill="#8d4427"/><path d="M26 36v24m26-24v24" stroke="#71362a" stroke-width="3"/>',
    ],
    ilgwang: [
      "#f4dca1",
      "#ee7040",
      '<path d="M0 42 25 12 47 39 60 29 89 51v9H0" fill="#609d76"/><path d="M30 53h34L55 60H34Z" fill="#a33727"/><path d="M43 50 57 29v21Z" fill="#fffbe6"/>',
    ],
    imrang: [
      "#bed6ba",
      "#ffe2a4",
      '<path d="M18 60V28m16 29V18M49 60V33" stroke="#634536" stroke-width="5"/><path d="M2 42 17 15l15 27H2M16 37 34 6l17 31Zm20 5 13-21 12 21Z" fill="#07564e"/>',
    ],
  };
  function stamp(site) {
    const [sky, sun, shape] = stamps[site.id];
    const el = document.createElement("span");
    el.className = "stamp";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<svg viewBox="0 0 88 82" preserveAspectRatio="xMidYMid slice"><rect width="88" height="82" fill="' +
      sky +
      '"/><circle cx="66" cy="19" r="11" fill="' +
      sun +
      '"/>' +
      shape +
      '<path d="M0 55q12-5 21-2t30 1 37-2V82H0Z" fill="#076f73"/><path d="M0 65q23-5 50 0t49-1v20H0Z" fill="#0a514e"/><path d="M8 63h15m12-3h34M20 73h22m22-3h12" stroke="#f9f2ca" stroke-width="2" fill="none"/></svg>';
    return el;
  }
  Object.assign(Bada, { icon, stamp });
})();
