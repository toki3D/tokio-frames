// Five bold logo marks for TOKIO FRAMES, each drawn on a 64x64 grid and centred on 32,32.
// Solid gold shapes with the letter cut out (even-odd), so each one reads as a single strong shape.
window.TF_MARKS = (() => {
  const holes = (xs, ys, w, h) => xs.map(x => ys.map(y => "M" + x + " " + y + "h" + w + "v" + h + "h-" + w + "Z").join("")).join("");
  // T: crossbar 6-38 with a 45° cut on the left that runs into the stem; stem 15-24 cut at the foot.
  // F: stem 29-38, top bar to 58, middle arm to 53, every free end cut at 45°. Both span y 10-56.
  const T = "M6 10H38V19H24V47L15 56V19Z", F = "M29 10H58L49 19H38V28H53L44 37H38V47L29 56Z";
  const SQ ='<path class="b" pathLength="1" d="M6 18V6H18"/><path class="b" pathLength="1" d="M46 6H58V18"/><path class="b" pathLength="1" d="M58 46V58H46"/><path class="b" pathLength="1" d="M18 58H6V46"/>';
  const svg = (cls, body) => '<svg class="tf-mark pop ' + cls + '" viewBox="0 0 64 64" aria-hidden="true">' + body + "</svg>";
  return {
    1: { name: "Rising Sun", why: "A gold sun with the T cut out. A nod to Tokio and Tokyo, and it reads from far away.",
      svg: svg("m-sun", '<path class="s" fill-rule="evenodd" d="M2 32a30 30 0 1 0 60 0a30 30 0 1 0-60 0ZM17 16H47V24H36V48H28V24H17Z"/>') },
    2: { name: "Clapper", why: "A film clapperboard with the T in the board. Says film instantly, and the top snaps shut when it loads.",
      svg: svg("m-clap", '<g transform="rotate(-10 6 20)"><g class="arm"><path class="s" d="M6 10H17L13 19H6ZM21 10H32L28 19H17ZM36 10H47L43 19H32ZM51 10H58V19H47Z"/></g></g>' +
        '<path class="s" fill-rule="evenodd" d="M10 24H54A4 4 0 0 1 58 28V54A4 4 0 0 1 54 58H10A4 4 0 0 1 6 54V28A4 4 0 0 1 10 24ZM20 31H44V37H35V51H29V37H20Z"/>') },
    3: { name: "TF Monogram", why: "T and F joined by one top bar. Just your initials, no box, very bold.",
      svg: svg("m-tf", '<path class="s" d="M6 10H58V19H45V31H56V39H45V54H36V19H25V54H16V19H6Z"/>') },
    4: { name: "Viewfinder", why: "Camera corner marks around a solid T. Like the T is in focus, framed for a shot.",
      svg: svg("m-view", '<path class="b" pathLength="1" d="M4 18V4H18"/><path class="b" pathLength="1" d="M46 4H60V18"/><path class="b" pathLength="1" d="M60 46V60H46"/><path class="b" pathLength="1" d="M18 60H4V46"/>' +
        '<path class="s" d="M18 18H46V26H36V46H28V26H18Z"/>') },
    5: { name: "Film Strip", why: "One solid frame of film with sprocket holes and the T cut out. The bold version of the old logo.",
      svg: svg("m-strip", '<path class="s" fill-rule="evenodd" d="M16 2H48A6 6 0 0 1 54 8V56A6 6 0 0 1 48 62H16A6 6 0 0 1 10 56V8A6 6 0 0 1 16 2Z' +
        holes([14, 45], [5.5, 17.5, 29.5, 41.5, 53.5], 5, 5) + 'M23 20H41V26H35V44H29V26H23Z"/>') },

    // Viewfinder family, line style: one even stroke weight, corners draw first, then the letter.
    6: { name: "Focus", why: "Square viewfinder corners and a single-line T. The cleanest of the five.",
      svg: lineMark(SQ, '<path class="b b2" pathLength="1" d="M22 21H42"/><path class="b b3" pathLength="1" d="M32 21V43"/>') },
    7: { name: "Outline", why: "The T drawn as a hollow outline, like a sign in neon tube. More weight, still all line.",
      svg: lineMark(SQ, '<path class="b b2" pathLength="1" d="M20 18H44V26H36V46H28V26H20Z"/>') },
    8: { name: "Lens", why: "A round lens ring inside the corners with the T in focus. Reads as a camera right away.",
      svg: lineMark(SQ, '<path class="b b2" pathLength="1" d="M17 32a15 15 0 1 0 30 0a15 15 0 1 0-30 0"/><path class="b b3" pathLength="1" d="M25 26H39"/><path class="b b3" pathLength="1" d="M32 26V38"/>') },
    9: { name: "TF Line", why: "Your initials T and F in single lines, joined by one top bar, framed by the corners.",
      svg: lineMark(SQ, '<path class="b b2" pathLength="1" d="M17 21H47"/><path class="b b3" pathLength="1" d="M24.5 21V43"/><path class="b b3" pathLength="1" d="M37 21V43"/><path class="b b3" pathLength="1" d="M37 31H45"/>') },
    10: { name: "Widescreen", why: "A wide cinema frame, like a movie screen, with the T in the middle. Feels most like film.",
      svg: lineMark('<path class="b" pathLength="1" d="M6 24V14H16"/><path class="b" pathLength="1" d="M48 14H58V24"/><path class="b" pathLength="1" d="M58 40V50H48"/><path class="b" pathLength="1" d="M16 50H6V40"/>',
        '<path class="b b2" pathLength="1" d="M23 22H41"/><path class="b b3" pathLength="1" d="M32 22V42"/>') },
    // Slanted interlocking TF (from the reference): every stroke end is cut at 45 degrees,
    // the T's crossbar runs over the top of the F's stem, and a thin gap separates the two letters.
    11: { name: "Interlock", why: "Closest to your reference. TF drawn as an outline band with 45° cut ends, the T laid over the F.",
      svg: '<svg class="tf-mark ln ol" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(0 -1)"><path class="b" pathLength="1" d="' + F + '"/><path class="bg" d="' + T + '"/><path class="b b2" pathLength="1" d="' + T + '"/></g></svg>' },
    12: { name: "Solid Slant", why: "The same interlock filled solid gold. The strongest and simplest, still clear as a tiny icon.",
      svg: '<svg class="tf-mark slide" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(0 -1)"><g class="pf"><path class="s" d="' + F + '"/></g><g class="pt"><path class="s gap" d="' + T + '"/></g></g></svg>' },
    13: { name: "Italic Speed", why: "Solid TF leaning forward, so it feels fast and in motion, like a film running.",
      svg: '<svg class="tf-mark slide" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(32 32) skewX(-12) translate(-32 -33)"><g class="pf"><path class="s" d="' + F + '"/></g><g class="pt"><path class="s gap" d="' + T + '"/></g></g></svg>' },
    14: { name: "Inline Groove", why: "Solid gold with a thin line cut down the middle of every stroke, like the groove in your reference.",
      svg: '<svg class="tf-mark slide" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(0 -1)"><g class="pf"><path class="s" d="' + F + '"/><path class="gr" d="M33.5 14.5H50M33.5 14.5V48M33.5 32.5H45"/></g>' +
        '<g class="pt"><path class="s gap" d="' + T + '"/><path class="gr" d="M13 14.5H34M19.5 14.5V48"/></g></g></svg>' },
    15: { name: "Gold Bevel", why: "A 3D version: each letter has a darker gold side, like the metal look in your reference.",
      // .sd = darker gold side, .ko = knockout gap behind the T, .glint = light streak clipped to the gold faces
      svg: '<svg class="tf-mark slide bevel" viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="tfFace"><path d="' + F + '"/><path d="' + T + '"/></clipPath>' +
        '<linearGradient id="tfGlint"><stop offset="0" stop-color="#FFF6DC" stop-opacity="0"/><stop offset=".5" stop-color="#FFFBEF" stop-opacity="1"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></linearGradient></defs>' +
        '<g transform="translate(-1.25 -2.25)"><g class="pf"><path class="sd" d="' + F + '" transform="translate(2.5 2.5)"/><path class="s" d="' + F + '"/></g>' +
        '<g class="pt"><path class="ko" d="' + T + '"/><path class="ko k2" d="' + T + '" transform="translate(1.25 1.25)"/><path class="ko k3" d="' + T + '" transform="translate(2.5 2.5)"/>' +
        '<path class="sd" d="' + T + '" transform="translate(2.5 2.5)"/><path class="s" d="' + T + '"/></g>' +
        '<g clip-path="url(#tfFace)"><g class="glint"><rect x="-30" y="-4" width="17" height="72" fill="url(#tfGlint)" transform="skewX(-25)"/><rect x="-42" y="-4" width="6" height="72" fill="url(#tfGlint)" opacity=".7" transform="skewX(-25)"/></g></g></g></svg>' }
  };
  function lineMark(frame, inner) { return '<svg class="tf-mark ln" viewBox="0 0 64 64" aria-hidden="true">' + frame + inner + "</svg>"; }
})();
