/*:
 * @target MZ
 * @plugindesc Router debug terminals — R0 TTL (green), R1 logic gate (amber), signal relay (cyan)
 * @author Livia
 * @url
 *
 * @param winSwitchId
 * @text Win switch (fallback)
 * @desc Used only for puzzles with no per-puzzle switch below and no winSwitchId in Puzzle definitions JSON. Set to 0 to skip.
 * @type switch
 * @default 0
 *
 * @param winSwitchIdR0
 * @text Win switch — r0_ttl (R0 TTL)
 * @desc Switch turned ON when r0_ttl is solved. Overrides built-in puzzle default; ignored if Puzzle definitions JSON sets winSwitchId for this puzzle.
 * @type switch
 * @default 0
 *
 * @param winSwitchIdR1
 * @text Win switch — r1_logicgate (R1 gate)
 * @desc Switch turned ON when r1_logicgate is solved. Overrides built-in puzzle default; ignored if Puzzle definitions JSON sets winSwitchId for this puzzle.
 * @type switch
 * @default 0
 *
 * @param winSwitchIdRelay
 * @text Win switch — signal_relay (RELAY)
 * @desc Switch turned ON when signal_relay is solved. Overrides built-in puzzle default; ignored if Puzzle definitions JSON sets winSwitchId for this puzzle.
 * @type switch
 * @default 0
 *
 * @param fontSize
 * @text Font size
 * @type number
 * @min 12
 * @max 28
 * @default 14
 *
 * @param typewriterFramesPerChar
 * @text Typewriter speed (frames per char)
 * @desc Lower = faster. 60 ≈ 1 char/sec at 60fps when set to 1.
 * @type number
 * @min 1
 * @max 10
 * @default 2
 *
 * @param playTypewriterSe
 * @text Play SE each typewriter char
 * @desc If true, plays "Typewriter SE name" once per character during boot typing (scene-driven boot and window-driven boot).
 * @type boolean
 * @default false
 *
 * @param typewriterSeName
 * @text Typewriter SE name (database)
 * @desc Only used if Play SE is true. Leave blank for none.
 * @type string
 * @default
 *
 * @param playPuzzleWinSe
 * @text Play SE when puzzle solved
 * @desc If true, plays the sound below once when the success sequence finishes (correct fix).
 * @type boolean
 * @default false
 *
 * @param puzzleWinSeName
 * @text Puzzle solved SE name
 * @desc Name of the SE in the database (e.g. Fanfare1). Only used if "Play SE when puzzle solved" is on.
 * @type string
 * @default
 *
 * @param puzzleWinSeVolume
 * @text Puzzle solved SE volume
 * @type number
 * @min 0
 * @max 100
 * @default 90
 *
 * @param puzzleWinSePitch
 * @text Puzzle solved SE pitch
 * @type number
 * @min 50
 * @max 150
 * @default 100
 *
 * @param puzzlesJson
 * @text Puzzle definitions (JSON)
 * @desc Overrides built-in puzzles if non-empty. See plugin help header in .js file for schema.
 * @type multiline_string
 * @default
 *
 * @command OpenRouterTerminal
 * @text Open router ASM terminal
 * @desc Pushes the terminal scene for the given puzzle id.
 *
 * @arg routerId
 * @text Router id (label only)
 * @type string
 * @default R0
 *
 * @arg puzzleId
 * @text Puzzle id
 * @type string
 * @default r0_ttl
 * @desc Built-in: r0_ttl (Computer Architecture), r1_logicgate (Digital Systems), signal_relay (Telecommunications).
 *
 * @arg winSwitchOverride
 * @text Win switch (this session)
 * @desc If set (>0), this switch is turned ON when the player solves the puzzle (highest priority). Use 0 to use the puzzle's configured win switch (per-puzzle plugin params or JSON).
 * @type switch
 * @default 0
 *
 * @command CloseRouterTerminal
 * @text Close router ASM terminal
 * @desc Pops the scene if the router terminal is on top.
 */

/* global PluginManager, SceneManager, Scene_Base, Scene_Map, Window_Base, Graphics, AudioManager, $gameSwitches, $gameMap, Game_Player, Rectangle, Sprite, Bitmap */

(() => {
    "use strict";

    const PLUGIN_NAME = "Livia_RouterAsmTerminalMZ";
    const params = PluginManager.parameters(PLUGIN_NAME);

    const winSwitchId = Number(params.winSwitchId || 0);
    const winSwitchIdR0 = Number(params.winSwitchIdR0 || 0);
    const winSwitchIdR1 = Number(params.winSwitchIdR1 || 0);
    const winSwitchIdRelay = Number(params.winSwitchIdRelay || 0);
    const WIN_SWITCH_BY_PUZZLE_ID = {
        r0_ttl: winSwitchIdR0,
        r1_logicgate: winSwitchIdR1,
        signal_relay: winSwitchIdRelay,
    };
    const fontSize = Number(params.fontSize || 14);
    const twFrames = Number(params.typewriterFramesPerChar || 2);
    const playTypewriterSe =
        params.playTypewriterSe === true || String(params.playTypewriterSe || "").toLowerCase() === "true";
    const typewriterSeName = String(params.typewriterSeName || "").trim();
    const playPuzzleWinSe = params.playPuzzleWinSe === "true";

    function playTypewriterTickSe() {
        if (!playTypewriterSe || !typewriterSeName) return;
        if (typeof AudioManager === "undefined" || !AudioManager.playSe) return;
        AudioManager.playSe({
            name: typewriterSeName,
            volume: 22,
            pitch: 100,
            pan: 0,
        });
    }

    const puzzleWinSeName = String(params.puzzleWinSeName || "").trim();
    const puzzleWinSeVolume = Math.max(0, Math.min(100, Number(params.puzzleWinSeVolume || 90)));
    const puzzleWinSePitch = Math.max(50, Math.min(150, Number(params.puzzleWinSePitch || 100)));
    const puzzlesJsonParam = String(params.puzzlesJson || "").trim();

    function playPuzzleWinSeIfConfigured() {
        if (!playPuzzleWinSe || !puzzleWinSeName) return;
        if (typeof AudioManager === "undefined" || !AudioManager.playSe) return;
        AudioManager.playSe({
            name: puzzleWinSeName,
            volume: puzzleWinSeVolume,
            pitch: puzzleWinSePitch,
            pan: 0,
        });
    }

    const COLOR_SCHEMES = {
        green: {
            bg: "#0a0a0a",
            normal: "#00ff00",
            normalDim: "#00cc00",
            okHi: "#66ff66",
            err: "#ff3333",
            errSoft: "#ff6666",
            warn: "#ffaa00",
            comment: "#666666",
            prompt: "#00ff00",
            dim: "#44aa44",
            chrome: "#00ff00",
            chromeDim: "#00aa00",
            titleFill: "#003300",
            titleText: "#00ff00",
            halted: "#ff3333",
            bugHighlightFill: "#330000",
            bugHighlightStroke: "#ff3333",
        },
        amber: {
            bg: "#0a0a0a",
            normal: "#ffb000",
            normalDim: "#cc8800",
            okHi: "#ffdd44",
            err: "#ff3333",
            errSoft: "#ff6666",
            warn: "#ffaa00",
            comment: "#776644",
            prompt: "#ffb000",
            dim: "#aa8844",
            chrome: "#ffb000",
            chromeDim: "#cc8800",
            titleFill: "#332200",
            titleText: "#ffb000",
            halted: "#ff3333",
            bugHighlightFill: "#332200",
            bugHighlightStroke: "#ffb000",
        },
        cyan: {
            bg: "#0a0a0a",
            normal: "#00ccff",
            normalDim: "#0099cc",
            okHi: "#66ddff",
            err: "#ff3333",
            errSoft: "#ff6666",
            warn: "#ffaa00",
            comment: "#446677",
            prompt: "#00ccff",
            dim: "#336688",
            chrome: "#00ccff",
            chromeDim: "#007799",
            titleFill: "#002233",
            titleText: "#00ccff",
            halted: "#ff3333",
            bugHighlightFill: "#001a26",
            bugHighlightStroke: "#00ccff",
        },
    };

    const COL = COLOR_SCHEMES.green;

    const TITLE_BAR_H = 32;
    const STATUS_BAR_H = 22;
    const OUTER_STROKE = 2;
    const CONTENT_PAD = 20;
    const CURSOR_BLINK_FRAMES = 30;

    const COL_ASM_ADDR = 60;
    const COL_ASM_OP = 180;
    const COL_ASM_OPS = 290;
    const COL_ASM_CM = 460;

    let _routerTerminalPlayerLockInstalled = false;
    function installRouterTerminalPlayerLock() {
        if (_routerTerminalPlayerLockInstalled) return;
        _routerTerminalPlayerLockInstalled = true;
        const _Game_Player_canMove = Game_Player.prototype.canMove;
        Game_Player.prototype.canMove = function () {
            if ($gameMap && $gameMap._terminalActive) return false;
            return _Game_Player_canMove.call(this);
        };
    }
    installRouterTerminalPlayerLock();

    let _routerTerminalMenuLockInstalled = false;
    function installRouterTerminalMenuLock() {
        if (_routerTerminalMenuLockInstalled) return;
        _routerTerminalMenuLockInstalled = true;
        const _Scene_Map_isMenuCalled = Scene_Map.prototype.isMenuCalled;
        Scene_Map.prototype.isMenuCalled = function () {
            if ($gameMap && $gameMap._terminalActive) return false;
            return _Scene_Map_isMenuCalled.call(this);
        };
    }
    installRouterTerminalMenuLock();

    /**
     * Puzzle schema (each key is puzzleId):
     * {
     *   "r0_ttl": {
     *     "routerLabel": "R0",
     *     "bootLines": [ { "text": "...", "color": "normal|err|warn|comment" }, ... ],
     *     "codeBlock": "multiline string shown after boot (typewriter)",
     *     "inspect": { "0x01": "detail...", "0x02": "..." },
     *     "buggyAddress": "0x03",
     *     "correctOpcode": "SUB",
     *     "correctOperands": "R1, R2",
     *     "successMessages": ["...", "..."],
     *     "failureTestExpected": 9,
     *     "winSwitchId": 0
     *   }
     * }
     *
     * Win switch priority when the puzzle is solved:
     *   1) OpenRouterTerminal → "Win switch (this session)" (event override)
     *   2) Puzzle field "winSwitchId" if set in Puzzle definitions JSON
     *   3) Plugin Manager per-puzzle switches (winSwitchIdR0, winSwitchIdR1, …)
     *   4) Plugin Manager "Win switch (fallback)" for any other puzzle id
     * The switch is set ON when the success sequence finishes. It is also set again on successful exit (harmless duplicate).
     * Optional global sound: enable "Play SE when puzzle solved" in plugin parameters and set the SE name (plays once when the success sequence completes).
     */
    const BUILTIN_PUZZLES = {
        r0_ttl: {
            routerLabel: "R0",
            bootLines: [],
            inspectRows: {
                "0x01": {
                    code: "MOV R1, 10",
                    status: "VALID",
                    note: "Loads TTL value into R1.",
                },
                "0x02": {
                    code: "MOV R2, 1",
                    status: "VALID",
                    note: "Loads decrement amount into R2.",
                },
                "0x03": {
                    code: "ADD R1, R2",
                    status: "FAULTY",
                    note: "Causes TTL to INCREASE instead of decrease (R1 = 10+1 = 11).",
                },
                "0x04": {
                    code: "STORE R1",
                    status: "VALID",
                    note: "Stores result to packet metadata.",
                },
            },
            codeBlock: [
                "; Router R0 packet processing",
                "; A packet arrives with TTL = 10",
                "; Decrement TTL by 1",
                "",
                "0x01:   MOV    R1, 10    ; incoming TTL",
                "0x02:   MOV    R2, 1     ; decrement amount",
                "0x03:   ADD    R1, R2",
                "0x04:   STORE  R1",
                "",
                "DIAGNOSTIC REPORT:",
                "  EXPECTED OUTPUT:  9   (TTL after 1 hop)",
                "  ACTUAL OUTPUT:    11  (packet corrupted!)",
                "  PACKETS DROPPED:  247",
                "",
            ].join("\n"),
            inspect: {
                "0x01": "Loads immediate TTL value (10) into register R1.",
                "0x02": "Loads decrement amount (1) into R2.",
                "0x03": "BUG: Uses ADD instead of SUB — TTL increases instead of decreasing.",
                "0x04": "Writes final TTL from R1 back to packet metadata.",
            },
            buggyAddress: "0x03",
            correctOpcode: "SUB",
            correctOperands: "R1, R2",
            successMessages: [
                "> Replacement accepted: SUB R1, R2",
                "> Recompiling firmware...",
                "> Test packet: TTL=10 → output: 9 ✓",
                "> R0 STATUS: ONLINE",
            ],
            failureTestExpected: 9,
            winSwitchId: 0,
            colorScheme: "green",
            menuType: "two-step",
        },
        r1_logicgate: {
            routerLabel: "R1",
            titleText: "R1 :: LOGIC GATE DIAGNOSTICS",
            colorScheme: "amber",
            menuType: "single",
            layoutType: "twoColumn",
            statusBarStyle: "areaList",
            statusBarAreaList: "10, 20",
            statusBarLine: "R1 | STATUS: HALTED | UPTIME: --:--:-- | AREAS: 10, 20",
            bootLines: [],
            sections: {
                header: [
                    "> analyzing forwarding decision circuit...",
                    "> unknown gate type detected -- IDENTIFY REQUIRED",
                    "; Forwarding logic for incoming packets",
                    "; A = link status (1 = active, 0 = inactive)",
                    "; B = destination known (1 = yes, 0 = no)",
                    "; OUT = forward packet? (1 = forward, 0 = drop)",
                ],
                leftColumn: {
                    title: "TRUTH TABLE",
                    content: [
                        "  A | B | OUT",
                        " ---|---|----",
                        "  0 | 0 |  0",
                        "  0 | 1 |  0",
                        "  1 | 0 |  0",
                        "  1 | 1 |  1",
                    ],
                },
                rightColumn: {
                    title: "CIRCUIT DIAGRAM",
                    content: [
                        "  A ----+",
                        "        | ??? |---- OUT",
                        "  B ----+",
                    ],
                },
                footer: [
                    "DIAGNOSTIC REPORT:",
                    "  Gate type:        UNKNOWN",
                    "  Test cases:       4/4 require correct gate",
                    "  Forwarding logic: OFFLINE",
                ],
            },
            codeBlock: "",
            menuTitle: ">> Identify the gate type:",
            menuOptions: [
                { text: "AND", correct: true },
                { text: "OR", correct: false },
                { text: "XOR", correct: false },
                { text: "NOT", correct: false },
            ],
            wrongFeedback: {
                OR: "> OR gate would forward packets even when link is inactive.",
                XOR: "> XOR forwards only when inputs differ -- not what we need.",
                NOT: "> NOT gate takes only one input. Circuit requires two.",
            },
            defaultWrongFeedback: "> Test cases failed. Gate produces incorrect output.",
            successMessages: [
                "> Gate identified: AND",
                "> Installing AND gate into forwarding circuit...",
                "> Testing circuit:",
                ">   A=0, B=0 -> OUT=0 [OK]",
                ">   A=0, B=1 -> OUT=0 [OK]",
                ">   A=1, B=0 -> OUT=0 [OK]",
                ">   A=1, B=1 -> OUT=1 [OK]",
                "> All tests passed.",
                "",
                "  R1 ONLINE",
                "  Status: OPERATIONAL",
                "  Areas: 10, 20",
            ],
            customBootSequence: [
                { text: "[ R1 BOOT SEQUENCE INITIATED ]", color: "normal", style: "bootInit", charDelay: 20, lineDelay: 500 },
                { text: "", color: "normal", charDelay: 0, lineDelay: 200 },
                { text: "> POST: power-on self test......... OK", color: "normalDim", style: "bootOk", charDelay: 12, lineDelay: 200 },
                { text: "> Loading bootloader v2.4.1........ OK", color: "normalDim", style: "bootOk", charDelay: 12, lineDelay: 200 },
                { text: "> Initializing logic units......... OK", color: "normalDim", style: "bootOk", charDelay: 12, lineDelay: 200 },
                { text: "> Testing AND gates................ OK", color: "normalDim", style: "bootOk", charDelay: 12, lineDelay: 200 },
                { text: "> Testing OR gates................. OK", color: "normalDim", style: "bootOk", charDelay: 12, lineDelay: 200 },
                { text: "> Testing NOT gates................ OK", color: "normalDim", style: "bootOk", charDelay: 12, lineDelay: 200 },
                { text: "> Testing forwarding circuit...... FAULT!", color: "normalDim", style: "bootFault", charDelay: 12, lineDelay: 400 },
                { text: "", color: "normal", charDelay: 0, lineDelay: 200 },
                { text: "ERROR: Unknown gate type in forwarding decision unit", color: "err", charDelay: 12, lineDelay: 200 },
                { text: "Router halted.", color: "err", charDelay: 12, lineDelay: 400 },
                { text: "", color: "normal", charDelay: 0, lineDelay: 200 },
                { text: "> Entering circuit diagnostics...", color: "warn", charDelay: 18, lineDelay: 1000 },
            ],
            winSwitchId: 0,
        },
        signal_relay: {
            routerLabel: "RELAY",
            titleText: "SIGNAL RELAY :: MANCHESTER DECODER",
            colorScheme: "cyan",
            menuType: "single",
            puzzleType: "single_choice",
            layoutType: "twoColumn",
            statusBarLine:
                "RELAY | STATUS: NOISE DETECTED | UPTIME: --:--:-- | LINK: R0 -> R1",
            statusBarLineOnline:
                "RELAY | STATUS: SYNCED | UPTIME: --:--:-- | LINK: R0 -> R1",
            bootLines: [],
            sections: {
                header: [
                    "> intercepting signal from R0...",
                    "> automatic decoder OFFLINE -- manual decode required",
                    "",
                    "; Manchester encoding (IEEE 802.3):",
                    ";   LOW -> HIGH transition (rising)  = bit 1",
                    ";   HIGH -> LOW transition (falling) = bit 0",
                ],
                leftColumn: {
                    title: "RECEIVED SIGNAL:",
                    content: [
                        "",
                        "HIGH +---+   +---+   +---+---+",
                        "     |   |   |   |   |       ",
                        " LOW +   +---+   +---+",
                        "",
                        "  ^ = rising edge (bit 1)",
                        "  v = falling edge (bit 0)",
                    ],
                },
                rightColumn: {
                    title: "DECODE GUIDE:",
                    content: [
                        "",
                        "Read each transition arrow",
                        "left-to-right and write the",
                        "corresponding bit.",
                        "",
                        "Example:",
                        "  ^  v  ^  v",
                        "  1  0  1  0",
                        "",
                        "Then select the matching",
                        "sequence from the options.",
                    ],
                },
                footer: [
                    "DIAGNOSTIC REPORT:",
                    "  Encoding:       MANCHESTER (IEEE 802.3)",
                    "  Signal length:  6 bits",
                    "  Decoder status: AWAITING INPUT",
                ],
            },
            codeBlock: "",
            menuTitle: ">> Decode the bit sequence:",
            menuOptions: [
                { text: "1 0 1 0 1 0", correct: false },
                { text: "1 0 1 0 1 1", correct: true },
                { text: "1 0 1 1 1 0", correct: false },
                { text: "0 1 0 1 0 1", correct: false },
            ],
            wrongFeedback: {
                "1 0 1 0 1 0": "> Close — check bit 6 carefully (rising edge means 1).",
                "1 0 1 1 1 0": "> Bit 4 is incorrect — look for the falling edge.",
                "0 1 0 1 0 1": "> Sequence is inverted. Re-check transition direction.",
            },
            defaultWrongFeedback: "> Decode mismatch. Re-examine each bit transition.",
            successMessages: [
                "> Signal decoded successfully.",
                "> Bit sequence: 1 0 1 0 1 1",
                "> Verifying with checksum...",
                ">   Parity check: PASS",
                ">   Frame sync: ALIGNED",
                "> Forwarding clean signal to R1.",
                "",
                "  RELAY SYNCED",
                "  Status: OPERATIONAL",
                "  Link: R0 -> R1 ACTIVE",
            ],
            customBootSequence: [
                {
                    text: "[ SIGNAL RELAY INITIALIZING ]",
                    color: "normal",
                    style: "bootInit",
                    charDelay: 20,
                    lineDelay: 500,
                },
                { text: "", color: "normal", charDelay: 0, lineDelay: 200 },
                {
                    text: "> Powering on relay station...... OK",
                    color: "normalDim",
                    style: "bootOk",
                    charDelay: 12,
                    lineDelay: 200,
                },
                {
                    text: "> Calibrating signal amplifier... OK",
                    color: "normalDim",
                    style: "bootOk",
                    charDelay: 12,
                    lineDelay: 200,
                },
                {
                    text: "> Loading IEEE 802.3 protocol.... OK",
                    color: "normalDim",
                    style: "bootOk",
                    charDelay: 12,
                    lineDelay: 200,
                },
                {
                    text: "> Synchronizing clock signal..... OK",
                    color: "normalDim",
                    style: "bootOk",
                    charDelay: 12,
                    lineDelay: 200,
                },
                {
                    text: "> Testing physical link.......... OK",
                    color: "normalDim",
                    style: "bootOk",
                    charDelay: 12,
                    lineDelay: 200,
                },
                {
                    text: "> Starting Manchester decoder.... FAULT!",
                    color: "normalDim",
                    style: "bootFault",
                    charDelay: 12,
                    lineDelay: 400,
                },
                { text: "", color: "normal", charDelay: 0, lineDelay: 200 },
                {
                    text: "ERROR: Automatic decoder offline - noise interference",
                    color: "err",
                    charDelay: 12,
                    lineDelay: 200,
                },
                {
                    text: "Manual signal analysis required.",
                    color: "err",
                    charDelay: 12,
                    lineDelay: 400,
                },
                { text: "", color: "normal", charDelay: 0, lineDelay: 200 },
                {
                    text: "> Entering decoder diagnostics...",
                    color: "warn",
                    charDelay: 18,
                    lineDelay: 1000,
                },
            ],
            winSwitchId: 0,
        },
    };

    function applyPluginWinSwitches(puzzles) {
        if (!puzzles || typeof puzzles !== "object") return puzzles;
        for (const [puzzleId, paramSw] of Object.entries(WIN_SWITCH_BY_PUZZLE_ID)) {
            if (paramSw <= 0) continue;
            const p = puzzles[puzzleId];
            if (!p || typeof p !== "object") continue;
            if (Number(p.winSwitchId || 0) > 0) continue;
            p.winSwitchId = paramSw;
        }
        if (winSwitchId > 0) {
            for (const puzzleId of Object.keys(puzzles)) {
                const p = puzzles[puzzleId];
                if (!p || typeof p !== "object") continue;
                if (Number(p.winSwitchId || 0) > 0) continue;
                p.winSwitchId = winSwitchId;
            }
        }
        return puzzles;
    }

    function loadPuzzles() {
        let puzzles;
        if (puzzlesJsonParam) {
            try {
                puzzles = JSON.parse(puzzlesJsonParam);
            } catch (e) {
                throw new Error(`${PLUGIN_NAME}: puzzlesJson parse error`);
            }
        } else {
            puzzles = JSON.parse(JSON.stringify(BUILTIN_PUZZLES));
        }
        return applyPluginWinSwitches(puzzles);
    }

    function resolveColorScheme(name) {
        const key = String(name || "green").toLowerCase();
        return COLOR_SCHEMES[key] || COLOR_SCHEMES.green;
    }

    function colorKeyToCss(key, scheme) {
        const pal = scheme || COL;
        return pal[key] || pal.normal;
    }

    function normalizeAddr(s) {
        const t = String(s || "").trim().toLowerCase();
        const m = t.match(/^0x([0-9a-f]+)$/);
        if (!m) return null;
        return `0x${m[1]}`;
    }

    function parseAsmMenuLinesFromCodeBlock(codeBlock, buggyAddrRaw) {
        const bug = normalizeAddr(buggyAddrRaw) || "0x03";
        const out = [];
        for (const raw of String(codeBlock || "").split("\n")) {
            const t = raw.trim();
            const m = t.match(/^(0x[0-9a-f]+):\s*(.+)$/i);
            if (!m) continue;
            const addr = normalizeAddr(m[1]);
            if (!addr) continue;
            let rest = String(m[2] || "").trim();
            const cmi = rest.indexOf(";");
            if (cmi >= 0) rest = rest.slice(0, cmi).trim();
            rest = rest.replace(/\s+/g, " ");
            out.push({ addr, text: rest, correct: addr === bug });
        }
        if (out.length) return out;
        return [
            { addr: "0x01", text: "MOV R1, 10", correct: false },
            { addr: "0x02", text: "MOV R2, 1", correct: false },
            { addr: "0x03", text: "ADD R1, R2", correct: true },
            { addr: "0x04", text: "STORE R1", correct: false },
        ];
    }

    const STEP2_REPLACE_OPTIONS = [
        { text: "ADD R1, R2", correct: false },
        { text: "SUB R1, R2", correct: true },
        { text: "MOV R1, 9", correct: false },
        { text: "STORE R2", correct: false },
    ];

    /** Puzzle feedback lines appended during menus (not boot / success log). */
    function isTransientFeedbackBodyLine(line) {
        const text = String(line && line.text != null ? line.text : "").trim();
        return (
            text.startsWith("> INCORRECT") ||
            text.startsWith("> Fault confirmed") ||
            text.startsWith("> Test packet failed") ||
            text.startsWith("> Router rejects") ||
            text.startsWith("> Replacement attempted") ||
            text.startsWith("> OR gate") ||
            text.startsWith("> XOR") ||
            text.startsWith("> NOT gate") ||
            text.startsWith("> Test cases failed")
        );
    }

    function stripTransientFeedbackFromBodyLines(bodyLines) {
        return (bodyLines || []).filter(
            (line) => !line.isFeedback && !isTransientFeedbackBodyLine(line)
        );
    }

    function dashHLine(bitmap, x1, y, x2, color, dash, gap) {
        let x = x1;
        let on = true;
        while (x < x2) {
            const step = on ? dash : gap;
            const len = Math.min(step, x2 - x);
            if (on) {
                bitmap.fillRect(Math.floor(x), Math.floor(y), Math.max(1, Math.ceil(len)), 1, color);
            }
            x += len;
            on = !on;
        }
    }

    function buildDebugConsoleRows(term) {
        const C = term._colors || COLOR_SCHEMES.green;
        const p = term._puzzle;
        const text = p && p.codeBlock != null ? String(p.codeBlock) : "";
        const rows = [];
        for (const raw of text.split("\n")) {
            const ln = raw.trimEnd();
            const trimmed = ln.trim();
            if (!trimmed) {
                rows.push({ kind: "plain", text: " ", color: C.normal });
                continue;
            }
            if (/^;/.test(trimmed)) {
                rows.push({ kind: "plain", text: ln, color: C.comment });
                continue;
            }
            if (/^>/.test(trimmed)) {
                rows.push({ kind: "plain", text: ln, color: C.normalDim });
                continue;
            }
            if (/^TRUTH TABLE/i.test(trimmed) || /^CIRCUIT DIAGRAM/i.test(trimmed)) {
                rows.push({ kind: "plain", text: ln, color: C.warn });
                continue;
            }
            const m = ln.match(/^(0x[0-9a-f]+):\s*(\S+)\s+(.+?)(?:\s*;\s*(.*))?$/i);
            if (m) {
                const addrKey = normalizeAddr(m[1]);
                const addr = (addrKey || m[1]) + ":";
                const opcode = m[2];
                const operands = String(m[3] || "").trim();
                const comment = m[4] != null && String(m[4]).trim() ? `; ${String(m[4]).trim()}` : "";
                const highlightBug = false;
                rows.push({
                    kind: "asm",
                    addr,
                    opcode,
                    operands,
                    comment,
                    highlightBug,
                    color: C.normal,
                });
                continue;
            }
            if (/^DIAGNOSTIC\s+REPORT/i.test(trimmed) || /^DIAGNOSTIC:/i.test(trimmed)) {
                rows.push({ kind: "plain", text: ln, color: C.warn });
            } else if (/^\s*EXPECTED(\s+OUTPUT)?/i.test(trimmed) || /^\s*PACKETS/i.test(trimmed)) {
                rows.push({ kind: "plain", text: ln, color: C.normalDim });
            } else if (/^\s*ACTUAL(\s+OUTPUT)?/i.test(trimmed)) {
                rows.push({ kind: "plain", text: ln, color: C.err });
            } else if (trimmed.startsWith("%")) {
                rows.push({ kind: "plain", text: ln, color: C.err });
            } else {
                rows.push({ kind: "plain", text: ln, color: C.normal });
            }
        }
        rows.push({ kind: "plain", text: " ", color: C.normal });
        return rows;
    }

    class Window_RouterAsmTerminal extends Window_Base {
        initialize(rect) {
            super.initialize(rect);
            this.padding = 0;
            this.margin = 0;
            this.opacity = 255;
            this.backOpacity = 255;
            this.frameVisible = false;
            this._lines = [];
            this._bodyLines = [];
            this._twQueue = [];
            this._twLineIdx = 0;
            this._twCharIdx = 0;
            this._twTarget = "";
            this._twColor = COLOR_SCHEMES.green.normal;
            this._twWait = 0;
            this._cursorOn = true;
            this._cursorFrame = 0;
            this._inputEnabled = false;
            this._inputBuffer = "";
            this._windowTitle = "R0 :: DEBUG CONSOLE";
            this._awaitEnterToExit = false;
            this._statusBarOnline = false;
            this._menuState = null;
            this._menuSelectedIndex = 0;
            this._puzzleMenuActive = false;
            this._successLogActive = false;
            this._colors = COLOR_SCHEMES.green;
            this.refresh();
        }

        _pal() {
            return this._colors || COLOR_SCHEMES.green;
        }

        _showingSuccessLog() {
            if (!this._usesTwoColumnSections()) return false;
            if (this._successLogActive) return true;
            return (
                this._inputEnabled &&
                !this._puzzleMenuActive &&
                ((this._bodyLines && this._bodyLines.length > 0) || this._awaitEnterToExit)
            );
        }

        updateBackOpacity() {
            this.backOpacity = 255;
        }

        _refreshBack() {
            const m = this._margin;
            const w = Math.max(0, this._width - m * 2);
            const h = Math.max(0, this._height - m * 2);
            const sprite = this._backSprite;
            if (!sprite || !sprite.children || !sprite.children[0]) {
                return;
            }
            const tilingSprite = sprite.children[0];
            tilingSprite.visible = false;
            let bmp = sprite.bitmap;
            if (!bmp || bmp.width !== w || bmp.height !== h || bmp === this._windowskin) {
                if (bmp && bmp !== this._windowskin) {
                    bmp.destroy();
                }
                bmp = new Bitmap(w, h);
            }
            bmp.fillAll(this._pal().bg);
            sprite.bitmap = bmp;
            sprite.setFrame(0, 0, w, h);
            sprite.move(m, m);
            sprite.scale.x = 1;
            sprite.scale.y = 1;
            sprite.setColorTone([0, 0, 0, 0]);
        }

        lineHeight() {
            return Math.max(20, fontSize + 4);
        }

        setAwaitEnterToExit(on) {
            this._awaitEnterToExit = !!on;
        }

        setPuzzle(puzzle) {
            this._puzzle = puzzle;
            this._colors = resolveColorScheme(puzzle.colorScheme);
            const label = String(puzzle.routerLabel || "R0").trim() || "R0";
            this._windowTitle =
                String(puzzle.titleText || "").trim() || `${label} :: DEBUG CONSOLE`;
            this._statusBarLine =
                puzzle.statusBarLine ||
                `${label} | STATUS: HALTED | UPTIME: --:--:-- | Area 0: OFFLINE | Area 1: OFFLINE`;
            this._statusBarStyle = puzzle.statusBarStyle || "ospfAreas";
            this._statusBarAreaList = String(puzzle.statusBarAreaList || "10, 20");
            this._buggyLineRe = null;
            const pal = this._colors;
            this._bootQueue = (puzzle.bootLines || []).map((row) => ({
                text: row.text == null ? "" : String(row.text),
                color: colorKeyToCss(row.color || "normal", pal),
            }));
            this._codeSegment = {
                text: puzzle.codeBlock || "",
                color: pal.normal,
                isCodeBlock: true,
            };
            if (this._bootQueue.length === 0) {
                this._phase = "sceneBoot";
                this._twQueue = [];
                this._twLineIdx = 0;
                this._twCharIdx = 0;
                this._twTick = 0;
                this._twTarget = "";
                this._twColor = pal.normal;
                this._twWait = 0;
            } else {
                this._twQueue = this._bootQueue;
                this._phase = "boot";
                this._twLineIdx = 0;
                this._twCharIdx = 0;
                this._twTick = 0;
                this._twTarget = this._twQueue[0] ? this._twQueue[0].text : "";
                this._twColor = this._twQueue[0] ? this._twQueue[0].color : pal.normal;
                this._twWait = 0;
            }
            this._pauseTimer = 0;
            this._bodyLines = [];
            this._inputEnabled = false;
            this._lines = [];
            this._awaitEnterToExit = false;
            this._statusBarOnline = false;
            this._menuState = null;
            this._menuSelectedIndex = 0;
            this._puzzleMenuActive = false;
            this.refresh();
        }

        enableInput(prompt) {
            this._prompt = prompt || "cisco-r0#";
            this._inputEnabled = true;
            this.refresh();
        }

        appendStyledBlock(text, baseColor) {
            const parts = String(text).split("\n");
            for (const p of parts) {
                this._bodyLines.push({ text: p, color: baseColor });
            }
        }

        appendFeedbackBlock(text, baseColor) {
            const parts = String(text).split("\n");
            for (const p of parts) {
                this._bodyLines.push({ text: p, color: baseColor, isFeedback: true });
            }
        }

        appendLineUserEcho(line) {
            this._bodyLines.push({ text: `${this._prompt} ${line}`, color: this._pal().prompt });
        }

        setInputBuffer(s) {
            this._inputBuffer = s;
            this.refresh();
        }

        lineHeightPx() {
            return this.lineHeight();
        }

        _countRowScreenLines(row, plainWrapW) {
            if (!row) return 1;
            if (row.kind === "asm") return 1;
            if (row.bootFaultTail) return 1;
            if (row.bootOkHighlight && row.text && row.text.includes(" OK")) return 1;
            if (row.bootInit) return 1;
            const lines = this._wrap(String(row.text != null ? row.text : " "), plainWrapW);
            return Math.max(1, lines.length);
        }

        _countRowsScreenUnits(rows, plainWrapW) {
            let total = 0;
            for (const r of rows || []) {
                total += this._countRowScreenLines(r, plainWrapW);
            }
            return total;
        }

        _hasDynamicBodyFeedback() {
            return (this._bodyLines || []).some(
                (line) => line.isFeedback || isTransientFeedbackBodyLine(line)
            );
        }

        /** Drop oldest lines from the top (use after transient feedback is appended). */
        _sliceRowsTrimTop(rows, maxUnits, plainWrapW) {
            if (!rows || !rows.length || maxUnits < 1) return rows || [];
            let slice = rows.slice();
            while (slice.length > 1) {
                if (this._countRowsScreenUnits(slice, plainWrapW) <= maxUnits) return slice;
                slice.shift();
            }
            return slice;
        }

        /** Drop newest lines from the bottom — keeps headers / truth table at top. */
        _sliceRowsTrimBottom(rows, maxUnits, plainWrapW) {
            if (!rows || !rows.length || maxUnits < 1) return rows || [];
            let slice = rows.slice();
            while (slice.length > 1) {
                if (this._countRowsScreenUnits(slice, plainWrapW) <= maxUnits) return slice;
                slice.pop();
            }
            return slice;
        }

        /** Keep the last rows that fit (drop oldest from top) — body ends above pinned menu. */
        _sliceRowsKeepTail(rows, maxUnits, plainWrapW) {
            const allRows = rows || [];
            if (!allRows.length || maxUnits < 1) return allRows;
            let totalUnits = 0;
            const visibleRows = [];
            for (let i = allRows.length - 1; i >= 0; i--) {
                const units = this._countRowScreenLines(allRows[i], plainWrapW);
                if (totalUnits + units > maxUnits && visibleRows.length > 0) break;
                totalUnits += units;
                visibleRows.unshift(allRows[i]);
            }
            if (visibleRows.length) return visibleRows;
            return allRows.length ? [allRows[allRows.length - 1]] : [];
        }

        _visibleBodyRows(rows, maxUnits, plainWrapW, menuPinned) {
            if (!rows || !rows.length) return rows || [];
            if (menuPinned || this._phase === "sceneBoot") {
                return this._sliceRowsKeepTail(rows, maxUnits, plainWrapW);
            }
            if (this._countRowsScreenUnits(rows, plainWrapW) <= maxUnits) {
                return rows;
            }
            if (this._hasDynamicBodyFeedback()) {
                return this._sliceRowsTrimTop(rows, maxUnits, plainWrapW);
            }
            return this._sliceRowsTrimBottom(rows, maxUnits, plainWrapW);
        }

        _layoutHeight() {
            return Math.max(this.height || 0, this.innerHeight || 0, this.contentsHeight() || 0);
        }

        _drawStatusBarColoredLine(line, sx, barTextY, maxW) {
            const C = this._pal();
            const segments = line.split(
                /(\bONLINE\b|\bHALTED\b|\bOFFLINE\b|\bSYNCED\b|\bNOISE DETECTED\b)/
            );
            for (const seg of segments) {
                if (!seg) continue;
                if (seg === "ONLINE" || seg === "SYNCED") {
                    this.changeTextColor(C.okHi);
                } else if (seg === "HALTED" || seg === "OFFLINE" || seg === "NOISE DETECTED") {
                    this.changeTextColor(C.halted);
                } else {
                    this.changeTextColor(C.titleText);
                }
                this.drawText(seg, sx, barTextY, maxW, "left");
                sx += this.textWidth(seg);
            }
            return sx;
        }

        _drawStatusBar(cw, pad) {
            const C = this._pal();
            const layoutH = this._layoutHeight();
            const sbY = Math.max(0, layoutH - STATUS_BAR_H);
            this.contents.fillRect(0, sbY, cw, STATUS_BAR_H, C.titleFill);
            this.contents.strokeRect(0, sbY, cw, STATUS_BAR_H, C.chrome);
            this.resetFont();
            this.contents.fontSize = 12;
            const barTextY = sbY + Math.floor((STATUS_BAR_H - 12) / 2);
            const puzzle = this._puzzle;
            if (puzzle && puzzle.statusBarLineOnline && puzzle.statusBarLine) {
                const line = this._statusBarOnline
                    ? String(puzzle.statusBarLineOnline)
                    : String(puzzle.statusBarLine);
                this._drawStatusBarColoredLine(line, pad, barTextY, cw - pad);
                return;
            }
            const label = String((puzzle && puzzle.routerLabel) || "R0").trim() || "R0";
            let sx = pad;
            this.changeTextColor(C.titleText);
            const pre = `${label} | `;
            this.drawText(pre, sx, barTextY, cw - sx, "left");
            sx += this.textWidth(pre);
            const mid = "STATUS: ";
            this.drawText(mid, sx, barTextY, cw - sx, "left");
            sx += this.textWidth(mid);
            const st = this._statusBarOnline ? "ONLINE" : "HALTED";
            this.changeTextColor(this._statusBarOnline ? C.normal : C.halted);
            this.drawText(st, sx, barTextY, cw - sx, "left");
            sx += this.textWidth(st);
            this.changeTextColor(C.titleText);
            if (this._statusBarStyle === "areaList") {
                const tail = ` | UPTIME: --:--:-- | AREAS: ${this._statusBarAreaList}`;
                this.drawText(tail, sx, barTextY, cw - sx, "left");
                return;
            }
            const sep0 = " | UPTIME: --:--:-- | ";
            this.drawText(sep0, sx, barTextY, cw - sx, "left");
            sx += this.textWidth(sep0);
            const aOn = this._statusBarOnline;
            const a0Label = "Area 0: ";
            this.drawText(a0Label, sx, barTextY, cw - sx, "left");
            sx += this.textWidth(a0Label);
            this.changeTextColor(aOn ? C.okHi : C.halted);
            this.drawText(aOn ? "ONLINE" : "OFFLINE", sx, barTextY, cw - sx, "left");
            sx += this.textWidth(aOn ? "ONLINE" : "OFFLINE");
            this.changeTextColor(C.titleText);
            const sep1 = " | ";
            this.drawText(sep1, sx, barTextY, cw - sx, "left");
            sx += this.textWidth(sep1);
            const a1Label = "Area 1: ";
            this.drawText(a1Label, sx, barTextY, cw - sx, "left");
            sx += this.textWidth(a1Label);
            this.changeTextColor(aOn ? C.okHi : C.halted);
            this.drawText(aOn ? "ONLINE" : "OFFLINE", sx, barTextY, cw - sx, "left");
        }

        resetFont() {
            super.resetFontSettings();
            this.contents.fontFace =
                'Consolas, "Courier New", "Lucida Console", "DejaVu Sans Mono", monospace';
            this.contents.fontSize = fontSize;
        }

        _usesTwoColumnSections() {
            const p = this._puzzle;
            return !!(p && p.layoutType === "twoColumn" && p.sections);
        }

        _formatColumnTitle(title) {
            const t = String(title || "").trim();
            if (!t) return "";
            return t.endsWith(":") ? t : `${t}:`;
        }

        _plainLineColor(trimmed, forcedColor) {
            const C = this._pal();
            if (forcedColor) return forcedColor;
            if (/^;/.test(trimmed)) return C.comment;
            if (
                /^DIAGNOSTIC\s+REPORT/i.test(trimmed) ||
                /^TRUTH\s+TABLE/i.test(trimmed) ||
                /^CIRCUIT/i.test(trimmed) ||
                /^RECEIVED\s+SIGNAL/i.test(trimmed) ||
                /^DECODE\s+GUIDE/i.test(trimmed)
            ) {
                return C.warn;
            }
            if (/^HIGH\b/i.test(trimmed) || /^LOW\b/i.test(trimmed)) {
                return C.warn;
            }
            if (/^\s*ACTUAL/i.test(trimmed) || trimmed.startsWith("%")) return C.err;
            if (/^>/.test(trimmed)) return C.normalDim;
            return C.normal;
        }

        _renderPlainLine(text, x, y, maxWidth, forcedColor) {
            const t = String(text != null ? text : " ");
            const trimmed = t.trim();
            if (!trimmed) return;
            this.resetFont();
            this.contents.fontSize = fontSize;
            this.changeTextColor(this._plainLineColor(trimmed, forcedColor));
            this.drawText(t, x, y, maxWidth, "left");
        }

        _renderTwoColumnLayout(bodyTop, bodyFloor, cw, pad, lh, innerW) {
            const C = this._pal();
            const sections = this._puzzle.sections;
            const textRight = cw - pad;
            const leftX = COL_ASM_ADDR;
            const colGap = 28;
            const colMidX = Math.floor(cw / 2);
            const leftColW = colMidX - leftX - colGap;
            const rightX = colMidX + colGap;
            const rightColW = Math.max(80, textRight - rightX);
            const footerLines = (sections.footer || []).filter((ln) => String(ln).trim().length > 0);
            const footerStartY = bodyFloor - footerLines.length * lh;
            const columnFloor = Math.max(bodyTop + lh, footerStartY - 2);
            let y = bodyTop;

            this.resetFont();
            this.contents.fontSize = fontSize;

            if (sections.header) {
                for (const line of sections.header) {
                    if (!String(line).trim()) continue;
                    if (y + lh > columnFloor) break;
                    this._renderPlainLine(line, leftX, y, innerW);
                    y += lh;
                }
            }

            y += 2;
            const colStartY = y;
            const leftCol = sections.leftColumn;
            const rightCol = sections.rightColumn;
            let leftY = colStartY;
            let rightY = colStartY;

            if (leftCol) {
                this.changeTextColor(C.warn);
                this.drawText(this._formatColumnTitle(leftCol.title), leftX, leftY, leftColW, "left");
                leftY += lh;
                this.changeTextColor(C.normal);
                for (const line of leftCol.content || []) {
                    if (leftY + lh > columnFloor) break;
                    if (!String(line).trim()) {
                        leftY += lh;
                        continue;
                    }
                    this._renderPlainLine(line, leftX, leftY, leftColW);
                    leftY += lh;
                }
            }

            if (rightCol) {
                this.changeTextColor(C.warn);
                this.drawText(this._formatColumnTitle(rightCol.title), rightX, rightY, rightColW, "left");
                rightY += lh;
                this.changeTextColor(C.normal);
                for (const line of rightCol.content || []) {
                    if (rightY + lh > columnFloor) break;
                    if (!String(line).trim()) {
                        rightY += lh;
                        continue;
                    }
                    this._renderPlainLine(line, rightX, rightY, rightColW);
                    rightY += lh;
                }
            }

            let feedbackY = Math.max(leftY, rightY) + 2;
            for (const row of this._bodyLines || []) {
                if (!row.isFeedback) continue;
                if (feedbackY + lh > columnFloor) break;
                this._renderPlainLine(row.text, leftX, feedbackY, innerW, row.color);
                feedbackY += lh;
            }

            let footerY = footerStartY;
            for (const line of footerLines) {
                this._renderPlainLine(line, leftX, footerY, innerW);
                footerY += lh;
            }
        }

        _renderSingleColumnLayout(
            bodyStartY,
            bodyFloor,
            cw,
            pad,
            lh,
            innerW,
            textRight,
            plainWrapW,
            maxBodyLines,
            menuPinned
        ) {
            const C = this._pal();
            const visibleRows = this._visibleBodyRows(this._lines, maxBodyLines, plainWrapW, menuPinned);
            let y = bodyStartY;
            for (const row of visibleRows) {
                if (y + lh > bodyFloor) break;
                if (row.kind === "asm") {
                    this.resetFont();
                    this.contents.fontSize = fontSize;
                    this.changeTextColor(row.color || C.normal);
                    const wAddr = Math.max(8, COL_ASM_OP - COL_ASM_ADDR - 2);
                    const wOp = Math.max(8, COL_ASM_OPS - COL_ASM_OP - 2);
                    const wOps = Math.max(8, COL_ASM_CM - COL_ASM_OPS - 2);
                    this.drawText(row.addr, COL_ASM_ADDR, y, wAddr, "left");
                    this.drawText(row.opcode, COL_ASM_OP, y, wOp, "left");
                    this.drawText(row.operands, COL_ASM_OPS, y, wOps, "left");
                    this.changeTextColor(C.comment);
                    this.drawText(row.comment || "", COL_ASM_CM, y, Math.max(20, textRight - COL_ASM_CM), "left");
                    y += lh;
                    if (y > bodyFloor) break;
                } else if (row.bootFaultTail) {
                    this.resetFont();
                    this.contents.fontSize = fontSize;
                    if (row.text && row.text.includes("FAULT!")) {
                        const i = row.text.indexOf("FAULT!");
                        const left = row.text.slice(0, i);
                        const right = row.text.slice(i);
                        this.changeTextColor(C.normalDim);
                        this.drawText(left, COL_ASM_ADDR, y, textRight - COL_ASM_ADDR, "left");
                        const wL = this.textWidth(left);
                        this.changeTextColor(C.err);
                        this.drawText(right, COL_ASM_ADDR + wL, y, textRight - COL_ASM_ADDR - wL, "left");
                    } else {
                        this.changeTextColor(C.normalDim);
                        this.drawText(row.text || "", COL_ASM_ADDR, y, textRight - COL_ASM_ADDR, "left");
                    }
                    y += lh;
                    if (y > bodyFloor) break;
                } else if (row.bootOkHighlight && row.text && row.text.includes(" OK")) {
                    this.resetFont();
                    this.contents.fontSize = fontSize;
                    const idx = row.text.lastIndexOf(" OK");
                    const left = row.text.slice(0, idx);
                    const right = row.text.slice(idx);
                    this.changeTextColor(C.normalDim);
                    this.drawText(left, COL_ASM_ADDR, y, textRight - COL_ASM_ADDR, "left");
                    const wL = this.textWidth(left);
                    this.changeTextColor(C.okHi);
                    this.drawText(right, COL_ASM_ADDR + wL, y, textRight - COL_ASM_ADDR - wL, "left");
                    y += lh;
                    if (y > bodyFloor) break;
                } else if (row.bootInit) {
                    this.resetFont();
                    this.contents.fontSize = fontSize;
                    this.changeTextColor(C.normal);
                    this.drawText(row.text, COL_ASM_ADDR, y, textRight - COL_ASM_ADDR, "left");
                    this.drawText(row.text, COL_ASM_ADDR + 1, y, textRight - COL_ASM_ADDR, "left");
                    y += lh;
                    if (y > bodyFloor) break;
                } else {
                    this.resetFont();
                    this.contents.fontSize = fontSize;
                    this.changeTextColor(row.color || C.normal);
                    const lines = this._wrap(row.text || " ", plainWrapW);
                    for (const ln of lines) {
                        if (y + lh > bodyFloor) break;
                        this.drawText(ln, COL_ASM_ADDR, y, plainWrapW, "left");
                        y += lh;
                    }
                }
            }
        }

        refresh() {
            const C = this._pal();
            this._rebuildDisplayLines();
            this.contents.clear();
            const cw = this.contentsWidth();
            const pad = CONTENT_PAD;
            const innerW = cw - pad * 2;
            const lh = this.lineHeightPx();
            const layoutH = this._layoutHeight();
            const sbY = layoutH - STATUS_BAR_H;
            const bodyTop = TITLE_BAR_H + 8;
            const textRight = cw - pad;

            let menuReservePx = 0;
            let exitReservePx = 0;
            const msEarly = this._menuState;
            if (this._puzzleMenuActive && this._inputEnabled && !this._awaitEnterToExit) {
                if (msEarly && msEarly.step !== "feedback" && msEarly.options && msEarly.options.length) {
                    const optN = msEarly.options.length;
                    menuReservePx = lh + optN * lh + lh + 8;
                }
            }
            if (this._inputEnabled && this._awaitEnterToExit) {
                exitReservePx = lh + 12;
            }
            const reservation = Math.max(menuReservePx, exitReservePx, 0);
            const bodyFloor = sbY - reservation - 6;
            const bodyStartY = bodyTop;
            const availablePx = Math.max(lh, bodyFloor - bodyStartY);
            const maxBodyLines = Math.max(1, Math.floor(availablePx / lh));
            const menuPinned = menuReservePx > 0;

            this.contents.fillRect(0, 0, cw, layoutH, C.bg);
            this.contents.strokeRect(
                OUTER_STROKE / 2,
                OUTER_STROKE / 2,
                cw - OUTER_STROKE,
                layoutH - OUTER_STROKE,
                C.chrome
            );
            this.contents.strokeRect(
                OUTER_STROKE / 2 + 1,
                OUTER_STROKE / 2 + 1,
                cw - OUTER_STROKE - 2,
                layoutH - OUTER_STROKE - 2,
                C.chrome
            );

            this.contents.fillRect(0, 0, cw, TITLE_BAR_H, C.titleFill);
            this.contents.strokeRect(0, 0, cw, TITLE_BAR_H, C.chrome);
            this.resetFont();
            const ttl = this._windowTitle || "R0 :: DEBUG CONSOLE";
            const haltText = this._statusBarOnline ? "[ ONLINE ]" : "[ HALTED ]";
            this.contents.fontSize = 13;
            let hw = Math.ceil(this.textWidth(haltText));
            hw = Math.max(hw + 16, 100);
            this.contents.fontSize = Math.min(16, fontSize + 1);
            this.changeTextColor(C.titleText);
            const titleMaxW = Math.max(80, innerW - hw - 20);
            const titleY = Math.max(4, Math.floor((TITLE_BAR_H - this.lineHeight()) / 2));
            this.drawText(ttl, pad, titleY, titleMaxW, "left");
            this.contents.fontSize = 13;
            this.changeTextColor(this._statusBarOnline ? C.okHi : C.halted);
            const haltX = cw - pad - hw;
            this.drawText(haltText, haltX, titleY + 1, hw, "left");

            this.contents.fillRect(0, bodyTop, cw, sbY - bodyTop, C.bg);
            for (let sy = bodyTop; sy < sbY; sy += 3) {
                this.contents.fillRect(0, sy + 2, cw, 1, "rgba(0,0,0,0.28)");
            }

            this.resetFont();
            this.contents.fontSize = fontSize;
            const plainWrapW = textRight - COL_ASM_ADDR;
            // Scene-driven boot types into _bodyLines; must render those lines (not sections yet).
            if (this._phase === "sceneBoot") {
                this._renderSingleColumnLayout(
                    bodyStartY,
                    bodyFloor,
                    cw,
                    pad,
                    lh,
                    innerW,
                    textRight,
                    plainWrapW,
                    maxBodyLines,
                    false
                );
            } else if (this._showingSuccessLog()) {
                this._renderSingleColumnLayout(
                    bodyStartY,
                    bodyFloor,
                    cw,
                    pad,
                    lh,
                    innerW,
                    textRight,
                    plainWrapW,
                    maxBodyLines,
                    false
                );
            } else if (this._usesTwoColumnSections()) {
                this._renderTwoColumnLayout(bodyStartY, bodyFloor, cw, pad, lh, innerW);
            } else {
                this._renderSingleColumnLayout(
                    bodyStartY,
                    bodyFloor,
                    cw,
                    pad,
                    lh,
                    innerW,
                    textRight,
                    plainWrapW,
                    maxBodyLines,
                    menuPinned
                );
            }

            if (menuPinned && sbY > bodyFloor) {
                this.contents.fillRect(0, bodyFloor, cw, Math.max(0, sbY - bodyFloor), C.bg);
            }

            this.resetFont();
            this.contents.fontSize = fontSize;
            if (this._puzzleMenuActive && this._inputEnabled && !this._awaitEnterToExit) {
                const ms = this._menuState;
                if (ms && ms.step !== "feedback" && ms.options && ms.options.length) {
                    let menuY = sbY - menuReservePx;
                    this.changeTextColor(C.warn);
                    let title;
                    if (ms.step === "single") {
                        title =
                            ms.menuTitle ||
                            (this._puzzle && this._puzzle.menuTitle) ||
                            ">> Select:";
                    } else if (ms.step === "step2") {
                        title = `>> Select replacement instruction for line ${ms.bugLine}:`;
                    } else {
                        title = ">> Select the faulty instruction:";
                    }
                    this.drawText(title, COL_ASM_ADDR, menuY, innerW, "left");
                    menuY += lh;
                    for (let i = 0; i < ms.options.length; i++) {
                        const opt = ms.options[i];
                        const sel = i === this._menuSelectedIndex;
                        const prefix = sel ? "  > " : "    ";
                        const line =
                            ms.step === "step1"
                                ? `${prefix}${opt.addr}: ${opt.text}`
                                : `${prefix}${opt.text}`;
                        this.changeTextColor(sel ? C.okHi : C.normal);
                        this.drawText(line, COL_ASM_ADDR, menuY, innerW, "left");
                        menuY += lh;
                    }
                    menuY += 4;
                    this.changeTextColor(C.comment);
                    this.drawText(
                        "[UP/DOWN to navigate, ENTER to select, ESC to exit]",
                        COL_ASM_ADDR,
                        menuY,
                        innerW,
                        "left"
                    );
                }
            }

            if (this._inputEnabled && this._awaitEnterToExit) {
                const exitY = sbY - lh - 8;
                this.changeTextColor(C.warn);
                const cur = this._cursorOn ? "_" : " ";
                this.drawText(`Press ENTER to exit terminal...${cur}`, COL_ASM_ADDR, exitY, innerW, "left");
            }

            this._drawStatusBar(cw, pad);
            this.resetTextColor();
        }

        _rebuildDisplayLines() {
            const C = this._pal();
            this._lines = this._bodyLines.slice();
            if (this._phase === "sceneBoot" || this._phase === "ready") {
                return;
            }
            if (this._phase === "boot") {
                for (let i = 0; i < this._twLineIdx; i++) {
                    const seg = this._twQueue[i];
                    this._lines.push({ text: seg.text || " ", color: seg.color });
                }
                if (this._twLineIdx < this._twQueue.length) {
                    const cur = this._twQueue[this._twLineIdx];
                    const slice = cur.text.slice(0, this._twCharIdx);
                    this._lines.push({ text: slice.length ? slice : " ", color: cur.color });
                }
            } else if (this._phase === "pause") {
                const loadMsg =
                    this._puzzle && this._puzzle.menuType === "single"
                        ? "> Loading diagnostics console..."
                        : "> Loading debug console...";
                this._lines.push({ text: loadMsg, color: C.warn });
            } else if (this._phase === "puzzle") {
                const cur = this._twQueue[0];
                if (cur) {
                    const slice = cur.text.slice(0, this._twCharIdx);
                    this._appendCodeBlockLinesTo(this._lines, slice);
                }
            }
        }

        _appendCodeBlockLinesTo(target, text) {
            if (!text) return;
            const C = this._pal();
            const lines = String(text).split("\n");
            for (const ln of lines) {
                const t = ln.trimEnd();
                const trimmed = t.trim();
                if (/^;/.test(trimmed)) {
                    target.push({ text: ln, color: C.comment });
                } else if (/^>/.test(trimmed)) {
                    target.push({ text: ln, color: C.normalDim });
                } else if (/^TRUTH TABLE/i.test(trimmed) || /^CIRCUIT DIAGRAM/i.test(trimmed)) {
                    target.push({ text: ln, color: C.warn });
                } else if (/^DIAGNOSTIC\s+REPORT/i.test(trimmed) || /^DIAGNOSTIC:/i.test(trimmed)) {
                    target.push({ text: ln, color: C.warn });
                } else if (/^\s*EXPECTED(\s+OUTPUT)?/i.test(trimmed) || /^\s*PACKETS/i.test(trimmed)) {
                    target.push({ text: ln, color: C.normalDim });
                } else if (/^\s*ACTUAL(\s+OUTPUT)?/i.test(trimmed)) {
                    target.push({ text: ln, color: C.err });
                } else if (/^Actual output:/i.test(trimmed)) {
                    target.push({ text: ln, color: C.warn });
                } else {
                    target.push({ text: ln, color: C.normal });
                }
            }
        }

        _commitFullPuzzleCodeToBody() {
            this._appendCodeBlockLinesTo(this._bodyLines, this._codeSegment.text);
        }

        _wrap(text, maxW) {
            if (!text) return [""];
            const out = [];
            let remain = text;
            while (remain.length > 0) {
                let best = 1;
                for (let n = Math.min(remain.length, 200); n >= 1; n--) {
                    const sub = remain.slice(0, n);
                    if (this.textWidth(sub) <= maxW) {
                        best = n;
                        break;
                    }
                }
                out.push(remain.slice(0, best));
                remain = remain.slice(best);
            }
            return out;
        }

        update() {
            super.update();
            if (this._phase === "sceneBoot") return;
            if (this._inputEnabled && this._puzzle && this._awaitEnterToExit) {
                this._cursorFrame++;
                if (this._cursorFrame >= CURSOR_BLINK_FRAMES) {
                    this._cursorFrame = 0;
                    this._cursorOn = !this._cursorOn;
                    this.refresh();
                }
            }
            if (!this._puzzle || this._inputEnabled) return;

            if (this._phase === "pause") {
                this._pauseTimer--;
                this.refresh();
                if (this._pauseTimer <= 0) {
                    if (this._usesTwoColumnSections() || !String(this._codeSegment.text || "").trim()) {
                        this._bodyLines = [];
                        this._phase = "ready";
                        this._inputEnabled = true;
                        const label = (this._puzzle.routerLabel || "R0").toLowerCase();
                        this._prompt = `cisco-${label}#`;
                        this.refresh();
                        const sc = SceneManager._scene;
                        if (
                            sc &&
                            sc._term === this &&
                            typeof sc.onRouterTerminalReadyFromWindow === "function"
                        ) {
                            sc.onRouterTerminalReadyFromWindow();
                        }
                        return;
                    }
                    this._phase = "puzzle";
                    this._twQueue = [this._codeSegment];
                    this._twLineIdx = 0;
                    this._twCharIdx = 0;
                    this._twTick = 0;
                    this._twTarget = this._codeSegment.text;
                }
                return;
            }

            if (this._twWait > 0) {
                this._twWait--;
                return;
            }

            if (this._twLineIdx >= this._twQueue.length) {
                if (this._phase === "boot") {
                    for (const seg of this._bootQueue) {
                        this._bodyLines.push({
                            text: seg.text.length ? seg.text : " ",
                            color: seg.color,
                        });
                    }
                    this._phase = "pause";
                    this._pauseTimer = 48;
                    this.refresh();
                    return;
                }
                if (this._phase === "puzzle") {
                    this._commitFullPuzzleCodeToBody();
                    this._phase = "ready";
                    this._inputEnabled = true;
                    const label = (this._puzzle.routerLabel || "R0").toLowerCase();
                    this._prompt = `cisco-${label}#`;
                    this.refresh();
                    const sc = SceneManager._scene;
                    if (sc && sc._term === this && typeof sc.onRouterTerminalReadyFromWindow === "function") {
                        sc.onRouterTerminalReadyFromWindow();
                    }
                    return;
                }
            }

            const seg = this._twQueue[this._twLineIdx];
            this._twTarget = seg.text;
            if (this._twCharIdx < this._twTarget.length) {
                this._twTick = (this._twTick || 0) + 1;
                if (this._twTick >= twFrames) {
                    this._twTick = 0;
                    this._twCharIdx++;
                    playTypewriterTickSe();
                }
                this.refresh();
            } else {
                this._twLineIdx++;
                this._twCharIdx = 0;
                this._twTick = 0;
                if (this._twLineIdx < this._twQueue.length) {
                    this._twWait = this._phase === "puzzle" ? 4 : 2;
                }
                this.refresh();
            }
        }
    }

    function terminalRect() {
        const ww = Graphics.boxWidth;
        const wh = Graphics.boxHeight;
        return new Rectangle(0, 0, ww, wh);
    }

    class Scene_LiviaRouterTerminal extends Scene_Base {
        create() {
            super.create();
            this._isProcessing = false;
            this._puzzleSolved = false;
            this._successTimeouts = [];
            this._feedbackTimeoutId = null;
            this._menuMode = "step1";
            this._menuModeBeforeFeedback = null;
            this._selectedIndex = 0;
            this._step1Options = [];
            this._step2Options = STEP2_REPLACE_OPTIONS.slice();
            this._menuOptions = [];
            this._sessionWinSwitchId = Number(Scene_LiviaRouterTerminal._bootWinSwitchId) || 0;
            Scene_LiviaRouterTerminal._bootWinSwitchId = 0;

            this._mapSnapSprite = new Sprite();
            this._mapSnapSprite.bitmap = SceneManager.backgroundBitmap();
            this.addChild(this._mapSnapSprite);
            this.createWindowLayer();
            const rect = terminalRect();
            this._term = new Window_RouterAsmTerminal(rect);
            this.addWindow(this._term);
            this._keyDownHandler = this._onKeyDown.bind(this);

            this._skipSceneBoot = false;
            const puzzleId = Scene_LiviaRouterTerminal._bootPuzzleId || "r0_ttl";
            const routerLabelArg = Scene_LiviaRouterTerminal._bootRouterId || "";
            Scene_LiviaRouterTerminal._bootPuzzleId = null;
            Scene_LiviaRouterTerminal._bootRouterId = null;
            const puzzles = loadPuzzles();
            let puzzle = puzzles[puzzleId];
            if (!puzzle) {
                this._skipSceneBoot = true;
                this._puzzle = { inspect: {}, buggyAddress: "0xff", routerLabel: "?", inspectRows: {} };
                this._term.setPuzzle({
                    bootLines: [],
                    codeBlock: `% Unknown puzzle: ${puzzleId}\nPress ESC to close.`,
                    buggyAddress: "0xff",
                });
            } else {
                if (routerLabelArg) {
                    puzzle = Object.assign({}, puzzle, { routerLabel: routerLabelArg });
                }
                puzzle = Object.assign({}, puzzle, { bootLines: [] });
                this._puzzle = puzzle;
                this._puzzleId = puzzleId;
                this._term.setPuzzle(puzzle);
            }

            if (this._mapSnapSprite.parent === this) {
                this.setChildIndex(this._mapSnapSprite, 0);
            }

            this._bootComplete = false;
            document.addEventListener("keydown", this._keyDownHandler, true);
        }

        start() {
            super.start();
            if (this._skipSceneBoot) {
                this._finishUnknownBoot();
            } else if (this._term._phase === "sceneBoot") {
                this._runBootSequenceAsync().catch((e) => {
                    console.error(e);
                    this._isProcessing = false;
                    this._showDebugConsole();
                });
            }
        }

        terminate() {
            this._clearSuccessTimeouts();
            this._clearFeedbackTimeout();
            document.removeEventListener("keydown", this._keyDownHandler, true);
            if ($gameMap) {
                $gameMap._terminalActive = false;
            }
            super.terminate();
        }

        _clearSuccessTimeouts() {
            for (const id of this._successTimeouts) {
                clearTimeout(id);
            }
            this._successTimeouts.length = 0;
        }

        _clearFeedbackTimeout() {
            if (this._feedbackTimeoutId != null) {
                clearTimeout(this._feedbackTimeoutId);
                this._feedbackTimeoutId = null;
            }
        }

        onRouterTerminalReadyFromWindow() {
            if (SceneManager._scene !== this) return;
            if (this._bootComplete) return;
            this._bootComplete = true;
            this._initPuzzleMenus();
            this._term.refresh();
        }

        _initPuzzleMenus() {
            const term = this._term;
            if (!term || !this._puzzle || this._skipSceneBoot) {
                if (term) term._puzzleMenuActive = false;
                return;
            }
            this._selectedIndex = 0;
            if (this._puzzle.menuType === "single") {
                this._menuMode = "single";
                this._menuOptions = (this._puzzle.menuOptions || []).map((o) => ({
                    text: String(o.text || ""),
                    correct: !!o.correct,
                }));
            } else {
                this._menuMode = "step1";
                this._step1Options = parseAsmMenuLinesFromCodeBlock(
                    this._puzzle.codeBlock,
                    this._puzzle.buggyAddress
                );
                this._step2Options = STEP2_REPLACE_OPTIONS.slice();
            }
            this._syncMenuToTerm();
        }

        _syncMenuToTerm() {
            const term = this._term;
            if (!term || !this._puzzle) return;
            term._menuSelectedIndex = this._selectedIndex;
            const bugLine = normalizeAddr(this._puzzle.buggyAddress) || "0x03";
            if (this._menuMode === "feedback") {
                term._menuState = { step: "feedback", options: [], bugLine };
                term._puzzleMenuActive = true;
                return;
            }
            if (this._menuMode === "single") {
                term._menuState = {
                    step: "single",
                    options: this._menuOptions,
                    bugLine,
                    menuTitle: this._puzzle.menuTitle,
                };
            } else if (this._menuMode === "step2") {
                term._menuState = { step: "step2", options: this._step2Options, bugLine };
            } else {
                term._menuState = { step: "step1", options: this._step1Options, bugLine };
            }
            term._puzzleMenuActive = true;
        }

        _refreshMenu() {
            this._syncMenuToTerm();
            if (this._term) this._term.refresh();
        }

        _showFeedback(message, color, durationMs, callback) {
            this._clearFeedbackTimeout();
            this._menuModeBeforeFeedback = this._menuMode;
            this._menuMode = "feedback";
            this._syncMenuToTerm();
            const term = this._term;
            term._bodyLines = stripTransientFeedbackFromBodyLines(term._bodyLines);
            term.appendFeedbackBlock(message, color);
            term.refresh();
            this._feedbackTimeoutId = setTimeout(() => {
                this._feedbackTimeoutId = null;
                if (SceneManager._scene !== this) return;
                this._menuMode = this._menuModeBeforeFeedback || "step1";
                this._menuModeBeforeFeedback = null;
                callback();
                this._term.refresh();
            }, durationMs);
        }

        _stripTransientFeedbackFromTermBody() {
            if (!this._term) return;
            this._term._bodyLines = stripTransientFeedbackFromBodyLines(this._term._bodyLines);
        }

        _scenePal() {
            return this._term ? this._term._pal() : COLOR_SCHEMES.green;
        }

        _confirmSelection() {
            const C = this._scenePal();
            if (this._menuMode === "single") {
                const choice = this._menuOptions[this._selectedIndex];
                if (choice && choice.correct) {
                    this._term._statusBarOnline = true;
                    this._term._puzzleMenuActive = false;
                    this._term._menuState = null;
                    this._term.refresh();
                    this._runSuccessSequence();
                } else if (choice) {
                    const wf =
                        (this._puzzle.wrongFeedback && this._puzzle.wrongFeedback[choice.text]) ||
                        this._puzzle.defaultWrongFeedback ||
                        "> Incorrect. Try again.";
                    this._showFeedback(wf, C.err, 1800, () => {
                        this._stripTransientFeedbackFromTermBody();
                        this._syncMenuToTerm();
                    });
                }
                return;
            }
            const opts = this._menuMode === "step2" ? this._step2Options : this._step1Options;
            const choice = opts[this._selectedIndex];
            if (this._menuMode === "step1") {
                if (choice.correct) {
                    this._showFeedback(`> Fault confirmed at line ${choice.addr}.`, C.normal, 1000, () => {
                        this._stripTransientFeedbackFromTermBody();
                        this._menuMode = "step2";
                        this._selectedIndex = 0;
                        this._syncMenuToTerm();
                    });
                } else {
                    this._showFeedback(`> INCORRECT. Line ${choice.addr} is valid.`, C.err, 1500, () => {
                        this._menuMode = "step1";
                        this._stripTransientFeedbackFromTermBody();
                        this._syncMenuToTerm();
                    });
                }
            } else if (this._menuMode === "step2") {
                if (choice.correct) {
                    const accepted = `> Replacement accepted: ${choice.text}`;
                    this._term._statusBarOnline = true;
                    this._term._puzzleMenuActive = false;
                    this._term._menuState = null;
                    this._term.refresh();
                    this._runSuccessSequence(accepted);
                } else {
                    this._showFeedback("> Test packet failed. Router rejects fix.", C.err, 1500, () => {
                        this._menuMode = "step2";
                        this._stripTransientFeedbackFromTermBody();
                        this._syncMenuToTerm();
                    });
                }
            }
        }

        _resolveWinSwitchId() {
            if (this._sessionWinSwitchId > 0) return this._sessionWinSwitchId;
            const p = this._puzzle || {};
            const ps = Number(p.winSwitchId || 0);
            if (ps > 0) return ps;
            return winSwitchId > 0 ? winSwitchId : 0;
        }

        _applyWinSwitchIfConfigured() {
            const sid = this._resolveWinSwitchId();
            if (sid > 0 && $gameSwitches) {
                $gameSwitches.setValue(sid, true);
            }
        }

        _closeTerminal(success) {
            this._clearFeedbackTimeout();
            if (this._term) {
                this._term._successLogActive = false;
            }
            if (success) {
                this._applyWinSwitchIfConfigured();
            }
            if ($gameMap) {
                $gameMap._terminalActive = false;
            }
            SceneManager.pop();
        }

        _runSuccessSequence(acceptedLine) {
            this._isProcessing = true;
            this._clearSuccessTimeouts();
            this._clearFeedbackTimeout();
            this._term._bodyLines = [];
            this._term._successLogActive = true;
            this._term._statusBarOnline = true;
            this._term.refresh();
            const scene = this;
            const C = this._scenePal();
            const lab = String((this._puzzle && this._puzzle.routerLabel) || "R0").toUpperCase();
            const customMsgs = this._puzzle && this._puzzle.successMessages;
            let lines;
            if (customMsgs && customMsgs.length) {
                lines = customMsgs.map((text, index) => ({
                    text: String(text),
                    delay: index * 400,
                }));
            } else {
                lines = [
                    { text: acceptedLine || "> Fix accepted.", delay: 0 },
                    { text: "> Recompiling firmware...", delay: 400 },
                    { text: "> Verifying instruction set...", delay: 800 },
                    { text: "> Test packet: TTL=10 -> output: 9 [OK]", delay: 1200 },
                    { text: "> Routing table reloaded.", delay: 1600 },
                    { text: "", delay: 2000 },
                    { text: `  ${lab} ONLINE`, delay: 2400 },
                    { text: "  Status: OPERATIONAL", delay: 2800 },
                    { text: "  Area 0: ONLINE", delay: 3200 },
                    { text: "  Area 1: ONLINE", delay: 3600 },
                ];
            }
            lines.forEach((row, index) => {
                const id = setTimeout(() => {
                    if (SceneManager._scene !== scene) return;
                    if (row.text !== "") {
                        scene._term.appendStyledBlock(row.text, C.normal);
                    } else {
                        scene._term.appendStyledBlock(" ", C.normal);
                    }
                    scene._term.refresh();
                    if (index === lines.length - 1) {
                        scene._isProcessing = false;
                        scene._puzzleSolved = true;
                        scene._applyWinSwitchIfConfigured();
                        playPuzzleWinSeIfConfigured();
                        scene._term.setAwaitEnterToExit(true);
                        scene._term.refresh();
                    }
                }, row.delay);
                scene._successTimeouts.push(id);
            });
        }

        _sleep(ms) {
            return new Promise((resolve) => setTimeout(resolve, ms));
        }

        async _typewriterLine(text, color, charDelay, lineDelay, extra) {
            const lineObj = Object.assign({ kind: "plain", text: "", color }, extra || {});
            this._term._bodyLines.push(lineObj);
            const t = String(text || "");
            if (!t.length) {
                lineObj.text = " ";
                this._term.refresh();
                await this._sleep(lineDelay);
                return;
            }
            for (let i = 0; i < t.length; i++) {
                lineObj.text += t[i];
                playTypewriterTickSe();
                this._term.refresh();
                await this._sleep(charDelay);
            }
            await this._sleep(lineDelay);
        }

        async _typewriterOkLine(text, charDelay, lineDelay) {
            await this._typewriterLine(text, this._term._pal().normalDim, charDelay, lineDelay, {
                bootOkHighlight: true,
            });
        }

        async _runCustomBootSequence(steps) {
            const C = this._term._pal();
            for (const step of steps) {
                const color = colorKeyToCss(step.color || "normal", C);
                const extra = {};
                if (step.style === "bootInit") extra.bootInit = true;
                if (step.style === "bootOk") extra.bootOkHighlight = true;
                if (step.style === "bootFault") extra.bootFaultTail = true;
                await this._typewriterLine(
                    step.text,
                    color,
                    step.charDelay != null ? step.charDelay : 12,
                    step.lineDelay != null ? step.lineDelay : 200,
                    extra
                );
            }
            await this._sleep(1000);
            this._term._bodyLines = [];
            this._showDebugConsole();
        }

        _showDebugConsole() {
            if (this._term._usesTwoColumnSections()) {
                this._term._bodyLines = [];
            } else {
                this._term._bodyLines = buildDebugConsoleRows(this._term);
            }
            this._term._phase = "ready";
            this._term._inputEnabled = true;
            const label = String((this._puzzle && this._puzzle.routerLabel) || "R0")
                .trim()
                .toLowerCase();
            this._term._prompt = `cisco-${label}#`;
            this._bootComplete = true;
            this._initPuzzleMenus();
            this._term.refresh();
        }

        _finishUnknownBoot() {
            this._isProcessing = false;
            this._showDebugConsole();
        }

        async _runBootSequenceAsync() {
            this._isProcessing = true;
            this._bootComplete = false;
            this._term._bodyLines = [];
            this._term.refresh();
            const C = this._term._pal();
            const custom =
                this._puzzle && this._puzzle.customBootSequence && this._puzzle.customBootSequence.length;
            try {
                if (custom) {
                    await this._runCustomBootSequence(this._puzzle.customBootSequence);
                    return;
                }
                await this._typewriterLine("[ R0 BOOT SEQUENCE INITIATED ]", C.normal, 20, 500, {
                    bootInit: true,
                });
                await this._typewriterLine("", C.normal, 0, 200);
                await this._typewriterOkLine("> POST: power-on self test......... OK", 12, 200);
                await this._typewriterOkLine("> Loading bootloader v2.4.1........ OK", 12, 200);
                await this._typewriterOkLine("> Initializing CPU................. OK", 12, 200);
                await this._typewriterOkLine("> Checking memory (256MB).......... OK", 12, 200);
                await this._typewriterOkLine("> Loading IOS firmware............. OK", 12, 200);
                await this._typewriterOkLine("> Mounting routing table........... OK", 12, 200);
                await this._typewriterOkLine("> Starting OSPF daemon............. OK", 12, 200);
                await this._typewriterLine(
                    "> Loading ttl_handler.asm.......... FAULT!",
                    C.normalDim,
                    12,
                    400,
                    { bootFaultTail: true }
                );
                await this._typewriterLine("", C.normal, 0, 200);
                await this._typewriterLine(
                    `ERROR: Invalid instruction at memory address ${String(
                        (this._puzzle && this._puzzle.buggyAddress) || "0x03"
                    )}`,
                    C.err,
                    12,
                    200
                );
                await this._typewriterLine("Router halted.", C.err, 12, 400);
                await this._typewriterLine("", C.normal, 0, 200);
                await this._typewriterLine("> Entering debug mode...", C.warn, 18, 1000);
                await this._sleep(1000);
                this._term._bodyLines = [];
                this._showDebugConsole();
            } finally {
                this._isProcessing = false;
            }
        }

        _onKeyDown(e) {
            if (!(SceneManager._scene instanceof Scene_LiviaRouterTerminal)) return;
            if (SceneManager._scene !== this) return;

            e.preventDefault();
            e.stopPropagation();
            if (typeof e.stopImmediatePropagation === "function") {
                e.stopImmediatePropagation();
            }

            if (!this._term) return;

            if (!this._bootComplete) return;

            if (this._menuMode === "feedback") return;

            if (this._puzzleSolved && this._term._awaitEnterToExit) {
                if (e.key === "Enter" || e.key === "Escape") {
                    this._closeTerminal(true);
                }
                return;
            }

            if (this._isProcessing && !this._puzzleSolved) return;

            if (!this._term._inputEnabled) return;

            if (this._term._awaitEnterToExit) return;

            if (!this._term._puzzleMenuActive) {
                if (e.key === "Escape") {
                    this._closeTerminal(false);
                }
                return;
            }

            if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
                this._selectedIndex = Math.max(0, this._selectedIndex - 1);
                this._refreshMenu();
                return;
            }
            if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
                const list =
                    this._menuMode === "step2"
                        ? this._step2Options
                        : this._menuMode === "single"
                          ? this._menuOptions
                          : this._step1Options;
                this._selectedIndex = Math.min(list.length - 1, this._selectedIndex + 1);
                this._refreshMenu();
                return;
            }
            if (e.key === "Enter") {
                this._confirmSelection();
                return;
            }
            if (e.key === "Escape") {
                if (this._menuMode === "step2") {
                    this._stripTransientFeedbackFromTermBody();
                    this._menuMode = "step1";
                    this._selectedIndex = 0;
                    this._refreshMenu();
                } else {
                    this._closeTerminal(false);
                }
            }
        }
    }

    Scene_LiviaRouterTerminal._bootPuzzleId = null;
    Scene_LiviaRouterTerminal._bootRouterId = null;
    Scene_LiviaRouterTerminal._bootWinSwitchId = 0;

    PluginManager.registerCommand(PLUGIN_NAME, "OpenRouterTerminal", (args) => {
        const puzzleId = String(args.puzzleId || "r0_ttl").trim();
        const routerId = String(args.routerId || "").trim();
        Scene_LiviaRouterTerminal._bootPuzzleId = puzzleId;
        Scene_LiviaRouterTerminal._bootRouterId = routerId;
        const wso = Number(args.winSwitchOverride);
        Scene_LiviaRouterTerminal._bootWinSwitchId = Number.isFinite(wso) && wso > 0 ? Math.floor(wso) : 0;
        if ($gameMap) {
            $gameMap._terminalActive = true;
        }
        SceneManager.snapForBackground();
        SceneManager.push(Scene_LiviaRouterTerminal);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "CloseRouterTerminal", () => {
        if (SceneManager._scene instanceof Scene_LiviaRouterTerminal) {
            if ($gameMap) {
                $gameMap._terminalActive = false;
            }
            SceneManager.pop();
        }
    });

    window.Scene_LiviaRouterTerminal = Scene_LiviaRouterTerminal;
    window[PLUGIN_NAME] = { loadPuzzles, BUILTIN_PUZZLES, COLOR_SCHEMES };
})();
