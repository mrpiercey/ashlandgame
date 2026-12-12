/* Ashland Elementary 26/27 - tile maps: 3 floors + room interiors */
var G = window.G = window.G || {};

(function () {
  var T = G.Tiles;

  function GB(id, w, h) {
    var grid = [];
    for (var y = 0; y < h; y++) {
      grid.push(new Array(w).fill('void'));
    }
    return {
      id: id, w: w, h: h, grid: grid,
      doors: {}, stairs: {}, exitList: [], npcs: [],
      set: function (x, y, t) { if (x >= 0 && x < w && y >= 0 && y < h) grid[y][x] = t; },
      get: function (x, y) { return (x >= 0 && x < w && y >= 0 && y < h) ? grid[y][x] : 'void'; },
      rect: function (x, y, rw, rh, t) {
        for (var yy = y; yy < y + rh; yy++) for (var xx = x; xx < x + rw; xx++) this.set(xx, yy, t);
      }
    };
  }

  function wallify(m) {
    var changes = [];
    for (var y = 0; y < m.h; y++) {
      for (var x = 0; x < m.w; x++) {
        if (m.get(x, y) !== 'void') continue;
        var near = false;
        for (var dy = -1; dy <= 1 && !near; dy++) {
          for (var dx = -1; dx <= 1 && !near; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (T.isWalkable(m.get(x + dx, y + dy))) near = true;
          }
        }
        if (near) changes.push([x, y]);
      }
    }
    changes.forEach(function (c) { m.set(c[0], c[1], 'wall'); });
  }

  function greenBands(m) {
    // hallway floors adjacent to a solid tile become the green tile band
    var changes = [];
    for (var y = 0; y < m.h; y++) {
      for (var x = 0; x < m.w; x++) {
        if (m.get(x, y) !== 'floor') continue;
        var edge = false;
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) {
          if (!T.isWalkable(m.get(x + d[0], y + d[1]))) edge = true;
        });
        if (edge) changes.push([x, y]);
      }
    }
    changes.forEach(function (c) { m.set(c[0], c[1], 'green'); });
  }

  function scatterDecor(m) {
    // bulletin boards on hallway-facing walls
    for (var y = 0; y < m.h; y++) {
      for (var x = 0; x < m.w; x++) {
        if (m.get(x, y) !== 'wall') continue;
        var facing = false;
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) {
          if (T.isWalkable(m.get(x + d[0], y + d[1]))) facing = true;
        });
        if (!facing) continue;
        var s = (x * 31 + y * 17) % 23;
        if (s === 0) m.set(x, y, 'bulletinP');
        else if (s === 7) m.set(x, y, 'bulletinC');
      }
    }
  }

  function addDoor(m, x, y, roomId, exitIndex) {
    m.set(x, y, 'door');
    m.doors[x + ',' + y] = { roomId: roomId, exitIndex: exitIndex || 0 };
  }

  // options: destinations the stairwell can take you to; the game asks which
  function addStairs(m, coords, type, options) {
    coords.forEach(function (c) {
      m.set(c[0], c[1], type);
      m.stairs[c[0] + ',' + c[1]] = { options: options };
    });
  }

  // stairwell destinations (arrival spots on each floor)
  var DEST = {
    top: { map: 'top', x: 17, y: 9, dir: 'down', label: 'TOP FLOOR' },
    middle: { map: 'middle', x: 19, y: 12, dir: 'down', label: 'MIDDLE FLOOR' },
    basement: { map: 'basement', x: 7, y: 22, dir: 'right', label: 'LOWER FLOOR' },
    playground: { map: 'playground', x: 41, y: 12, dir: 'left', label: 'OUTSIDE: THE PLAYGROUND!' }
  };

  // ---- MIDDLE FLOOR (spawn) ----------------------------------------------
  function buildMiddle() {
    var m = GB('middle', 54, 30);
    m.name = 'MIDDLE FLOOR';
    m.isHall = true;

    // hallways
    m.rect(18, 11, 6, 13, 'floor');   // center vertical hall
    m.rect(7, 20, 6, 4, 'floor');     // left branch (to Todd / Walker)
    m.rect(7, 24, 39, 4, 'floor');    // bottom hall
    m.rect(40, 5, 6, 19, 'floor');    // right vertical hall
    m.rect(40, 1, 10, 4, 'floor');    // top area near cafeteria

    wallify(m);
    greenBands(m);

    // blue accent rectangles (like the real hallway floor)
    m.rect(12, 25, 2, 2, 'blue');
    m.rect(20, 25, 2, 2, 'blue');
    m.rect(28, 25, 2, 2, 'blue');
    m.rect(36, 25, 2, 2, 'blue');
    m.rect(20, 14, 2, 2, 'blue');
    m.rect(20, 19, 2, 2, 'blue');
    m.rect(42, 8, 2, 2, 'blue');
    m.rect(42, 13, 2, 2, 'blue');
    m.rect(42, 18, 2, 2, 'blue');

    // stairwell doors at top of the center hall (serves top floor + basement,
    // and it's on the LEFT side of the school, so it also goes outside!)
    addStairs(m, [[18, 10], [19, 10], [20, 10], [21, 10]], 'stairU',
      [DEST.top, DEST.basement, DEST.playground]);
    m.set(22, 10, 'purple');
    m.set(23, 10, 'purple');


    // purple exterior doors
    for (var px = 42; px <= 47; px++) m.set(px, 0, 'purple');   // top doors to outside
    for (var qx = 28; qx <= 35; qx++) m.set(qx, 28, 'purple');  // front doors to outside

    // room doors
    addDoor(m, 9, 19, 'm-todd');
    addDoor(m, 6, 25, 'm-walker');
    addDoor(m, 15, 28, 'm-nurse');
    addDoor(m, 23, 28, 'm-front');
    addDoor(m, 41, 28, 'm-eagles');
    addDoor(m, 39, 4, 'b-dance');   // around the corner from the cafeteria
    addDoor(m, 46, 25, 'm-caf', 0);
    addDoor(m, 46, 26, 'm-caf', 0);
    addDoor(m, 50, 2, 'm-caf', 1);
    addDoor(m, 50, 3, 'm-caf', 1);

    wallify(m); // frame the newly punched doors/stairs
    scatterDecor(m);
    m.set(15, 23, 'fountain');
    m.set(27, 28, 'exit');
    m.set(48, 0, 'exit');
    m.set(17, 10, 'exit');

    // The bookkeeper's office has no teacher entry (Ms. Cruse stands outside
    // it as hallway staff), and the auto door signs are
    // built from the room's teacher -- so name this one explicitly, or the
    // one door students can't open would be the only unlabelled one.
    m.extraSigns = [{ tiles: [[6, 17]], dir: 'right', roomId: 'm-eagles' }];

    // Eddie the Eagle mascot hangs out near the spawn point
    m.npcs.push({ kind: 'eagle', x: 33, y: 23 });

    // start in the main hallway, right in front of the (locked) front doors
    m.spawn = { x: 31, y: 24, dir: 'up' };
    return m;
  }

  // ---- TOP FLOOR ----------------------------------------------------------
  function buildTop() {
    var m = GB('top', 56, 32);
    m.name = 'TOP FLOOR';
    m.isHall = true;

    m.rect(6, 7, 47, 4, 'floor');    // top corridor
    m.rect(6, 22, 47, 4, 'floor');   // bottom corridor
    // the vertical halls poke PAST the corridors at all four corners --
    // the corner rooms open onto those little spurs (odd, but that's Ashland!)
    m.rect(6, 3, 4, 27, 'floor');    // left vertical + corner spurs
    m.rect(49, 3, 4, 27, 'floor');   // right vertical + corner spurs

    wallify(m);
    greenBands(m);

    m.rect(14, 8, 2, 2, 'blue');
    m.rect(24, 8, 2, 2, 'blue');
    m.rect(34, 8, 2, 2, 'blue');
    m.rect(44, 8, 2, 2, 'blue');
    m.rect(14, 23, 2, 2, 'blue');
    m.rect(24, 23, 2, 2, 'blue');
    m.rect(34, 23, 2, 2, 'blue');
    m.rect(44, 23, 2, 2, 'blue');
    m.rect(7, 14, 2, 2, 'blue');
    m.rect(50, 14, 2, 2, 'blue');

    // corner rooms: doors face the four hallway spurs (like the real map)
    addDoor(m, 5, 4, 't-225');    // top-left spur, west side
    addDoor(m, 10, 4, 't-226');   // top-left spur, east side
    addDoor(m, 48, 4, 't-232');   // top-right spur, west side
    addDoor(m, 53, 4, 't-233');   // top-right spur, east side
    addDoor(m, 5, 28, 't-221');   // bottom-left spur, west side
    addDoor(m, 10, 28, 't-222');  // bottom-left spur, east side
    addDoor(m, 48, 28, 't-215');  // bottom-right spur, west side
    addDoor(m, 53, 28, 't-214');  // bottom-right spur, east side
    // north wall of the top corridor
    addDoor(m, 14, 6, 't-227');
    addDoor(m, 21, 6, 't-228');
    addDoor(m, 28, 6, 't-229');
    addDoor(m, 35, 6, 't-230');
    addDoor(m, 42, 6, 't-231');
    // west wall
    addDoor(m, 5, 12, 't-224');
    addDoor(m, 5, 17, 't-223');
    // east wall
    // Room 234 has no teacher yet, so there's no door at (53,12) -- just wall.
    // Put the door back here when somebody is hired into it.
    addDoor(m, 53, 17, 't-235');
    // south wall of the bottom corridor
    addDoor(m, 14, 26, 't-220');
    addDoor(m, 21, 26, 't-219');
    addDoor(m, 28, 26, 't-218');
    addDoor(m, 35, 26, 't-217');
    addDoor(m, 42, 26, 't-216');
    // inner block - facing top corridor
    addDoor(m, 13, 11, 't-201');
    addDoor(m, 25, 11, 't-lib', 1);
    addDoor(m, 26, 11, 't-lib', 1);
    addDoor(m, 44, 11, 't-212');
    // inner block - facing bottom corridor
    addDoor(m, 13, 21, 't-200');
    addDoor(m, 29, 21, 't-lib', 0);
    addDoor(m, 35, 21, 't-205');
    addDoor(m, 44, 21, 't-213');

    // stairwell doors (red squares on the map) - serve middle floor + basement.
    // The LEFT pair also leads outside to the playground for recess!
    var leftDown = [DEST.middle, DEST.basement, DEST.playground];
    var down = [DEST.middle, DEST.basement];
    addStairs(m, [[17, 11], [18, 11]], 'stairD', leftDown);
    addStairs(m, [[17, 21], [18, 21]], 'stairD', leftDown);
    addStairs(m, [[41, 11], [42, 11]], 'stairD', down);
    addStairs(m, [[41, 21], [42, 21]], 'stairD', down);

    wallify(m);
    scatterDecor(m);
    m.set(16, 11, 'exit');
    m.set(43, 11, 'exit');
    m.set(16, 21, 'exit');
    m.set(43, 21, 'exit');
    m.set(24, 6, 'fountain');
    m.set(24, 26, 'fountain');

    m.spawn = { x: 17, y: 9, dir: 'down' };
    return m;
  }

  // ---- BASEMENT -----------------------------------------------------------
  function buildBasement() {
    var m = GB('basement', 48, 30);
    m.name = 'LOWER FLOOR';
    m.isHall = true;

    m.rect(6, 20, 15, 4, 'floor');       // hallway by the music room...
    m.rect(21, 9, 24, 18, 'gymfloor');   // ...opens straight into the gym

    wallify(m);
    greenBands(m);

    m.rect(10, 21, 2, 2, 'blue');
    m.rect(16, 21, 2, 2, 'blue');

    // stage with the big red curtain along the gym's back wall
    for (var sx = 26; sx <= 39; sx++) {
      m.set(sx, 9, 'curtain');
      m.set(sx, 10, 'stage');
    }

    // (the basketball court lines are drawn by G.drawCourtLines - smooth arcs
    // that tiles can't manage)

    // the basement stairwell is on the LEFT end: it can go outside too
    addStairs(m, [[5, 21], [5, 22]], 'stairU', [DEST.middle, DEST.top, DEST.playground]);

    addDoor(m, 12, 24, 'b-music');
    addDoor(m, 13, 24, 'b-music');

    wallify(m);
    scatterDecor(m);
    m.set(5, 20, 'exit');
    // hoops on the end walls + glass doors to outside
    m.set(20, 17, 'hoop');
    m.set(45, 17, 'hoop');
    m.set(29, 27, 'purple'); m.set(30, 27, 'purple');
    m.set(36, 27, 'purple'); m.set(37, 27, 'purple');

    // Ms. Kirk holds court
    m.npcs.push({ kind: 'teacher', roomId: 'b-gym', x: 33, y: 20 });

    m.spawn = { x: 7, y: 22, dir: 'right' };
    return m;
  }

  // ---- INTERIORS ----------------------------------------------------------
  function addExit(m, x, y) {
    m.set(x, y, 'mat');
    m.exitList.push({ x: x, y: y });
  }

  function buildClassroom(room) {
    var m = GB(room.id, 15, 13);
    m.rect(1, 1, 13, 11, 'floor');
    wallify(m);
    // front of the room
    m.set(4, 0, 'whiteboard'); m.set(5, 0, 'whiteboard'); m.set(6, 0, 'whiteboard');
    m.set(7, 0, 'whiteboard'); m.set(8, 0, 'whiteboard'); m.set(9, 0, 'whiteboard');
    m.set(2, 0, 'flag');
    m.set(14, 3, 'window'); m.set(14, 5, 'window'); m.set(14, 7, 'window');
    m.set(0, 4, 'bulletinP'); m.set(0, 8, 'bulletinC');
    // teacher desk
    m.set(3, 3, 'deskTL'); m.set(4, 3, 'deskTR');
    m.set(13, 1, 'plant');
    // student desks
    [6, 8, 10].forEach(function (y) {
      [3, 5, 7, 9, 11].forEach(function (x) { m.set(x, y, 'deskS'); });
    });
    addExit(m, 7, 12);
    m.set(8, 12, 'lightswitch');
    // some rooms (like the PLC Room) have no homeroom teacher
    if (G.TEACHERS[room.id]) {
      m.npcs.push({ kind: 'teacher', roomId: room.id, x: 7, y: 5 });
    }
    return m;
  }

  function buildOffice(room) {
    var m = GB(room.id, 11, 9);
    m.rect(1, 1, 9, 7, 'carpet');
    wallify(m);
    m.set(3, 0, 'window'); m.set(7, 0, 'window');
    m.set(0, 3, 'bulletinP');
    m.set(4, 3, 'deskTL'); m.set(5, 3, 'deskTR');
    m.set(1, 1, 'plant'); m.set(9, 1, 'plant');
    m.set(8, 5, 'chair'); m.set(2, 5, 'chair');
    addExit(m, 5, 8);
    m.set(6, 8, 'lightswitch');
    // the bookkeeper's office is the one room students are never let into,
    // so nobody stands in it
    if (G.TEACHERS[room.id]) {
      m.npcs.push({ kind: 'teacher', roomId: room.id, x: 5, y: 2 });
    }
    return m;
  }

  function buildPrincipal(room) {
    var m = GB(room.id, 13, 10);
    m.rect(1, 1, 11, 8, 'carpet');
    wallify(m);
    // the S O A R banner - letters appear as you find them
    m.set(4, 0, 'banner:S'); m.set(5, 0, 'banner:O');
    m.set(6, 0, 'banner:A'); m.set(7, 0, 'banner:R');
    m.set(10, 0, 'window'); m.set(2, 0, 'window');
    m.set(5, 4, 'deskTL'); m.set(6, 4, 'deskTR');
    m.set(1, 1, 'plant'); m.set(11, 1, 'plant');
    m.set(3, 6, 'chair'); m.set(9, 6, 'chair');
    addExit(m, 6, 9);
    m.set(7, 9, 'lightswitch');
    m.npcs.push({ kind: 'teacher', roomId: room.id, x: 6, y: 3 });
    return m;
  }

  function buildCafeteria(room) {
    var m = GB(room.id, 22, 15);
    m.rect(1, 1, 20, 13, 'floor');
    wallify(m);
    for (var cx = 3; cx <= 12; cx++) m.set(cx, 2, 'counter');
    [5, 8, 11].forEach(function (y) {
      for (var x = 4; x <= 9; x++) m.set(x, y, 'table');
      for (var x2 = 12; x2 <= 17; x2++) m.set(x2, y, 'table');
    });
    m.set(20, 1, 'plant');
    m.set(0, 4, 'bulletinP'); m.set(0, 11, 'bulletinC');
    m.set(16, 0, 'window'); m.set(18, 0, 'window');
    addExit(m, 0, 7);   // exit 0 -> bottom hallway door
    addExit(m, 15, 0);  // exit 1 -> top hallway door
    m.set(14, 0, 'lightswitch');
    m.npcs.push({ kind: 'teacher', roomId: room.id, x: 7, y: 1 });
    return m;
  }

  function buildLibrary(room) {
    var m = GB(room.id, 20, 14);
    m.rect(1, 1, 18, 12, 'carpet');
    wallify(m);
    [3, 6].forEach(function (y) {
      for (var x = 3; x <= 7; x++) m.set(x, y, 'shelf');
      for (var x2 = 12; x2 <= 16; x2++) m.set(x2, y, 'shelf');
    });
    for (var tx = 4; tx <= 7; tx++) m.set(tx, 10, 'table');
    for (var tx2 = 12; tx2 <= 15; tx2++) m.set(tx2, 10, 'table');
    m.set(9, 4, 'deskTL'); m.set(10, 4, 'deskTR');
    m.set(1, 1, 'plant'); m.set(18, 1, 'plant');
    m.set(0, 8, 'bulletinP');
    addExit(m, 9, 13);  // exit 0 -> bottom corridor door
    addExit(m, 9, 0);   // exit 1 -> top corridor door
    m.set(10, 13, 'lightswitch');
    m.npcs.push({ kind: 'teacher', roomId: room.id, x: 10, y: 3 });
    return m;
  }

  function buildMusic(room) {
    var m = GB(room.id, 14, 11);
    m.rect(1, 1, 12, 9, 'floor');
    wallify(m);
    m.set(2, 3, 'pianoL'); m.set(3, 3, 'pianoR');
    [[7, 3], [9, 3], [11, 3], [7, 5], [9, 5], [11, 5]].forEach(function (c) {
      m.set(c[0], c[1], 'chair');
    });
    m.set(3, 0, 'bulletinP'); m.set(10, 0, 'bulletinC');
    m.set(1, 8, 'plant');
    addExit(m, 6, 0); // entered from the hallway above
    m.set(7, 0, 'lightswitch');
    m.npcs.push({ kind: 'teacher', roomId: room.id, x: 4, y: 2 });
    return m;
  }

  function buildDance(room) {
    // a middle-floor room like any other: its door is on the cafeteria hall
    var m = GB(room.id, 16, 12);
    m.rect(1, 1, 14, 10, 'floor');
    wallify(m);
    // drama curtain along the back wall
    for (var sx = 5; sx <= 12; sx++) m.set(sx, 0, 'curtain');
    // dance mirrors along the west wall
    m.set(0, 3, 'window'); m.set(0, 5, 'window'); m.set(0, 7, 'window');
    m.set(15, 3, 'bulletinP'); m.set(15, 6, 'bulletinC');
    m.set(14, 1, 'plant');
    m.set(3, 8, 'chair'); m.set(5, 8, 'chair'); m.set(7, 8, 'chair');
    addExit(m, 15, 8);  // back out to the cafeteria hall
    m.set(3, 0, 'lightswitch');
    m.npcs.push({ kind: 'teacher', roomId: room.id, x: 8, y: 3 });
    return m;
  }

  // ---- the ZELDA secret ---------------------------------------------------
  // Type LINK anywhere on the middle floor and the bulletin board in front
  // of Eddie opens into a cave. It is deliberately NOT a G.ROOMS room: the
  // letter hunt, the leads and the staff roster must never know it exists.
  var SECRET_ID = 'm-secret';

  // Exactly one screenful (20x15 tiles = the 320x240 viewport), so the camera
  // never scrolls and the whole thing reads as one picture: a two-tile band of
  // carved figures around a flat black room.
  function buildSecret() {
    var m = GB(SECRET_ID, 20, 15);
    m.rect(0, 0, 20, 15, 'cavewall');
    m.rect(2, 2, 16, 11, 'caveblack');
    // the way back out: straight down and through the bottom band
    m.set(9, 13, 'caveblack');
    m.set(9, 14, 'caveblack');
    m.stairs['9,13'] = { secretExit: true };
    m.stairs['9,14'] = { secretExit: true };
    m.name = '';
    m.floor = 'middle';   // the cave is behind a middle-floor wall
    m.isSecret = true;
    stockSecret(m);
    m.spawn = { x: 9, y: 11, dir: 'up' };
    return m;
  }

  // Who stands in the cave. Called again every time the student leaves, so
  // the pencil is always waiting there the next time they drop in -- picking
  // it up is a moment, not an inventory item.
  function stockSecret(m) {
    m.npcs.length = 0;
    m.npcs.push({ kind: 'oldman', x: 9, y: 6 });
    m.npcs.push({ kind: 'cavefire', x: 6, y: 6 });
    m.npcs.push({ kind: 'cavefire', x: 13, y: 6 });
    // once the pencil has joined the parade, the floor stays bare
    if (!(G.Game && G.Game.hasPencil && G.Game.hasPencil())) {
      m.npcs.push({ kind: 'pencil', x: 9, y: 8 });   // dead centre of the room
    }
  }

  // Which bulletin board becomes the cave mouth: the one nearest Eddie that
  // actually faces the hallway. Found by search, not hard-coded, so editing
  // the hall in the room editor can never leave the secret pointing at a
  // board that has moved.
  function findSecretSpot(m) {
    var eddie = null;
    m.npcs.forEach(function (n) { if (n.kind === 'eagle' && !eddie) eddie = n; });
    var ex = eddie ? eddie.x : Math.floor(m.w / 2);
    var ey = eddie ? eddie.y : Math.floor(m.h / 2);
    var best = null, bd = Infinity;
    for (var y = 0; y < m.h; y++) {
      for (var x = 0; x < m.w; x++) {
        var t = m.get(x, y);
        if (t !== 'bulletinC' && t !== 'bulletinP') continue;
        if (!T.isWalkable(m.get(x, y + 1))) continue;  // hallway must be below it
        var d = (x - ex) * (x - ex) + (y - ey) * (y - ey);
        if (d < bd) { bd = d; best = { x: x, y: y, was: t }; }
      }
    }
    return best;
  }

  var INTERIOR_BUILDERS = {
    classroom: buildClassroom,
    office: buildOffice,
    principal: buildPrincipal,
    cafeteria: buildCafeteria,
    library: buildLibrary,
    music: buildMusic,
    dance: buildDance
  };

  // ---- room overrides (from roomeditor.html) ------------------------------
  // precedence: localStorage working copy > baked js/room-overrides.js > template
  function loadOverrides() {
    var baked = G.ROOM_OVERRIDES || {};
    var local = {};
    try { local = JSON.parse(localStorage.getItem('ashland-room-overrides') || '{}'); } catch (e) {}
    var merged = {};
    Object.keys(baked).forEach(function (k) { merged[k] = baked[k]; });
    // a null in localStorage is a tombstone: "reverted, ignore the baked copy"
    Object.keys(local).forEach(function (k) {
      if (local[k]) merged[k] = local[k];
      else delete merged[k];
    });
    return merged;
  }

  function applyOverride(m, ov, roomId) {
    if (!ov || !ov.grid || !ov.grid.length) return;

    // remember the template's exits and warp-stairs before replacing the grid
    var tmplExits = m.exitList.slice();
    var tmplStairs = [];
    Object.keys(m.stairs).forEach(function (k) {
      if (m.stairs[k].target) {
        var xy = k.split(',');
        tmplStairs.push({ x: +xy[0], y: +xy[1], type: m.get(+xy[0], +xy[1]), meta: m.stairs[k] });
      }
    });

    m.w = ov.w;
    m.h = ov.h;
    m.grid = ov.grid.map(function (row) { return row.slice(); });
    m.get = function (x, y) {
      return (x >= 0 && x < m.w && y >= 0 && y < m.h) ? m.grid[y][x] : 'void';
    };
    m.set = function (x, y, t) {
      if (x >= 0 && x < m.w && y >= 0 && y < m.h) m.grid[y][x] = t;
    };

    // exits: every painted door mat (custom-destination doors pair separately)
    var custom = ov.doorTargets || {};
    var mats = [];
    for (var y = 0; y < m.h; y++) {
      for (var x = 0; x < m.w; x++) {
        if (m.grid[y][x] === 'mat' && !custom[x + ',' + y]) mats.push({ x: x, y: y });
      }
    }
    if (!mats.length && !Object.keys(custom).length) {
      tmplExits.forEach(function (e) {
        if (e.x < m.w && e.y < m.h) { m.set(e.x, e.y, 'mat'); mats.push({ x: e.x, y: e.y }); }
      });
    }
    // adjacent mats form ONE doorway: cluster them, then pair clusters to
    // the template's exit indices by proximity, so double-door rooms
    // (cafeteria, library) keep the right hallway pairing
    var clusters = [];
    mats.forEach(function (mt) {
      var hit = null;
      for (var ci = 0; ci < clusters.length && !hit; ci++) {
        if (clusters[ci].some(function (t) {
          return Math.abs(t.x - mt.x) + Math.abs(t.y - mt.y) <= 2;
        })) hit = clusters[ci];
      }
      if (hit) hit.push(mt); else clusters.push([mt]);
    });
    var used = {};
    var exitList = [];
    var clusterIdx = {};
    tmplExits.forEach(function (te, i) {
      var best = -1, bd = Infinity;
      clusters.forEach(function (c, j) {
        if (used[j]) return;
        c.forEach(function (mt) {
          var d = (mt.x - te.x) * (mt.x - te.x) + (mt.y - te.y) * (mt.y - te.y);
          if (d < bd) { bd = d; best = j; }
        });
      });
      if (best >= 0) { used[best] = 1; exitList[i] = clusters[best][0]; clusterIdx[best] = i; }
    });
    clusters.forEach(function (c, j) {
      if (!used[j]) { clusterIdx[j] = exitList.length; exitList.push(c[0]); }
    });
    // compact (some template exits may have found no mat at all)
    var compact = [], remap = {};
    exitList.forEach(function (e, i) {
      if (e) { remap[i] = compact.length; compact.push(e); }
    });
    m.exitList = compact;
    m._exitClusters = {};
    clusters.forEach(function (c, j) {
      var idx = remap[clusterIdx[j]] !== undefined ? remap[clusterIdx[j]] : 0;
      m._exitClusters[idx] = c.map(function (mt) { return [mt.x, mt.y]; });
    });

    // warp stairs (e.g. Dance & Drama's way back up): reattach targets to any
    // painted stair tiles; if none painted, restore the template's
    m.stairs = {};
    if (tmplStairs.length) {
      var stairTiles = [];
      for (var sy = 0; sy < m.h; sy++) {
        for (var sx = 0; sx < m.w; sx++) {
          if (m.grid[sy][sx] === 'stairU' || m.grid[sy][sx] === 'stairD') {
            stairTiles.push({ x: sx, y: sy });
          }
        }
      }
      if (!stairTiles.length && !Object.keys(custom).length) {
        // only a room with NO stairs and NO custom doors gets its template
        // stairs back -- the painted plan is otherwise the final word
        tmplStairs.forEach(function (st) {
          if (st.x < m.w && st.y < m.h) {
            m.set(st.x, st.y, st.type);
            stairTiles.push({ x: st.x, y: st.y });
          }
        });
      }
      stairTiles.forEach(function (t) {
        m.stairs[t.x + ',' + t.y] = tmplStairs[0].meta;
      });
    }

    // doors the user pointed at a specific room ("this door leads to...")
    Object.keys(custom).forEach(function (k) {
      var xy = k.split(',');
      var t = m.get(+xy[0], +xy[1]);
      if (t === 'mat' || t === 'door') m.stairs[k] = { goRoom: custom[k] };
    });

    // teacher position
    if (ov.npc && m.npcs.length) {
      m.npcs[0].x = ov.npc.x;
      m.npcs[0].y = ov.npc.y;
    }
  }

  function applyHallOverride(m, ov) {
    if (!ov || !ov.grid || !ov.grid.length) return;

    // remember where the doors and stairwells were, with their wiring
    var tmplDoors = Object.keys(m.doors).map(function (k) {
      var xy = k.split(',');
      return { x: +xy[0], y: +xy[1], meta: m.doors[k] };
    });
    var tmplStairs = Object.keys(m.stairs).map(function (k) {
      var xy = k.split(',');
      return { x: +xy[0], y: +xy[1], type: m.get(+xy[0], +xy[1]), meta: m.stairs[k] };
    });

    m.w = ov.w;
    m.h = ov.h;
    m.grid = ov.grid.map(function (row) { return row.slice(); });
    m.get = function (x, y) {
      return (x >= 0 && x < m.w && y >= 0 && y < m.h) ? m.grid[y][x] : 'void';
    };
    m.set = function (x, y, t) {
      if (x >= 0 && x < m.w && y >= 0 && y < m.h) m.grid[y][x] = t;
    };

    function scan(types) {
      var out = [];
      for (var y = 0; y < m.h; y++) {
        for (var x = 0; x < m.w; x++) {
          if (types.indexOf(m.grid[y][x]) >= 0) out.push({ x: x, y: y });
        }
      }
      return out;
    }
    function rewire(found, tmpl, store, restore) {
      if (!found.length) {
        // never orphan the building: put the originals back
        tmpl.forEach(function (t) {
          restore(t);
          store[t.x + ',' + t.y] = t.meta;
        });
        return;
      }
      var used = {};
      tmpl.forEach(function (t) {
        var best = -1, bd = Infinity;
        found.forEach(function (f, j) {
          if (used[j]) return;
          var d = (f.x - t.x) * (f.x - t.x) + (f.y - t.y) * (f.y - t.y);
          if (d < bd) { bd = d; best = j; }
        });
        if (best >= 0) {
          used[best] = 1;
          store[found[best].x + ',' + found[best].y] = t.meta;
        }
      });
    }

    var custom = ov.doorTargets || {};
    m.doors = {};
    // THE PAINTED MAP IS THE PLAN: template doors come back only if the hall
    // has NO doors at all (a truly empty map). Pinned (custom) doors count as
    // doors, so they never trigger a phantom restore.
    var paintedDoors = scan(['door']);
    if (!paintedDoors.length) {
      tmplDoors.forEach(function (t) {
        m.set(t.x, t.y, 'door');
        m.doors[t.x + ',' + t.y] = t.meta;
      });
    } else {
      var pool = paintedDoors.filter(function (f) { return !custom[f.x + ',' + f.y]; });
      var usedD = {};
      tmplDoors.forEach(function (t) {
        var best = -1, bd = Infinity;
        pool.forEach(function (f, j) {
          if (usedD[j]) return;
          var d = (f.x - t.x) * (f.x - t.x) + (f.y - t.y) * (f.y - t.y);
          if (d < bd) { bd = d; best = j; }
        });
        if (best >= 0) {
          usedD[best] = 1;
          m.doors[pool[best].x + ',' + pool[best].y] = t.meta;
        }
      });
    }
    m.stairs = {};
    rewire(scan(['stairU', 'stairD']), tmplStairs, m.stairs, function (t) { m.set(t.x, t.y, t.type); });
    // custom-destination doors
    Object.keys(custom).forEach(function (k) {
      var xy = k.split(',');
      var t = m.get(+xy[0], +xy[1]);
      if (t === 'door' || t === 'mat') {
        delete m.doors[k];
        m.stairs[k] = { goRoom: custom[k] };
      }
    });
  }

  // ---- assembly -----------------------------------------------------------
  function neighborWalkable(m, x, y) {
    var dirs = [[0, 1, 'down'], [0, -1, 'up'], [-1, 0, 'left'], [1, 0, 'right']];
    for (var i = 0; i < dirs.length; i++) {
      var d = dirs[i];
      var t = m.get(x + d[0], y + d[1]);
      if (T.isWalkable(t) && t !== 'door' && t !== 'mat') {
        return { x: x + d[0], y: y + d[1], dir: d[2] };
      }
    }
    return null;
  }

  function registerCustomRooms() {
    // rooms invented in the editor (baked file + this browser)
    var customs = {};
    Object.keys(G.CUSTOM_ROOMS || {}).forEach(function (k) { customs[k] = G.CUSTOM_ROOMS[k]; });
    try {
      var local = JSON.parse(localStorage.getItem('ashland-custom-rooms') || '{}');
      Object.keys(local).forEach(function (k) {
        if (local[k]) customs[k] = local[k];
        else delete customs[k]; // null tombstone: deleted in the editor
      });
    } catch (e) {}
    Object.keys(customs).forEach(function (id) {
      var c = customs[id];
      if (!c) return; // deleted room tombstone
      if (!G.ROOMS[id]) {
        G.ROOMS[id] = { id: id, name: c.name || 'NEW ROOM', interior: 'classroom', floor: c.floor || 'middle' };
      } else {
        G.ROOMS[id].name = c.name || G.ROOMS[id].name;
        G.ROOMS[id].floor = c.floor || G.ROOMS[id].floor;
      }
      if (G.addCustomTeacher) G.addCustomTeacher(id, c.teacherName);
    });
  }

  // ---- THE PLAYGROUND (recess!) -------------------------------------------
  // A fenced outdoor yard off the LEFT side of the school: mulch up top with
  // the wood stage, picnic tables, trees and the big playground structure;
  // a huge concrete slab below with soccer goals and basketball hoops.
  function buildPlayground() {
    var m = GB('playground', 44, 32);
    m.name = 'THE PLAYGROUND';
    m.outdoor = true;

    // grounds: mulch inside the fence, big concrete play slab in the middle
    m.rect(1, 1, 42, 30, 'mulch');
    m.rect(2, 8, 37, 21, 'concrete');

    // chain-link fence around the yard; the school wall runs down the right
    for (var x = 0; x < 44; x++) { m.set(x, 0, 'fence'); m.set(x, 31, 'fence'); }
    for (var y = 0; y < 32; y++) m.set(0, y, 'fence');
    for (var y2 = 0; y2 < 32; y2++) m.set(43, y2, 'wall');

    // the wood stage (top-left corner, on the mulch)
    m.rect(2, 2, 3, 3, 'woodstage');
    // picnic tables
    m.set(7, 3, 'picnicL'); m.set(8, 3, 'picnicR');
    m.set(9, 5, 'picnicL'); m.set(10, 5, 'picnicR');
    // shade trees
    [[13, 2], [16, 5], [18, 2], [40, 8], [41, 3]].forEach(function (t) {
      m.set(t[0], t[1], 'tree');
    });
    // THE BIG PLAYGROUND (towers, roofs and slides paint over this base)
    m.rect(21, 2, 12, 5, 'playset');
    m.playset = { x: 21, y: 2, w: 12, h: 5 };

    // soccer goals at each end of the slab
    m.set(4, 10, 'goalL'); m.set(5, 10, 'goalR');
    m.set(5, 26, 'goalL'); m.set(6, 26, 'goalR');
    // basketball hoops
    m.set(25, 12, 'bballnet');
    m.set(24, 22, 'bballnet');

    // two stairwell doors back into the school (its left-side stairwells)
    var backIn = [DEST.middle, DEST.top, DEST.basement];
    addStairs(m, [[43, 12], [43, 13]], 'stairU', backIn);
    addStairs(m, [[43, 22], [43, 23]], 'stairU', backIn);
    m.set(43, 11, 'exit');
    m.set(43, 21, 'exit');

    m.spawn = { x: 41, y: 12, dir: 'left' };
    return m;
  }

  function build() {
    registerCustomRooms();
    var maps = {};
    maps.middle = buildMiddle();
    maps.top = buildTop();
    maps.basement = buildBasement();
    maps.playground = buildPlayground();

    var overrides = loadOverrides();
    applyHallOverride(maps.middle, overrides.middle);
    applyHallOverride(maps.top, overrides.top);
    applyHallOverride(maps.basement, overrides.basement);

    // the playground is HIDDEN for now: strip its option from every
    // stairwell in the school. (To bring recess back, restore the old
    // left-side-only rule: only filter when +k.split(',')[0] >= hm.w / 2.)
    ['middle', 'top', 'basement'].forEach(function (hid) {
      var hm = maps[hid];
      Object.keys(hm.stairs).forEach(function (k) {
        var st = hm.stairs[k];
        if (!st.options) return;
        st.options = st.options.filter(function (o) { return o.map !== 'playground'; });
      });
    });

    // A stairwell menu offers FLOORS -- only the two you are not on. Hall
    // edits can reattach the old "stairs down to Dance & Drama" shortcut to
    // half of a two-tile stairwell doorway, so one tile asks TOP/LOWER and
    // its twin asks a one-option "DANCE & DRAMA?" question. Scrub every
    // menu down to real other-floor destinations; a tile left with nothing
    // borrows its doorway twin's menu, and a truly lone dance staircase
    // becomes a walk-straight-in door (Dance & Drama's real entrance at the
    // cafeteria stairs already works that way).
    ['middle', 'top', 'basement'].forEach(function (hid) {
      var hm = maps[hid];
      var keys = Object.keys(hm.stairs).filter(function (k) { return hm.stairs[k].options; });
      keys.forEach(function (k) {
        var seen = {};
        hm.stairs[k].floorOptions = hm.stairs[k].options.filter(function (o) {
          if (!maps[o.map] || !maps[o.map].isHall || o.map === hid) return false;
          if (seen[o.map]) return false;
          seen[o.map] = true;
          return true;
        });
      });
      keys.forEach(function (k) {
        var st = hm.stairs[k];
        if (st.floorOptions.length) { st.options = st.floorOptions; }
        else {
          var xy = k.split(','), x = +xy[0], y = +xy[1];
          var twin = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(function (d) {
            return hm.stairs[(x + d[0]) + ',' + (y + d[1])];
          }).filter(function (n) { return n && n.floorOptions && n.floorOptions.length; })[0];
          if (twin) st.options = twin.floorOptions;
          else if (st.options.some(function (o) { return o.map === 'b-dance'; })) {
            hm.stairs[k] = { goRoom: 'b-dance', pairIndex: 0 };
          }
        }
      });
      keys.forEach(function (k) { if (hm.stairs[k]) delete hm.stairs[k].floorOptions; });
    });
    // older saves painted the court with tiles - the vector court replaces them
    (function (m) {
      var legacy = { gymlineH: 1, gymlineV: 1, gymkey: 1, gymcirTL: 1, gymcirTR: 1, gymcirBL: 1, gymcirBR: 1 };
      for (var y = 0; y < m.h; y++) {
        for (var x = 0; x < m.w; x++) {
          if (legacy[m.grid[y][x]]) m.grid[y][x] = 'gymfloor';
        }
      }
    })(maps.basement);
    // every painted door and stair on a hallway must DO something:
    // - stairs with no wiring become a floor-picker for the other floors
    // - doors with no wiring pass through the wall if there's floor on the
    //   other side, otherwise they lead to the nearest room on the hall
    ['middle', 'top', 'basement'].forEach(function (mid) {
      var m = maps[mid];
      var others = {
        middle: [DEST.top, DEST.basement],
        top: [DEST.middle, DEST.basement],
        basement: [DEST.middle, DEST.top]
      }[mid];
      for (var y = 0; y < m.h; y++) {
        for (var x = 0; x < m.w; x++) {
          var t = m.grid[y][x];
          var key = x + ',' + y;
          if ((t === 'stairU' || t === 'stairD') && !m.stairs[key]) {
            m.stairs[key] = { options: others };
          }
          if (t === 'door' && !m.doors[key] && !m.stairs[key]) {
            // which side does the player approach from?
            var dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            var wired = false;
            for (var d = 0; d < dirs.length && !wired; d++) {
              var ax = x + dirs[d][0], ay = y + dirs[d][1];
              if (!T.isWalkable(m.get(ax, ay))) continue;
              // pass through the wall: first open tile on the far side
              for (var step = 1; step <= 4; step++) {
                var px2 = x - dirs[d][0] * step, py2 = y - dirs[d][1] * step;
                var pt = m.get(px2, py2);
                if (T.isWalkable(pt) && pt !== 'door' && pt !== 'mat' && pt !== 'stairU' && pt !== 'stairD') {
                  m.stairs[key] = { passTo: { x: px2, y: py2 } };
                  wired = true;
                  break;
                }
              }
            }
            if (!wired) {
              // no floor behind it: lead to the closest room on this hall
              var bestRoom = null, bd = Infinity;
              Object.keys(m.doors).forEach(function (dk) {
                var xy = dk.split(',');
                var dd = (x - xy[0]) * (x - xy[0]) + (y - xy[1]) * (y - xy[1]);
                if (dd < bd) { bd = dd; bestRoom = m.doors[dk].roomId; }
              });
              if (bestRoom) m.stairs[key] = { goRoom: bestRoom };
            }
          }
        }
      }
    });

    Object.keys(G.ROOMS).forEach(function (id) {
      var room = G.ROOMS[id];
      if (room.noInterior) return; // e.g. the gym lives on the basement map itself
      maps[id] = INTERIOR_BUILDERS[room.interior](room);
      maps[id].name = room.name;
      maps[id].isHall = false;
      applyOverride(maps[id], overrides[id], id);
    });

    // Mr. Love works alongside Mr. Richards in room 216
    if (maps['t-216'] && G.TEACHERS['t-216b']) {
      maps['t-216'].npcs.push({ kind: 'teacher', roomId: 't-216b', x: 10, y: 4 });
    }

    // ---- support staff: custodians, aides and helpers ---------------------
    // opts: {x, y} preferred tile (nudged to the nearest open one), or omit
    // for a random open tile; {zone} limits where random picks may land
    function placeStaff(m, id, opts) {
      if (!m || !G.TEACHERS[id]) return;
      opts = opts || {};
      function doorish(t2) {
        return t2 === 'mat' || t2 === 'door' || t2 === 'stairU' || t2 === 'stairD';
      }
      function ok(x, y) {
        var t2 = m.get(x, y);
        if (!T.isWalkable(t2) || doorish(t2)) return false;
        // keep a one-tile buffer around every doorway so a staff member
        // dropped here can never stand in front of a door and block it
        if (doorish(m.get(x + 1, y)) || doorish(m.get(x - 1, y)) ||
            doorish(m.get(x, y + 1)) || doorish(m.get(x, y - 1))) return false;
        if (opts.zone && !opts.zone(x, y, t2)) return false;
        for (var i = 0; i < m.npcs.length; i++) {
          if (m.npcs[i].x === x && m.npcs[i].y === y) return false;
        }
        return true;
      }
      var sx = opts.x, sy = opts.y;
      if (sx === undefined) {
        // a random spot: custodians start somewhere new every day
        for (var tries = 0; tries < 500 && sx === undefined; tries++) {
          var rx = 1 + Math.floor(Math.random() * (m.w - 2));
          var ry = 1 + Math.floor(Math.random() * (m.h - 2));
          if (ok(rx, ry)) { sx = rx; sy = ry; }
        }
      } else if (!ok(sx, sy)) {
        var found = false;
        for (var r = 1; r < Math.max(m.w, m.h) && !found; r++) {
          for (var dy = -r; dy <= r && !found; dy++) {
            for (var dx = -r; dx <= r && !found; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
              if (ok(sx + dx, sy + dy)) { sx += dx; sy += dy; found = true; }
            }
          }
        }
        if (!found) return;
      }
      if (sx !== undefined) m.npcs.push({ kind: 'teacher', roomId: id, x: sx, y: sy, stay: !!opts.stay });
    }

    // keep middle-floor staff clear of Eddie's corner (33,23), where the
    // student spawns -- nobody should be crowding the mascot at the start
    var awayFromEddie = function (x, y) { return Math.max(Math.abs(x - 33), Math.abs(y - 23)) > 7; };
    // the custodial crew (plus Ms. Kay Jackson) roams the top floor
    placeStaff(maps.top, 'staff-mellow');
    placeStaff(maps.top, 'staff-rampulla');
    placeStaff(maps.top, 'staff-perry');
    placeStaff(maps.top, 'staff-kjackson');
    // Mrs. Stanfield roams the top-floor hallway with the custodial crew
    placeStaff(maps.top, 'staff-stanfield');
    // support staff wandering the middle-floor hallway (away from the spawn)
    placeStaff(maps.middle, 'staff-zimmerman', { zone: awayFromEddie });
    placeStaff(maps.middle, 'staff-seivers', { zone: awayFromEddie });
    // ...and more roaming the upstairs halls (they used to drift into the gym)
    placeStaff(maps.middle, 'staff-shadler', { zone: awayFromEddie });
    placeStaff(maps.top, 'staff-helton');
    placeStaff(maps['m-caf'], 'staff-marsh', { x: 2, y: 15 });
    // the kitchen crew works behind the serving counter
    placeStaff(maps['m-caf'], 'staff-haskins', { x: 11, y: 2 });
    placeStaff(maps['m-caf'], 'staff-taylor', { x: 11, y: 4 });
    placeStaff(maps['m-caf'], 'staff-martin', { x: 11, y: 6 });
    // Ms. Kirk has the gym to herself now; the rest of the PE/music crew roam
    // the upstairs hallways with everyone else
    placeStaff(maps.middle, 'staff-jackson', { zone: awayFromEddie });
    placeStaff(maps.top, 'staff-elshaarawy');
    // band and orchestra roam the halls too
    placeStaff(maps.top, 'staff-baker');
    placeStaff(maps.middle, 'staff-komprs', { zone: awayFromEddie });
    placeStaff(maps['t-lib'], 'staff-hurt', { x: 10, y: 10 });
    // Room 234 is closed until it's staffed, so Mr. Farmer walks the top halls
    placeStaff(maps.top, 'staff-farmer');
    placeStaff(maps['t-224'], 'staff-garcia', { x: 9, y: 6 });

    // if a teacher's start tile is buried under furniture (template says the
    // middle of the room, but edited rooms vary), nudge them to the nearest
    // open tile
    Object.keys(G.ROOMS).forEach(function (id) {
      var im = maps[id];
      if (!im) return;
      im.npcs.forEach(function (n) {
        var ok = function (x, y) {
          var t = im.get(x, y);
          return T.isWalkable(t) && t !== 'mat' && t !== 'door' && t !== 'stairU' && t !== 'stairD';
        };
        if (ok(n.x, n.y)) return;
        for (var r = 1; r < Math.max(im.w, im.h); r++) {
          for (var dy = -r; dy <= r; dy++) {
            for (var dx = -r; dx <= r; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
              if (ok(n.x + dx, n.y + dy)) { n.x += dx; n.y += dy; return; }
            }
          }
        }
      });
    });

    // Officer Garth, our friendly school resource officer, has his own desk
    // area on the FAR LEFT of The Office -- he stands by his big chair (the
    // one with the computers), not next to Mrs. Coleman. Prefers the tile
    // beside his chair; spirals to the nearest open tile if the room's been
    // repainted.
    (function (m) {
      if (!m) return;
      function ok(x, y) {
        var t = m.get(x, y);
        if (!T.isWalkable(t) || t === 'mat' || t === 'door' || t === 'stairU' || t === 'stairD') return false;
        for (var i = 0; i < m.npcs.length; i++) {
          if (m.npcs[i].x === x && m.npcs[i].y === y) return false;
        }
        return true;
      }
      // his chair: the leftmost bigchair in the room (fall back to a spot
      // on the left side of the room)
      var chair = null;
      for (var y = 1; y < m.h - 1; y++) {
        for (var x = 1; x < m.w - 1; x++) {
          if (m.get(x, y) === 'bigchair' && (!chair || x < chair.x)) chair = { x: x, y: y };
        }
      }
      var sx = chair ? chair.x - 1 : 2, sy = chair ? chair.y : Math.floor(m.h / 2);
      if (!ok(sx, sy)) {
        var found = false;
        for (var r = 1; r < Math.max(m.w, m.h) && !found; r++) {
          for (var dy = -r; dy <= r && !found; dy++) {
            for (var dx = -r; dx <= r && !found; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
              if (ok(sx + dx, sy + dy)) { sx += dx; sy += dy; found = true; }
            }
          }
        }
        if (!found) return;
      }
      m.npcs.push({ kind: 'officer', x: sx, y: sy });
    })(maps['m-front']);

    // pair hallway doors with interior exits
    var returns = {}; // roomId:exitIndex -> where you pop out in the hallway
    var entries = {}; // roomId:exitIndex -> where you appear inside the room
    ['middle', 'top', 'basement'].forEach(function (mid) {
      var m = maps[mid];
      Object.keys(m.doors).forEach(function (key) {
        var d = m.doors[key];
        var xy = key.split(',');
        var x = +xy[0], y = +xy[1];
        var out = neighborWalkable(m, x, y);
        var rk = d.roomId + ':' + d.exitIndex;
        if (out && !returns[rk]) {
          returns[rk] = { map: mid, x: out.x, y: out.y, dir: out.dir };
        }
      });
    });
    // A room numbers its doors top-to-bottom (then left-to-right) -- the same
    // order the hallway sorts its door clusters in below. Without this the
    // library's TOP door could be door 1 while the hall's top door is door 0,
    // so walking in the top door dropped you at the bottom of the room.
    Object.keys(G.ROOMS).forEach(function (id) {
      var im = maps[id];
      if (!im || !im.exitList || im.exitList.length < 2) return;
      var order = im.exitList.map(function (e, i) { return { e: e, i: i }; });
      order.sort(function (a, b) { return (a.e.y - b.e.y) || (a.e.x - b.e.x); });
      var oldClusters = im._exitClusters || {};
      var newClusters = {};
      im.exitList = order.map(function (o, ni) {
        if (oldClusters[o.i]) newClusters[ni] = oldClusters[o.i];
        return o.e;
      });
      im._exitClusters = newClusters;
    });

    Object.keys(G.ROOMS).forEach(function (id) {
      var im = maps[id];
      if (!im) return;
      im.exitList.forEach(function (e, idx) {
        var inn = neighborWalkable(im, e.x, e.y);
        if (inn) entries[id + ':' + idx] = { map: id, x: inn.x, y: inn.y, dir: inn.dir };
        im.stairs[e.x + ',' + e.y] = { exit: true, roomId: id, exitIndex: idx };
      });
      // every tile of a multi-tile doorway shares the same exit number
      Object.keys(im._exitClusters || {}).forEach(function (cidx) {
        im._exitClusters[cidx].forEach(function (t) {
          im.stairs[t[0] + ',' + t[1]] = { exit: true, roomId: id, exitIndex: +cidx };
        });
      });
      // custom rooms may only have custom-destination doors - still need a way in
      if (!entries[id + ':0']) {
        outer:
        for (var y = 0; y < im.h; y++) {
          for (var x = 0; x < im.w; x++) {
            if (im.grid[y][x] === 'mat') {
              var inn2 = neighborWalkable(im, x, y);
              if (inn2) { entries[id + ':0'] = { map: id, x: inn2.x, y: inn2.y, dir: inn2.dir }; break outer; }
            }
          }
        }
      }
      // still nothing? (stairs-only rooms like Dance & Drama that get pointed
      // at by a custom door) - land just inside the room's own exit (its
      // painted _back door or stairs), or failing that any open tile
      if (!entries[id + ':0']) {
        var best = null;
        Object.keys(im.stairs).forEach(function (sk) {
          if (best) return;
          var sxy = sk.split(',');
          var inn3 = neighborWalkable(im, +sxy[0], +sxy[1]);
          if (inn3) best = { map: id, x: inn3.x, y: inn3.y, dir: inn3.dir };
        });
        for (var fy2 = 0; fy2 < im.h && !best; fy2++) {
          for (var fx2 = 0; fx2 < im.w && !best; fx2++) {
            var ft2 = im.grid[fy2][fx2];
            if (T.isWalkable(ft2) && ft2 !== 'mat' && ft2 !== 'door' && ft2 !== 'stairU' && ft2 !== 'stairD') {
              best = { map: id, x: fx2, y: fy2, dir: 'down' };
            }
          }
        }
        if (best) entries[id + ':0'] = best;
      }
    });

    // custom-linked doors (goRoom) get proper PAIRING: each cluster of
    // adjacent door tiles claims one of the room's entrances, so going in
    // door 2 puts you at mat 2, and mat 2 brings you back out of door 2
    ['middle', 'top', 'basement'].forEach(function (mid) {
      var hm = maps[mid];
      var clusters = {};
      Object.keys(hm.stairs).forEach(function (k) {
        var st = hm.stairs[k];
        if (!st.goRoom || !G.ROOMS[st.goRoom]) return;
        if (maps[st.goRoom] && maps[st.goRoom].isHall) return;
        var xy = k.split(',');
        var x = +xy[0], y = +xy[1];
        var list = clusters[st.goRoom] = clusters[st.goRoom] || [];
        var hit = null;
        for (var ci = 0; ci < list.length && !hit; ci++) {
          if (list[ci].tiles.some(function (t) { return Math.abs(t[0] - x) + Math.abs(t[1] - y) <= 2; })) hit = list[ci];
        }
        if (hit) hit.tiles.push([x, y]);
        else list.push({ tiles: [[x, y]] });
      });
      Object.keys(clusters).forEach(function (rid) {
        var avail = Object.keys(entries)
          .filter(function (k) { return k.indexOf(rid + ':') === 0; })
          .map(function (k) { return +k.split(':')[1]; })
          .sort(function (a, b) { return a - b; });
        var taken = {};
        Object.keys(returns).forEach(function (k) {
          if (k.indexOf(rid + ':') === 0) taken[+k.split(':')[1]] = 1;
        });
        clusters[rid].sort(function (a, b) {
          return (a.tiles[0][1] - b.tiles[0][1]) || (a.tiles[0][0] - b.tiles[0][0]);
        });
        clusters[rid].forEach(function (c) {
          var idx;
          for (var ai = 0; ai < avail.length; ai++) {
            if (!taken[avail[ai]]) { idx = avail[ai]; break; }
          }
          if (idx === undefined) idx = avail.length ? avail[0] : 0;
          taken[idx] = 1;
          c.tiles.forEach(function (t) {
            hm.stairs[t[0] + ',' + t[1]].pairIndex = idx;
          });
          if (!returns[rid + ':' + idx]) {
            var out = neighborWalkable(hm, c.tiles[0][0], c.tiles[0][1]);
            if (out) returns[rid + ':' + idx] = { map: mid, x: out.x, y: out.y, dir: out.dir };
          }
        });
      });
    });

    // Doors joining two rooms directly (the nurse's office <-> the front
    // office): step through one and you should arrive beside its partner on
    // the far side, not at whichever door that room happens to number 0.
    // Runs last so the hallway's doors have already claimed their entries.
    Object.keys(G.ROOMS).forEach(function (aid) {
      var am = maps[aid];
      if (!am || am.isHall) return;
      Object.keys(am.stairs).forEach(function (ak) {
        var ast = am.stairs[ak];
        var bid = ast.goRoom;
        var bm = bid && maps[bid];
        if (!bm || bm.isHall || !G.ROOMS[bid] || ast.pairIndex !== undefined) return;
        // the door in B that points back at A
        var bk = Object.keys(bm.stairs).filter(function (k) {
          return bm.stairs[k].goRoom === aid;
        })[0];
        if (!bk) return;
        var bxy = bk.split(',');
        var inn = neighborWalkable(bm, +bxy[0], +bxy[1]);
        if (!inn) return;
        var idx = 0;
        while (entries[bid + ':' + idx]) idx++; // a fresh slot, never a hallway's
        entries[bid + ':' + idx] = { map: bid, x: inn.x, y: inn.y, dir: inn.dir };
        ast.pairIndex = idx;
      });
    });

    // Ms. Cruse, the bookkeeper, stands just outside her office door and
    // stays put -- students can't go in, so she comes out. The door's real
    // spot comes from the (editor-made) hallway, not the addDoor above.
    var bk = returns['m-eagles:0'];
    if (bk && bk.map === 'middle') {
      var bdx = bk.dir === 'right' ? 1 : bk.dir === 'left' ? -1 : 0;
      var bdy = bk.dir === 'down' ? 1 : bk.dir === 'up' ? -1 : 0;
      placeStaff(maps.middle, 'staff-cruse', { x: bk.x + bdx, y: bk.y + bdy, stay: true });
      var bkNpc = maps.middle.npcs[maps.middle.npcs.length - 1];
      if (bkNpc && bkNpc.roomId === 'staff-cruse') bkNpc.dir = bk.dir;
    } else {
      placeStaff(maps.middle, 'staff-cruse', { stay: true });
    }
    // the ZELDA secret, wired last so nothing above ever walks over it
    maps[SECRET_ID] = buildSecret();
    var secretSpot = findSecretSpot(maps.middle);
    var secretOpen = false;
    var roofOpen = false;

    G.Maps = {
      all: maps, returns: returns, entries: entries, hallOf: hallOf,
      secret: {
        id: SECRET_ID,
        // the hallway tile the cave mouth opens in (where the poof goes)
        at: secretSpot ? { map: 'middle', x: secretSpot.x, y: secretSpot.y } : null,
        // where the player pops back out: the hallway tile below the board
        exitTo: secretSpot
          ? { map: 'middle', x: secretSpot.x, y: secretSpot.y + 1, dir: 'down' }
          : null,
        isOpen: function () { return secretOpen; },
        // put the cave back the way it was found (the pencil returns)
        restock: function () { stockSecret(maps[SECRET_ID]); },
        // The secret inside the secret: ZELDA typed in the cave opens a hole
        // in its roof, straight up from the old man, into the ERROR room.
        roof: { x: 9, y: 1 },
        roofIsOpen: function () { return roofOpen; },
        openRoof: function () {
          if (roofOpen) return false;
          roofOpen = true;
          var m = maps[SECRET_ID];
          m.set(9, 0, 'caveblack');
          m.set(9, 1, 'caveblack');
          m.stairs['9,0'] = { errorIn: true };
          m.stairs['9,1'] = { errorIn: true };
          return true;
        },
        // turn the bulletin board into a cave mouth. Returns false if the
        // secret is already open (or there was no board to open).
        reveal: function () {
          if (secretOpen || !secretSpot) return false;
          secretOpen = true;
          maps.middle.set(secretSpot.x, secretSpot.y, 'zeldahole');
          maps.middle.stairs[secretSpot.x + ',' + secretSpot.y] = { secretIn: true };
          return true;
        }
      }
    };
  }

  // Which hallway a room actually opens onto. Almost always its own floor,
  // but a room reached through another room's door would route wrong if we
  // trusted the floor label alone, so ask the saved return point first.
  function hallOf(roomId) {
    var back = (G.Maps.returns || {})[roomId + ':0'];
    if (back && back.map) return back.map;
    var r = G.ROOMS[roomId];
    return r ? r.floor : null;
  }

  // the big playground structure: towers, roofs, monkey bars and the slide,
  // painted across the playset tiles (same trick as the basketball court)
  G.drawPlayset = function (ctx, s, r) {
    var x0 = r.x * s, y0 = r.y * s, w = r.w * s, h = r.h * s;
    // deck border
    ctx.fillStyle = '#2e53b4';
    ctx.fillRect(x0, y0, w, 3);
    ctx.fillRect(x0, y0 + h - 3, w, 3);
    ctx.fillRect(x0, y0, 3, h);
    ctx.fillRect(x0 + w - 3, y0, 3, h);
    // left tower with a green pointed roof
    ctx.fillStyle = '#f0c53a';
    ctx.fillRect(x0 + 8, y0 + 8, 26, h - 16);
    ctx.fillStyle = '#1e7a3c';
    ctx.beginPath();
    ctx.moveTo(x0 + 4, y0 + 14);
    ctx.lineTo(x0 + 21, y0 + 2);
    ctx.lineTo(x0 + 38, y0 + 14);
    ctx.closePath();
    ctx.fill();
    // right tower with roof
    ctx.fillStyle = '#f0c53a';
    ctx.fillRect(x0 + w - 34, y0 + 8, 26, h - 16);
    ctx.fillStyle = '#1e7a3c';
    ctx.beginPath();
    ctx.moveTo(x0 + w - 38, y0 + 14);
    ctx.lineTo(x0 + w - 21, y0 + 2);
    ctx.lineTo(x0 + w - 4, y0 + 14);
    ctx.closePath();
    ctx.fill();
    // monkey bars between the towers
    ctx.fillStyle = '#c9c9c4';
    ctx.fillRect(x0 + 34, y0 + 16, w - 68, 3);
    for (var bx = x0 + 38; bx < x0 + w - 38; bx += 8) {
      ctx.fillRect(bx, y0 + 19, 2, 10);
    }
    // the big yellow slide swooping off the right tower
    ctx.fillStyle = '#f0c53a';
    ctx.beginPath();
    ctx.moveTo(x0 + w - 26, y0 + h - 30);
    ctx.quadraticCurveTo(x0 + w - 14, y0 + h - 8, x0 + w - 6, y0 + h - 6);
    ctx.lineTo(x0 + w - 6, y0 + h - 14);
    ctx.quadraticCurveTo(x0 + w - 12, y0 + h - 16, x0 + w - 16, y0 + h - 30);
    ctx.closePath();
    ctx.fill();
    // climbing wall dots on the left tower
    ['#c43a3a', '#3a63c4', '#2e8f57', '#e06a92'].forEach(function (c, i) {
      ctx.fillStyle = c;
      ctx.fillRect(x0 + 12 + i * 5, y0 + 14 + (i % 2) * 6, 3, 3);
    });
  };

  G.buildMaps = build;

  // ---- the basketball court, drawn as real court lines --------------------
  // (tile art can't do smooth arcs; this draws over the basement's gym floor)
  // geometry is in TILE units x scale, so the game (16px) and editor (32px)
  // render the identical court
  G.drawCourtLines = function (ctx, s) {
    function X(v) { return v * s; }
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // shaded lanes (the "paint")
    ctx.fillStyle = 'rgba(96, 64, 28, 0.30)';
    ctx.fillRect(X(22), X(15.5), X(5), X(6));
    ctx.fillRect(X(39), X(15.5), X(5), X(6));

    ctx.strokeStyle = 'rgba(248, 245, 235, 0.95)';
    ctx.lineWidth = Math.max(2, Math.round(s / 10));

    // boundary
    ctx.strokeRect(X(22), X(12), X(22), X(13));
    // half-court line + center circle
    ctx.beginPath(); ctx.moveTo(X(33), X(12)); ctx.lineTo(X(33), X(25)); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(33), X(18.5), X(1.8), 0, Math.PI * 2); ctx.stroke();
    // keys
    ctx.strokeRect(X(22), X(15.5), X(5), X(6));
    ctx.strokeRect(X(39), X(15.5), X(5), X(6));
    // free-throw circles
    ctx.beginPath(); ctx.arc(X(27), X(18.5), X(1.8), 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(39), X(18.5), X(1.8), 0, Math.PI * 2); ctx.stroke();
    // three-point arcs (with the short straight bits at the baselines)
    var a = 1.25, r = 6.8;
    var ey = 6.8 * Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(X(22), X(18.5 - ey));
    ctx.arc(X(22.4), X(18.5), X(r), -a, a);
    ctx.lineTo(X(22), X(18.5 + ey));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(X(44), X(18.5 + ey));
    ctx.arc(X(43.6), X(18.5), X(r), Math.PI - a, Math.PI + a);
    ctx.lineTo(X(44), X(18.5 - ey));
    ctx.stroke();
    // lane hash marks
    ctx.lineWidth = Math.max(1, Math.round(s / 14));
    [23.6, 24.6, 25.6].forEach(function (hx) {
      [hx, 66 - hx].forEach(function (x) {
        ctx.beginPath(); ctx.moveTo(X(x), X(15.1)); ctx.lineTo(X(x), X(15.5)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(x), X(21.5)); ctx.lineTo(X(x), X(21.9)); ctx.stroke();
      });
    });
    ctx.restore();
  };
})();
