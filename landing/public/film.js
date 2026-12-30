/* The story on the home page. A machine draws horses, and people with phones give it their taste.

   t is the time of the film. It runs from -0.45, when the pen touches the paper, to 11.7, the crowd in the square.
   The scroll chooses a moment and the film plays to it by itself. A number next to a t is a moment of the story.

   The big pictures are drawn with WebGL. The phone, the finger, the label and the words are HTML.
   Without WebGL, or with reduced motion, the page shows still pictures: that is the class flat on html. */

/* A link to a far part of the page jumps there, it does not scroll through the whole film. */
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  const target = link && document.getElementById(link.hash.slice(1));
  if (!target || event.defaultPrevented) return;
  if (Math.abs(target.getBoundingClientRect().top) < innerHeight * 2.2) return;

  const { style } = document.documentElement;
  style.scrollBehavior = 'auto';
  setTimeout(() => {
    target.scrollIntoView(); // once more, because the header has changed its height
    style.scrollBehavior = '';
  }, 140);
});

(() => {
  const root = document.documentElement;
  const film = document.querySelector('[data-film]');
  const stage = film.querySelector('[data-film-stage]');
  const fold = film.querySelector('[data-film-fold]'); // as high as a phone's screen while the browser bars are shown
  const canvas = film.querySelector('[data-film-canvas]');
  const hand = film.querySelector('[data-film-hand]');
  const screen = film.querySelector('[data-film-screen]');
  const finger = film.querySelector('[data-film-finger]');
  const label = film.querySelector('[data-film-fly]');
  const words = [...film.querySelectorAll('[data-beat]')];

  const showStills = () => root.classList.add('flat');
  const isOver = () => root.classList.contains('flat');
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hugeText = parseFloat(getComputedStyle(root).fontSize) > 22; // needs more room than the film has
  if (lessMotion || hugeText) return showStills();
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return showStills();

  /* ---------- the story ---------- */

  const START = -0.45;

  // The moments where the picture is complete. The film rests there, and only moves a little with the scroll.
  const STOPS = [
    [0.95, 1], // the machine has drawn a horse
    [2.1, 2.15], // a hall full of machines
    [3.1, 3.4], // some horses are ugly
    [4.5, 5], // people play on their phones
    [6.5, 6.52], // she needs a card in her game
    [6.86, 7], // the game shows a video ad
    [7.8, 7.86], // she taps the better horse instead
    [8.62, 8.7], // she has her card, her label has left the phone
    [10.34, 10.4], // the machine has drawn a better horse
    [11.5, 11.7], // the crowd in the square
  ];
  const STEP = matchMedia('(pointer: coarse)').matches ? 1.25 : 0.75; // screens of scroll per stop, more for swipes
  const LENGTH = STOPS.length * STEP; // screens of scroll for the film. The height of .film in home.css is one more

  // When each text appears. The next one replaces it.
  const WORDS_START = [START, 1.36, 2.7, 3.86, 5.62, 7.1, 8.06, 9.02, 10.58];

  /* ---------- colours ---------- */

  const rgb = (...channels) => channels.map((channel) => channel / 255);
  const WHITE = rgb(255, 255, 255);
  const PAPER = rgb(242, 242, 238);
  const BLUE = rgb(51, 72, 255);
  const NAVY = rgb(31, 44, 196);
  const DEEP = rgb(11, 24, 121);
  const NIGHT = rgb(8, 16, 92);

  // The pictures are black on white. They get these colours when they are drawn. Large black areas get the dark one.
  const ON_PAPER = { paper: PAPER, ink: BLUE, dark: NAVY };
  const ON_BLUE = { paper: BLUE, ink: DEEP, dark: NIGHT };

  /* ---------- pictures and places in them. A box is [x, y, width, height] ---------- */

  const CUT_OUTS = ['machine', 'arm-upper', 'arm-fore']; // pictures with a transparent background

  // The machine, in pixels of its own drawing. Left of CABINET_LEFT is the table, right of it the cabinet with the arm.
  const MACHINE = [436, 20, 748, 724];
  const CABINET_LEFT = 859;
  const SHOULDER = [903, 233];
  const PEN_REST = [652, 361];
  const LABEL = [50, 15.5, 515, -1.6, 39, 311, 0, 0, 1]; // her label on the board, a small leaning sheet (a matrix)

  // The arm, in pixels of the larger drawing it was cut from.
  const ARM_SCALE = 0.342;
  const ARM = {
    shoulder: [1040, 337],
    elbow: [631, 144],
    pen: [210, 701],
    upperBox: [640, 116, 495, 353],
    foreBox: [207, 103, 476, 602],
  };

  // The horses the machine draws: the box on the board, and the way of the pen in parts of that box.
  const HORSE_LEAN = 0.1;
  const FIRST_HORSE = {
    picture: 'r-trot',
    box: [569, 320, 186, 120.4],
    // prettier-ignore
    path: [
      [.02, .3], [.06, .16], [.1, .06], [.16, .08], [.24, .12], [.32, .22], [.42, .29], [.55, .29], [.64, .28],
      [.74, .32], [.84, .38], [.96, .5], [.84, .42], [.75, .4], [.76, .58], [.82, .74], [.9, .97], [.82, .78],
      [.72, .64], [.63, .6], [.64, .78], [.52, .96], [.62, .74], [.58, .56], [.44, .62], [.34, .62], [.35, .8],
      [.46, .96], [.34, .76], [.28, .6], [.16, .75], [.05, .96], [.2, .68], [.22, .46], [.3, .36], [.5, .46],
      [.66, .44],
    ],
  };
  const BETTER_HORSE = {
    picture: 'r-arab',
    box: [592, 309, 172, 131],
    // prettier-ignore
    path: [
      [.02, .27], [.06, .14], [.11, .04], [.18, .06], [.26, .14], [.34, .24], [.44, .3], [.56, .28], [.68, .27],
      [.78, .3], [.86, .28], [.94, .4], [.99, .66], [.94, .6], [.84, .4], [.82, .6], [.86, .97], [.78, .72],
      [.68, .62], [.7, .74], [.59, .95], [.66, .72], [.6, .56], [.5, .58], [.4, .58], [.38, .96], [.35, .66],
      [.27, .62], [.2, .74], [.14, .94], [.24, .56], [.24, .38], [.4, .42], [.6, .42], [.76, .44],
    ],
  };

  // The hall and the square are drawn on fields of the same size.
  const FIELD_WIDTH = 1344;
  const FIELD_HEIGHT = 756;

  // The machine from the start is also drawn in the picture of the hall. The matrices say where its cabinet and its
  // table stand there.
  const HALL = [0, 0, FIELD_WIDTH, FIELD_HEIGHT];
  const HALL_CABINET = [0.68872, 0.00182, 481.269, 0.00287, 0.67947, 219.708, 0, 0, 1];
  const HALL_TABLE = [0.268051, -0.030095, 620.6439, -0.117798, 0.52186, 279.7553, -0.00024252, -0.00003951, 1];

  const SQUARE = [15, 0, 1314, 743];
  const SQUARE_MACHINE = [0.27, 0, 639.3, 0, 0.27, 349.09, 0, 0, 1]; // it stands on the stone steps

  // The drawings on the line: the slot from left to right, and the tilt. The camera goes into the middle one, so that
  // one comes last and lies on top.
  const MIDDLE = 3;
  const SHEETS = [
    { picture: 'w-hump', slot: 0, tilt: -0.0204 },
    { picture: 'w-neck', slot: 1, tilt: 0.0136 },
    { picture: 'r-trot', slot: 2, tilt: -0.0085 },
    { picture: 'r-pony', slot: 4, tilt: -0.0119 },
    { picture: 'w-short', slot: 5, tilt: 0.0187 },
    { picture: 'w-legs', slot: 6, tilt: -0.0153 },
    { picture: 'w-legs', slot: MIDDLE, tilt: 0.0153 },
  ];

  // The people from left to right. A standing person has a height of about 1, gap is the space to the next one.
  const PEOPLE = [
    { picture: 'p-oldman', size: [671, 1479], height: 1.03, gap: 0.17 },
    { picture: 'p-cook', size: [709, 1451], height: 1.05, gap: 0.14 },
    { picture: 'p-grandma', size: [1000, 1390], height: 0.84, gap: 0.16 },
    { picture: 'p-sailor', size: [955, 1396], height: 0.86, gap: 0.2 },
    { picture: 'p-woman', size: [1170, 1664], height: 0.86, gap: 0 },
  ];
  let rowWidth = 0;
  for (const person of PEOPLE) {
    person.width = (person.height * person.size[0]) / person.size[1];
    person.x = rowWidth;
    rowWidth += person.width + person.gap;
  }
  const PLAYER = PEOPLE.at(-1);

  // The hand with the phone: the width of the picture, and the box of the phone's screen in it.
  const HAND_WIDTH = 1350;
  const HAND_SCREEN = [408.8, 46.2, 672, 1473.6];

  // In the order of the story, so the first scenes are ready first.
  const PICTURES = [
    ...CUT_OUTS,
    'r-trot',
    'workshop',
    'w-hump',
    'w-legs',
    'w-neck',
    'w-short',
    'r-pony',
    ...PEOPLE.map((person) => person.picture),
    'r-arab',
    'square',
  ];

  /* ---------- little maths ---------- */

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const mix = (a, b, share) => a + (b - a) * share;
  const mixAll = (a, b, share) => a.map((value, i) => mix(value, b[i], share));

  // How far time is between two moments, from 0 to 1. smooth starts and ends softly, arrive only ends softly.
  const steady = (time, from, to) => clamp((time - from) / (to - from));
  const smooth = (time, from, to) => {
    const x = steady(time, from, to);
    return x * x * x * (x * (x * 6 - 15) + 10);
  };
  const arrive = (time, from, to) => 1 - (1 - steady(time, from, to)) ** 3;

  const distance = (from, to) => Math.hypot(to[0] - from[0], to[1] - from[1]);
  const angle = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]);

  /* A matrix is nine numbers, row by row. It moves points from a drawing to the screen.
     Every picture is a square with sides of 1, and box puts it in its place. */
  const box = (x, y, width, height) => [width, 0, x, 0, height, y, 0, 0, 1];
  const turn = (radians, x, y) => {
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return [cos, -sin, x, sin, cos, y, 0, 0, 1];
  };
  const multiply = (a, b) =>
    a.map((_, i) => {
      const column = i % 3;
      const row = i - column;
      return a[row] * b[column] + a[row + 1] * b[column + 3] + a[row + 2] * b[column + 6];
    });
  const movePoint = (matrix, [x, y]) => {
    const [a, b, c, d, e, f, g, h, i] = matrix;
    const depth = g * x + h * y + i;
    return [(a * x + b * y + c) / depth, (d * x + e * y + f) / depth];
  };

  // A camera is a matrix too. This one shows a point of the drawing at a place on the screen.
  const camera = (scale, point, place) => box(place[0] - point[0] * scale, place[1] - point[1] * scale, scale, scale);

  // The camera on the way between two others. It zooms at an even speed.
  const travel = (from, to, share) => {
    const scale = from[0] * (to[0] / from[0]) ** share;
    return mixAll(from, to, (scale - from[0]) / (to[0] - from[0]));
  };

  // The camera for a large picture with a small machine in it, so that this machine looks as it does in view.
  const cameraAround = (view, machine) => camera(view[0] / machine[0], [machine[2], machine[5]], [view[2], view[5]]);

  /* ---------- drawing with WebGL ---------- */

  const VERTEX_SHADER = `#version 300 es
    layout(location = 0) in vec2 corner;
    uniform mat3 matrix;
    uniform vec2 stage, part;
    out vec2 inPicture, inBox;

    void main() {
      vec3 place = vec3(corner, 1.) * matrix; // in this order, because the matrix comes row by row
      inBox = corner;
      inPicture = vec2(mix(part.x, part.y, corner.x), corner.y);
      gl_Position = vec4(place.x / stage.x * 2. - place.z, place.z - place.y / stage.y * 2., 0., place.z);
    }`;

  const FRAGMENT_SHADER = `#version 300 es
    precision highp float;
    in vec2 inPicture, inBox;
    uniform sampler2D picture, mask;
    uniform vec3 paper, ink, dark;
    uniform float opacity, strength, topFade, canvasHeight;
    uniform vec2 screenFade;
    uniform bool onPaper, masked;
    out vec4 result;

    void main() {
      vec4 pixel = texture(picture, inPicture);
      float black = clamp((1. - pixel.r - .03) / .95, 0., 1.) * strength;
      if (topFade > 0.) black *= smoothstep(0., topFade, inPicture.y);
      if (screenFade.y > 0.) black *= smoothstep(screenFade.x, screenFade.y, canvasHeight - gl_FragCoord.y);
      if (masked) black *= texture(mask, inBox).r;

      // a blurred copy of the picture tells where the large black areas are
      float blackAround = 1. - texture(picture, inPicture, 3.5).r;
      vec3 inkHere = mix(ink, dark, smoothstep(.55, .9, blackAround));

      vec2 toEdge = min(inBox, 1. - inBox) / fwidth(inBox);
      float sheet = clamp(min(toEdge.x, toEdge.y) + .5, 0., 1.);

      vec3 color = onPaper ? mix(paper, inkHere, black) : inkHere;
      float alpha = pixel.a * (onPaper ? sheet : black) * opacity;
      result = vec4(color * alpha, alpha);
    }`;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return showStills();
  gl.useProgram(program);

  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i);
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  // the four corners of the square
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const sharpAtAngles = gl.getExtension('EXT_texture_filter_anisotropic');

  const textures = {};
  const upload = (name, source, { alpha = false, mipmaps = true } = {}) => {
    const texture = textures[name]?.texture ?? gl.createTexture();
    textures[name] = { texture, ratio: source.width / source.height };
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const [stored, format] = alpha ? [gl.RGBA, gl.RGBA] : [gl.R8, gl.RED];
    gl.texImage2D(gl.TEXTURE_2D, 0, stored, format, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (!mipmaps) return;
    gl.generateMipmap(gl.TEXTURE_2D);
    if (sharpAtAngles) gl.texParameterf(gl.TEXTURE_2D, sharpAtAngles.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  };

  let palette = ON_PAPER; // the colours of the scene

  /* Draws a picture. The options:
     opacity     of everything
     strength    of the ink
     onPaper     true: a sheet of paper with ink on it, false: only the ink
     colours     other colours than the scene has
     part        only this part of the picture, from left to right
     topFade     the upper end of the picture fades out, in parts of its height
     screenFade  the ink starts between these two heights of the stage, 0 is the top
     masked      only where the pen has been */
  const draw = (name, matrix, options = {}) => {
    const { opacity = 1, strength = 1, onPaper = false, colours = palette } = options;
    const { part = [0, 1], topFade = 0, screenFade = [0, 0], masked = false } = options;
    if (!textures[name] || opacity <= 0.003) return;
    gl.bindTexture(gl.TEXTURE_2D, textures[name].texture);
    gl.uniformMatrix3fv(uniforms.matrix, false, matrix);
    gl.uniform2fv(uniforms.part, part);
    gl.uniform3fv(uniforms.paper, colours.paper);
    gl.uniform3fv(uniforms.ink, colours.ink);
    gl.uniform3fv(uniforms.dark, colours.dark);
    gl.uniform1f(uniforms.opacity, opacity);
    gl.uniform1f(uniforms.strength, strength);
    gl.uniform1f(uniforms.topFade, topFade);
    gl.uniform2f(uniforms.screenFade, ...screenFade.map((height) => height * stageH * density));
    gl.uniform1i(uniforms.onPaper, onPaper);
    gl.uniform1i(uniforms.masked, masked);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // Fills a box with one colour.
  upload('black', new ImageData(1, 1));
  const fill = (matrix, colour, { opacity = 1, smoothEdges = false } = {}) =>
    draw('black', matrix, { opacity, onPaper: smoothEdges, colours: { paper: colour, ink: colour, dark: colour } });

  const newCanvas = (width, height) =>
    Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');

  /* ---------- the drawing machine ---------- */

  for (const horse of [FIRST_HORSE, BETTER_HORSE]) {
    const [x, y, width, height] = horse.box;
    horse.matrix = [width, HORSE_LEAN * height, x - (HORSE_LEAN * height) / 2, 0, height, y, 0, 0, 1];
    let length = 0;
    horse.lengths = horse.path.map((point, i) => {
      const before = horse.path[i - 1] ?? point;
      length += Math.hypot((point[0] - before[0]) * width, (point[1] - before[1]) * height);
      return length;
    });
  }

  // Where the pen is when this share of the horse is drawn, and which point of the path comes next.
  const penOn = ({ path, lengths }, drawn) => {
    const length = lengths.at(-1) * drawn;
    const next = lengths.findIndex((end, i) => i > 0 && end >= length);
    const share = (length - lengths[next - 1]) / (lengths[next] - lengths[next - 1]);
    return { next, point: mixAll(path[next - 1], path[next], share) };
  };

  // The mask is white where the pen has been. It stays in the second texture slot.
  const mask = newCanvas(352, 260);
  mask.strokeStyle = '#fff';
  mask.lineWidth = 52.8;
  mask.lineCap = mask.lineJoin = 'round';
  upload('mask', mask.canvas, { mipmaps: false });
  gl.uniform1i(uniforms.mask, 1);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, textures.mask.texture);
  gl.activeTexture(gl.TEXTURE0);

  let maskShows = '';
  const paintMask = (horse, drawn) => {
    const wanted = horse.picture + drawn.toFixed(4);
    if (wanted === maskShows) return;
    maskShows = wanted;
    const { width, height } = mask.canvas;
    mask.fillStyle = '#000';
    mask.fillRect(0, 0, width, height);

    const pen = penOn(horse, drawn);
    const onMask = ([x, y]) => [x * width, y * height];
    mask.filter = 'blur(3px)';
    mask.beginPath();
    mask.moveTo(...onMask(horse.path[0]));
    for (const point of [...horse.path.slice(1, pen.next), pen.point]) mask.lineTo(...onMask(point));
    mask.stroke();
    mask.filter = 'none';

    // at the end the small places appear that the pen has missed
    mask.globalAlpha = steady(drawn, 0.93, 1);
    mask.fillStyle = '#fff';
    mask.fillRect(0, 0, width, height);
    mask.globalAlpha = 1;
    upload('mask', mask.canvas, { mipmaps: false });
  };

  // Her label, pinned on the board: a white sheet with a blue line around it, the pony and a tick.
  const drawLabel = (table) => {
    const sheet = multiply(table, LABEL);
    const size = table[0] / closeUp[0]; // 1 when the camera is close
    const line = (1 + 0.4 * Math.min(1, size)) / sheet[0]; // a little more than one pixel
    const lineBox = box(-line, -1.25 * line, 1 + 2 * line, 1 + 2.5 * line);
    fill(multiply(sheet, lineBox), BLUE, { opacity: steady(size, 0.5, 0.85) });
    fill(sheet, WHITE, { smoothEdges: true });
    draw('r-pony', multiply(sheet, box(0.06, 0.085, 0.88, 0.83)));
    draw('tick', multiply(sheet, box(0.74, -0.16, 0.36, (0.36 * LABEL[0]) / LABEL[4])), {
      onPaper: true,
      colours: { paper: WHITE, ink: BLUE, dark: BLUE },
    });
  };

  // The arm turns in the shoulder and in the elbow, so that its pen reaches the given point.
  const UPPER_LENGTH = distance(ARM.shoulder, ARM.elbow) * ARM_SCALE;
  const FORE_LENGTH = distance(ARM.elbow, ARM.pen) * ARM_SCALE;
  const drawArm = (cabinet, pen, opacity) => {
    const reach = Math.min(distance(SHOULDER, pen), UPPER_LENGTH + FORE_LENGTH - 0.01);
    const bend = Math.acos((UPPER_LENGTH ** 2 + reach ** 2 - FORE_LENGTH ** 2) / (2 * UPPER_LENGTH * reach));
    const upperAngle = angle(SHOULDER, pen) + bend;
    const elbow = [
      SHOULDER[0] + UPPER_LENGTH * Math.cos(upperAngle),
      SHOULDER[1] + UPPER_LENGTH * Math.sin(upperAngle),
    ];

    const drawPart = (name, [x, y, width, height], joint, place, radians) => {
      const aroundJoint = [x - joint[0], y - joint[1], width, height].map((value) => value * ARM_SCALE);
      const matrix = multiply(cabinet, multiply(turn(radians, ...place), box(...aroundJoint)));
      draw(name, matrix, { opacity, onPaper: true });
    };
    drawPart('arm-upper', ARM.upperBox, ARM.shoulder, SHOULDER, upperAngle - angle(ARM.shoulder, ARM.elbow));
    drawPart('arm-fore', ARM.foreBox, ARM.elbow, elbow, angle(elbow, pen) - angle(ARM.elbow, ARM.pen));
  };

  /* cabinet and table are matrices from the machine's own drawing to the screen. drawn is the finished share of the
     horse. rest goes from 0 to 1 while the arm moves away from the horse. */
  const drawMachine = ({ cabinet, table, horse, drawn, rest, opacity = 1, hasLabel = false }) => {
    const [x, y, width, height] = MACHINE;
    const tableWidth = CABINET_LEFT - x;
    const cut = tableWidth / width;
    const cabinetBox = box(CABINET_LEFT, y, width - tableWidth, height);
    draw('machine', multiply(cabinet, cabinetBox), { opacity, onPaper: true, part: [cut, 1] });
    draw('machine', multiply(table, box(x, y, tableWidth, height)), { opacity, onPaper: true, part: [0, cut] });
    if (hasLabel) drawLabel(table);

    if (drawn > 0) {
      paintMask(horse, drawn);
      draw(horse.picture, multiply(table, horse.matrix), { opacity, masked: true });
    }

    // the table can lean, so the pen point goes over the screen to the drawing of the cabinet
    const penOnTable = mixAll(movePoint(horse.matrix, penOn(horse, drawn).point), PEN_REST, rest);
    const [penX, penY] = movePoint(table, penOnTable);
    drawArm(cabinet, [(penX - cabinet[2]) / cabinet[0], (penY - cabinet[5]) / cabinet[4]], opacity);
  };

  /* ---------- sizes that depend on the window ---------- */

  let stageW = 0;
  let stageH = 0;
  let foldH = 0;
  let density = 1; // canvas pixels for one pixel of the page
  let tall = false; // a phone or a tablet held upright
  let low = false; // a phone on its side
  let closeUp; // the camera at the drawing table
  let phone; // the screen of the phone in the hand: x is its middle, scale belongs to the picture of the hand

  const measure = () => {
    stageW = stage.clientWidth;
    stageH = stage.clientHeight;
    foldH = fold.offsetHeight;
    tall = stageW < stageH;
    low = !tall && stageH < 560;
    film.style.height = `${(LENGTH + 1) * stageH}px`;

    density = Math.min(devicePixelRatio, 2, Math.sqrt(5.2e6 / (stageW * stageH)));
    canvas.width = Math.round(stageW * density);
    canvas.height = Math.round(stageH * density);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.stage, stageW, stageH);
    gl.uniform1f(uniforms.canvasHeight, canvas.height);

    const bottom = (element) => element.offsetTop + element.offsetHeight;

    // The board is 395 x 340. In a wide window the table and the wheels of the machine fill the space below the words.
    if (tall) {
      const scale = Math.min((0.92 * stageW) / 395, (0.52 * stageH) / 340);
      closeUp = camera(scale, [655, 340], [stageW * 0.5, stageH * 0.67]);
    } else {
      const scale = Math.min((0.5 * stageW) / 395, (0.74 * stageH) / 340);
      const boardY = Math.max(stageH * 0.59, bottom(words[7]) + 18 + 58 * scale);
      closeUp = low
        ? camera(scale, [655, 340], [stageW * 0.685, stageH * 0.56])
        : camera(scale, [790, 340], [stageW * 0.64, boardY]);
    }

    // The phone stands below the words in a tall window, and next to them in a wide one.
    let top = foldH * 0.125;
    let height = Math.min(foldH * 0.8, stageW * 0.46);
    if (tall) {
      top = Math.max(foldH * 0.335, Math.max(...words.slice(4, 7).map(bottom)) + 22);
      height = Math.min(foldH * 0.6, stageW * 1.35, foldH * 0.975 - top);
    } else if (low) {
      top = 76;
      height = foldH - 92;
    }
    const scale = height / HAND_SCREEN[3];
    phone = { x: stageW * (tall ? 0.47 : 0.69), top, width: HAND_SCREEN[2] * scale, height, scale };
  };

  /* ---------- the scenes ---------- */

  let t = START;
  let goal = START; // the moment the scroll asks for
  let speed = 0; // of t, in one millisecond

  /* 1. The machine draws a horse. Then the camera moves back, and the machine is one of many in a hall. */
  const hallScene = () => {
    const back = smooth(t, 1, 2.05);
    const calm = smooth(t, 2.35, 2.9); // the hall gets paler behind the line of drawings

    // a tall window first shows the whole machine, then the camera goes to the table
    let start = closeUp;
    if (tall) {
      const whole = camera((0.95 * stageW) / MACHINE[2], [810, 382], [stageW * 0.5, stageH * 0.63]);
      start = travel(whole, closeUp, smooth(t, 0.04, 0.42));
    }

    let end;
    if (tall) {
      const scale = Math.max((0.71 * stageH) / FIELD_HEIGHT, 0.9);
      end = camera(scale, [905, 0], [stageW * 0.5, stageH * 0.3]);
    } else {
      const scale = (1.06 * stageW) / FIELD_WIDTH;
      const top = Math.min(stageH * 0.235, stageH * 1.23 - FIELD_HEIGHT * scale);
      const slowZoom = mix(1.05, 1, arrive(t, 1.9, 4));
      end = camera(scale * slowZoom, [672, 300], [stageW * 0.5, top + 300 * scale]);
    }

    const view = travel(cameraAround(start, HALL_CABINET), end, back);
    let screenFade = [mix(0.17, 0.27, calm), mix(0.3, 0.43, calm)];
    if (tall) screenFade = [0.2, 0.34];
    if (low) screenFade = [0.33, 0.5];
    draw('workshop', multiply(view, box(...HALL)), {
      strength: steady(back, 0.2, 0.62) * mix(1, 0.55, calm),
      topFade: 0.05,
      screenFade,
    });

    drawMachine({
      cabinet: multiply(view, HALL_CABINET),
      table: multiply(view, mixAll(HALL_CABINET, HALL_TABLE, smooth(back, 0, 0.22))),
      horse: FIRST_HORSE,
      drawn: steady(t, START, 0.95),
      rest: smooth(t, 0.96, 1.2),
      opacity: 1 - smooth(t, 1.7, 2.1), // the picture of the hall shows the same machine at the same place
    });
  };

  /* 2. More drawings slide in on a line. Some are ugly. The camera goes into the middle one until it fills the view. */
  const lineScene = () => {
    const width = tall ? stageW * 0.52 : Math.min(stageW * 0.2, stageH * 0.34);
    const height = width * 1.02;
    const gap = width * 0.17;
    const step = width + gap;

    const slideIn = arrive(t, 2.25, 3);
    const drift = (t - 2.25) * width * 0.55;
    const restX = tall ? stageW * 0.5 - 2.96 * step : stageW * 0.5 - MIDDLE * step + gap * 0.5;
    const firstX = mix(stageW * 1.05, restX, slideIn) - drift;

    // the string hangs down a little in the middle, so it is made of short straight pieces
    const stringY = (x) => stageH * ((tall ? 0.46 : 0.445) - 0.012 + 0.02 * (1 - ((x / stageW) * 2 - 1) ** 2));
    const stringX = stageW * (1 - arrive(t, 2.2, 2.6));
    const pieceWidth = stageW / 26;
    for (let i = 0; i < 26; i++) {
      const y = stringY(i * pieceWidth);
      const slope = stringY((i + 1) * pieceWidth) - y;
      fill([pieceWidth + 1, 0, i * pieceWidth + stringX, slope, 2.2, y, 0, 0, 1], NIGHT);
    }

    const intoMiddle = smooth(t, 3.46, 3.975);
    const fullScreen = Math.max((1.25 * stageW) / width, (1.25 * stageH) / height);
    const swing = speed * 55; // the sheets swing while the film runs
    for (const { picture, slot, tilt } of SHEETS) {
      const x = firstX + slot * step;
      if (x > stageW * 1.02 || x < -width * 1.1) continue; // out of view

      const grow = slot === MIDDLE ? intoMiddle : 0;
      const pin = [x + width / 2, stringY(x + width / 2)];
      const centre = [pin[0], pin[1] + height / 2];
      const zoom = camera(fullScreen ** grow, centre, mixAll(centre, [stageW / 2, stageH / 2], grow));
      const hang = multiply(turn((tilt + swing) * (1 - grow), ...pin), box(-width / 2, 0, 1, 1));
      const sheet = multiply(zoom, hang);
      const onSheet = (...area) => multiply(sheet, box(...area));

      fill(onSheet(-1.4, -1.4, width + 2.8, height + 2.8), NIGHT);
      fill(onSheet(0, 0, width, height), PAPER, { smoothEdges: true });
      if (textures[picture]) {
        const { ratio } = textures[picture];
        const pictureW = Math.min(width * 0.9, height * 0.82 * ratio);
        const pictureH = pictureW / ratio;
        draw(picture, onSheet((width - pictureW) / 2, height * 0.91 - pictureH, pictureW, pictureH), {
          opacity: 1 - steady(grow, 0.35, 0.8),
          colours: ON_PAPER,
        });
      }
      for (const pegX of [0.2, 0.8]) {
        draw('peg', onSheet(width * (pegX - 0.025), width * -0.055, width * 0.05, width * 0.15), {
          opacity: 1 - steady(grow, 0.1, 0.4),
          onPaper: true,
          colours: { paper: PAPER, ink: NIGHT, dark: NIGHT },
        });
      }
    }
  };

  /* 3. A row of people on their phones moves by. It stops at the player, and the camera goes to her phone. */
  const peopleScene = () => {
    // how high a person with the height 1 is on the screen
    const unit = tall ? Math.min(stageH * 0.56, stageW * 1.22) : Math.min(stageH * 0.6, stageW * 0.42);
    const floor = stageH * (tall ? 0.93 : 0.955);
    const fadeIn = smooth(t, 3.88, 4.16);

    const playerX = (PLAYER.x + PLAYER.width / 2) * unit;
    const rowStart = stageW * (tall ? 0.08 : 0.05);
    const rowEnd = stageW * (tall ? 0.52 : 0.7) - playerX;
    const rowX = mix(rowStart, rowEnd, mix(steady(t, 4.15, 5.62), smooth(t, 4.3, 5.6), 0.55));

    // In a wide window the camera comes closer while the others leave, so she never sits alone in an empty room.
    // Her place on the floor stays where it is.
    const closest = tall ? 1 : clamp((floor - 104) / (PLAYER.height * unit), 1, 1.62);
    const closer = mix(1, closest, smooth(t, 5.6, 5.92));
    const herPlace = [rowX + playerX, floor];
    const herPhone = [rowX + (PLAYER.x + PLAYER.width * 0.7) * unit, floor - PLAYER.height * unit * 0.67];

    // Then it goes to the phone in her hands, and the large phone comes to the same place.
    const intoPhone = smooth(t, 5.92, 6.5);
    const largePhone = [phone.x, phone.top + phone.height / 2];
    const phonePlace = mixAll(mixAll(herPlace, herPhone, closer), largePhone, intoPhone);
    const view = camera(closer * (1 + 0.7 * intoPhone), herPhone, phonePlace);

    fill(box(0, floor, stageW, 1.6), palette.dark, { opacity: fadeIn * (1 - steady(t, 5.9, 6.1)) });
    for (const person of PEOPLE) {
      const height = person.height * unit;
      const place = box(rowX + person.x * unit, floor - height, person.width * unit, height);
      const fadeOut = person === PLAYER ? smooth(t, 6.15, 6.42) : smooth(t, 5.42, 5.74);
      draw(person.picture, multiply(view, place), { opacity: fadeIn * (1 - fadeOut) });
    }
  };

  const showBetween = (element, from, to) => {
    const visible = t > from && t < to;
    element.style.visibility = visible ? 'visible' : 'hidden';
    return visible;
  };

  /* 4. The large phone: her game, the video ad, then the question of Unroll, and the game again with the new card. */
  const phoneScene = () => {
    if (!showBetween(hand, 5.92, 9.4)) return;
    const below = 1 - smooth(t, 5.92, 6.5) + 1.15 * smooth(t, 8.72, 9.22); // it comes from below and leaves there
    const x = phone.x - phone.width / 2 - HAND_SCREEN[0] * phone.scale;
    const y = phone.top - HAND_SCREEN[1] * phone.scale + below * stageH;
    hand.style.width = `${HAND_WIDTH * phone.scale}px`;
    hand.style.transform = `translate(${x}px, ${y}px)`;

    screen.style.fontSize = `${phone.width / 20}px`;
    screen.style.setProperty('--ad', `${(1 - smooth(t, 6.62, 6.8)) * 100}%`);
    screen.style.setProperty('--ask', `${(1 - smooth(t, 7.1, 7.28)) * 100}%`);
    screen.style.setProperty('--gone', smooth(t, 8.02, 8.16).toFixed(3));
    screen.style.setProperty('--adoff', t > 8.02 ? 'hidden' : '');
    screen.style.setProperty('--card', tall ? smooth(t, 8.32, 8.58) : smooth(t, 8.24, 8.52));
    screen.classList.toggle('is-down', t > 6.54 && t < 6.9); // the button in the game is pressed
    screen.classList.toggle('is-hit', t > 7.78 && t < 7.98); // the horse is tapped
    screen.classList.toggle('is-gone', t >= 7.98); // its picture has left as her label
    screen.classList.toggle('is-got', t >= 8.02); // the game goes on
  };

  /* A finger comes from the lower right corner and taps the lower horse. */
  const fingerScene = () => {
    if (!showBetween(finger, 7.3, 8.6)) return;
    const there = smooth(t, 7.4, 7.74) * (1 - smooth(t, 7.86, 8.24));
    const pressed = steady(t, 7.74, 7.78) * (1 - steady(t, 7.8, 7.86));
    const x = mix(stageW * 1.02, phone.x + phone.width * 0.2, there);
    const y = mix(stageH, phone.top + phone.height * 0.8, there);
    finger.style.width = `${phone.width * 1.12}px`;
    finger.style.transform = `translate(${x}px, ${y}px) scale(${1 - pressed * 0.035})`;
  };

  /* 5. Her label leaves the phone, waits beside it, and is pinned on the board of the machine. */
  const labelScene = () => {
    if (!showBetween(label, 7.98, 9.54)) return;
    const width = phone.width * 0.865;
    const onPhone = box(phone.x - width / 2, phone.top + phone.height * 0.598, width, width * 0.943);

    // beside the phone: at its upper right in a tall window, on its left in a wide one
    let waitWidth = width * 0.86;
    let middle = [phone.x - phone.width * 0.78 - waitWidth / 2, stageH * 0.5 + width * 0.4075];
    let tilt = -0.087;
    if (tall) {
      const room = stageW - phone.x - phone.width / 2;
      waitWidth = Math.min(room - 18, phone.width * 0.5);
      middle = [stageW - room / 2 - 1, phone.top + phone.height * 0.05 + waitWidth * 0.41];
      tilt = -0.07;
    }
    const waitHeight = waitWidth * 0.815;
    const beside = multiply(turn(tilt, ...middle), box(-waitWidth / 2, -waitHeight / 2, waitWidth, waitHeight));

    const onBoard = multiply(closeUp, LABEL);

    const leave = smooth(t, 8.02, tall ? 8.36 : 8.6);
    const landX = tall ? smooth(t, 9.06, 9.4) : smooth(t, 9.08, 9.52);
    const landY = tall ? smooth(t, 9.2, 9.52) : landX;
    const waiting = mixAll(onPhone, beside, leave);
    const [a, c, x, b, d, y] = waiting.map((value, i) => mix(value, onBoard[i], i < 3 ? landX : landY));

    const height = width * mix(0.943, 0.815, Math.min(1, leave * 2));
    label.style.width = `${width}px`;
    label.style.height = `${height}px`;
    label.style.transform = `matrix(${a / width}, ${b / width}, ${c / height}, ${d / height}, ${x}, ${y})`;
    label.style.setProperty('--line', `${(1.6 * width) / Math.hypot(a, b)}px`); // looks 1.6 pixels wide at every size
  };

  /* 6. The machine learns from the label and draws a better horse. Then it stands in a square full of people. */
  const squareScene = () => {
    const back = smooth(t, 10.42, 11.4);
    const leftEdge = closeUp[0] * MACHINE[0] + closeUp[2];
    const fromRight = (stageW - leftEdge) * (1 - smooth(t, 8.76, 9.52)); // it slides in from the edge of the window
    const start = multiply(box(fromRight, 0, 1, 1), closeUp);

    let end;
    let screenFade = [0.19, 0.32];
    if (tall) {
      end = camera((0.86 * stageH) / FIELD_HEIGHT, [858, 0], [stageW * 0.5, stageH * 0.2]);
      screenFade = [0.2, 0.34];
    } else {
      const scale = (1.2 * stageW) / FIELD_WIDTH;
      let top = clamp(0.985 - (645 * scale) / stageH, -0.06, 0.12);
      if (low) {
        top = 0.985 - (690 * scale) / stageH;
        screenFade = [0.36, 0.52];
      }
      end = camera(scale, [766, 0], [stageW * 0.5, stageH * top]);
    }

    const view = travel(cameraAround(start, SQUARE_MACHINE), end, back);
    draw('square', multiply(view, box(...SQUARE)), { strength: steady(back, 0.12, 0.6), screenFade });

    palette = ON_PAPER; // the machine stays white when the page turns blue
    const machine = multiply(view, SQUARE_MACHINE);
    drawMachine({
      cabinet: machine,
      table: machine,
      horse: BETTER_HORSE,
      drawn: steady(t, 9.56, 10.32),
      rest: smooth(t, 10.34, 10.5),
      hasLabel: t >= 9.54,
    });
  };

  const showWords = () => {
    const now = WORDS_START.findLastIndex((start) => t >= start);
    words.forEach((text, i) => text.classList.toggle('is-now', i === now));
  };

  const drawFrame = () => {
    // the page is blue in the hall and in the square
    const blue = smooth(t, 1.12, 1.62) - steady(t, 3.86, 3.875) + smooth(t, 10.44, 10.9);
    palette = {
      paper: mixAll(ON_PAPER.paper, ON_BLUE.paper, blue),
      ink: mixAll(ON_PAPER.ink, ON_BLUE.ink, blue),
      dark: mixAll(ON_PAPER.dark, ON_BLUE.dark, blue),
    };
    gl.clearColor(...palette.paper, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (t < 3.9) hallScene();
    if (t > 2.24 && t < 3.9) lineScene(); // at 3.86 the sheet fills the view, so the next scene can begin
    if (t > 3.88 && t < 6.6) peopleScene();
    phoneScene();
    fingerScene();
    labelScene();
    if (t > 8.76) squareScene();
    showWords();
  };

  /* ---------- loading the pictures ---------- */

  // A clothes peg: two halves of wood with some shading, and the wire of the spring around them.
  const drawPeg = () => {
    const pen = newCanvas(120, 360);
    pen.lineCap = pen.lineJoin = 'round';
    pen.fillStyle = '#fff';
    const line = (width, start, ...points) => {
      pen.lineWidth = width;
      pen.beginPath();
      pen.moveTo(...start);
      for (const point of points) pen.lineTo(...point);
      pen.stroke();
    };

    for (const side of [1, -1]) {
      pen.save();
      pen.translate(60, 0);
      pen.scale(side, 1);
      pen.lineWidth = 9;
      pen.beginPath();
      pen.moveTo(3, 12);
      pen.quadraticCurveTo(34, 4, 42, 22);
      pen.lineTo(38, 96);
      pen.quadraticCurveTo(50, 128, 46, 150);
      pen.lineTo(48, 330);
      pen.quadraticCurveTo(34, 352, 18, 340);
      pen.lineTo(8, 200);
      pen.lineTo(3, 170);
      pen.closePath();
      pen.fill();
      pen.stroke();
      for (let i = 0; i < 7; i++) line(3.5, [12 + i * 4.6, 188 + (i % 3) * 9], [21 + i * 3.6, 322 - (i % 2) * 22]);
      for (let i = 0; i < 5; i++) line(3.2, [10 + i * 6, 26 + (i % 2) * 7], [10 + i * 5.4, 88 - (i % 3) * 8]);
      if (side === 1) for (let i = 0; i < 11; i++) line(3.2, [27, 196 + i * 12], [44, 190 + i * 12]);
      pen.restore();
    }
    for (const y of [112, 126, 140]) line(8, [10, y], [60, y + 7], [110, y]);
    upload('peg', pen.canvas, { alpha: true });
  };

  // The tick on her label: a white tick on a round background.
  const drawTick = () => {
    const pen = newCanvas(256, 256);
    pen.arc(128, 128, 122, 0, 2 * Math.PI);
    pen.fill();
    pen.strokeStyle = '#fff';
    pen.lineWidth = 27;
    pen.lineCap = pen.lineJoin = 'round';
    pen.beginPath();
    pen.moveTo(70, 134);
    pen.lineTo(112, 176);
    pen.lineTo(188, 88);
    pen.stroke();
    upload('tick', pen.canvas, { alpha: true });
  };

  let changed = true; // the picture must be drawn again, even if t is the same

  const loadPictures = async () => {
    const small = Math.min(innerWidth, innerHeight) < 600 && innerWidth * devicePixelRatio < 1400;
    drawPeg();
    drawTick();
    for (const name of PICTURES) {
      try {
        const file = await fetch(`${film.dataset.film}${name}${small ? '-s' : ''}.webp`);
        const asStored = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
        const image = await createImageBitmap(await file.blob(), asStored); // the page goes on scrolling meanwhile
        upload(name, image, { alpha: CUT_OUTS.includes(name) });
        changed = true;
      } catch {} // the film goes on without this picture

      // the first scene is complete, so the pictures in the HTML can come now
      if (name === 'workshop') {
        for (const img of film.querySelectorAll('img[data-src]')) img.src = small ? img.dataset.small : img.dataset.src;
      }
    }
    film.dataset.ready = '1';
  };

  /* ---------- the scroll chooses the moment ---------- */

  const LAST_STOP = STOPS.length - 1;
  const screensScrolled = () => -film.getBoundingClientRect().top / stageH;
  const scrollToScreens = (screens) =>
    scrollTo({ top: scrollY + film.getBoundingClientRect().top + screens * stageH, behavior: 'instant' });

  const momentAt = (screens) => {
    const stop = clamp(Math.floor(screens / STEP), 0, LAST_STOP);
    return mix(...STOPS[stop], clamp(screens / STEP - stop));
  };
  const screensAt = (moment) => {
    const started = STOPS.filter(([start]) => moment >= start);
    const stop = Math.max(started.length - 1, 0);
    return (stop + steady(moment, ...STOPS[stop])) * STEP;
  };

  /* On a phone one swipe plays one stop, however strong it is. Once the page rests, its position is set to that stop.
     Nobody sees that, because the stage does not move with the page. */
  let swipe = null; // { from, stop }: where it began, in screens and as a stop
  let touching = false;
  let restTimer = 0;

  // -1 is before the film, STOPS.length is after it
  const stopAfterSwipe = (screens) => {
    const moved = screens - swipe.from;
    return swipe.stop + (Math.abs(moved) > 0.15 ? Math.sign(moved) : 0);
  };
  const screensOfStop = (stop) => stop * STEP + 0.02;

  const settle = () => {
    const screens = screensScrolled();
    const stop = stopAfterSwipe(screens);
    swipe = null;
    if (screens < 0 || screens > LENGTH || stop < 0 || stop > LAST_STOP) return;
    scrollToScreens(stop < LAST_STOP ? screensOfStop(stop) : LENGTH);
  };
  const settleSoon = () => {
    clearTimeout(restTimer);
    if (swipe && !touching) restTimer = setTimeout(settle, 120);
  };

  const touchStart = () => {
    if (isOver()) return;
    const from = screensScrolled();
    const stop = from > LENGTH + 0.01 ? STOPS.length : clamp(Math.floor(from / STEP + 0.01), -1, LAST_STOP);
    swipe = { from, stop };
    touching = true;
    clearTimeout(restTimer);
  };
  const touchEnd = () => {
    touching = false;
    settleSoon();
  };
  addEventListener('touchstart', touchStart, { passive: true });
  addEventListener('touchend', touchEnd, { passive: true });
  addEventListener('touchcancel', touchEnd, { passive: true });
  addEventListener('scroll', settleSoon, { passive: true });

  const chosenMoment = () => {
    const screens = screensScrolled();
    if (screens < -0.65) return START; // the machine starts to draw when a third of the stage is in view
    return momentAt(swipe ? screensOfStop(stopAfterSwipe(screens)) : screens);
  };

  /* ---------- playing ---------- */

  const SOFTNESS = 220; // milliseconds the film needs to get going
  let inView = false;
  let lastFrame = 0;
  let held = null; // a moment chosen with filmAt

  const play = (now) => {
    if (!inView || isOver()) return;
    requestAnimationFrame(play);
    const passed = Math.min(64, now - lastFrame); // milliseconds
    lastFrame = now;

    goal = held ?? chosenMoment();
    const before = t;
    const far = Math.abs(goal - t);
    if (held !== null || far > 5 || (far < 0.0004 && Math.abs(speed) < 0.00001)) {
      t = goal;
      speed = 0;
    } else {
      // A soft spring pulls t to the goal: the film starts and stops gently and never runs past the goal.
      const fastest = 0.00085 * (1 + 0.7 * Math.max(0, far - 1.2) ** 2); // more when the reader is far ahead
      const reach = clamp(goal - t, -fastest * SOFTNESS, fastest * SOFTNESS);
      const pull = 2 / SOFTNESS;
      const push = (speed - pull * reach) * passed;
      const rest = Math.exp(-pull * passed);
      speed = (speed - pull * push) * rest;
      t += reach + (push - reach) * rest;
    }

    if (t === before && !changed) return;
    changed = false;
    drawFrame();
  };

  // Freezes the film at one moment, to take pictures of it.
  window.filmAt = (moment) => {
    held = moment;
    changed = true;
  };

  /* ---------- a new window size, for example a turned phone, keeps the reader's place ---------- */

  const HEADER = 90; // the lower edge of the header
  const parts = document.querySelectorAll('main > *, .foot');
  let readerPlace = null; // below the film: the part under the header, and how much of it has gone by

  const rememberPlace = () => {
    readerPlace = null;
    if (film.getBoundingClientRect().bottom > HEADER) return;
    for (const part of parts) {
      const { top, bottom, height } = part.getBoundingClientRect();
      if (top <= HEADER && bottom > HEADER) {
        readerPlace = { part, share: (HEADER - top) / height };
        return;
      }
    }
  };
  addEventListener('scroll', rememberPlace, { passive: true });

  const fit = () => {
    if (isOver()) return;
    const sameStage = stage.clientWidth === stageW && stage.clientHeight === stageH;
    if (sameStage && fold.offsetHeight === foldH) return;
    measure();
    changed = true;
    if (sameStage) return;

    if (readerPlace) {
      const { top, height } = readerPlace.part.getBoundingClientRect();
      scrollTo({ top: scrollY + top + readerPlace.share * height - HEADER, behavior: 'instant' });
    } else if (t > 0 && scrollY > film.offsetTop && scrollY < film.offsetTop + film.offsetHeight) {
      scrollToScreens(screensAt(t));
    }
  };
  addEventListener('resize', fit);

  /* ---------- start ---------- */

  measure();
  if (film.getBoundingClientRect().top < 0) t = goal = chosenMoment(); // the page was opened in the middle

  const playInView = ([entry]) => {
    const wasInView = inView;
    inView = entry.isIntersecting;
    if (!inView || wasInView) return;
    lastFrame = performance.now();
    changed = true;
    requestAnimationFrame(play);
  };
  new IntersectionObserver(playInView, { rootMargin: '10%' }).observe(film);

  const loadNearby = ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    loadPictures();
  };
  new IntersectionObserver(loadNearby, { rootMargin: '120%' }).observe(film);

  // the words get their final height with the fonts, and some places depend on it
  document.fonts.ready.then(() => {
    if (isOver()) return;
    measure();
    changed = true;
  });

  // a phone may take the graphics away while the page is in the background
  canvas.addEventListener('webglcontextlost', () => {
    swipe = null;
    showStills();
  });
})();
