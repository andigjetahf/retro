/*:
 * @target MZ
 * @plugindesc Cisco CLI puzzles - two_worlds1–2 (dual-WAN OSPF), two_worlds4 (Daniel finale), reserved two_worlds5–7
 * @author Livia Hada
 * @url
 *
 * @param defaultHostname
 * @text Default hostname
 * @type string
 * @default R0
 *
 * @param enablePassword
 * @text Enable password (blank = none)
 * @type string
 * @default
 *
 * @param strictAbbreviations
 * @text Strict unique abbreviations
 * @type boolean
 * @default true
 *
 * @param scenarioJson
 * @text Scenario JSON (override)
 * @desc Leave empty to use built-in scenarios: two_worlds1, two_worlds2, two_worlds4, two_worlds5–7 (placeholders).
 * @type multiline_string
 * @default
 *
 * @param winSwitchId
 * @text Win switch - two_worlds1 / R0 (0 = off)
 * @desc 0 = not used; then use Solved marker variable, or built-in puzzles auto-save completion on the party (see Persist solved terminal state).
 * @type switch
 * @default 0
 *
 * @param winSwitchIdCampus
 * @text Win switch - two_worlds2 / R1 (0 = off)
 * @type switch
 * @default 0
 *
 * @param winSwitchIdDaniel
 * @text Win switch - two_worlds4 / Daniel finale (0 = off)
 * @desc Turns ON when the player shuts down both of Daniel's uplinks (the boss-fight CLI puzzle).
 * @type switch
 * @default 0
 *
 * @param winSwitchOffOnReset
 * @text Turn win switch OFF on reset
 * @type boolean
 * @default true
 *
 * @param persistSolvedState
 * @text Persist solved terminal state
 * @desc When ON, reopening the terminal after a win loads a solved baseline (see scenario win.persistedBaseline) and does not clear the win switch on open. ResetTerminal still clears if configured. Requires a win switch, Solved marker variable, or (built-in puzzles only) the plugin stores progress on $gameParty when both are 0.
 * @type boolean
 * @default true
 *
 * @param solvedPersistVariableId
 * @text Solved marker variable (0 = off)
 * @desc If set, ORs a per-scenario bit when the player wins (in addition to the win switch). Built-ins: two_worlds1=1, two_worlds2=2, two_worlds4=8, two_worlds5=16, two_worlds6=32, two_worlds7=64. Use one variable so each puzzle keeps its own solved state. ResetTerminal clears the whole value to 0.
 * @type variable
 * @default 0
 *
 * @param storyGateSwitchId
 * @text Story gate switch (0 = off)
 * @desc When not 0, this switch mirrors whether the *current* scenario (see Set scenario / last open) is solved: OFF until the puzzle is cleared, ON after a win (same sources as Persist solved). Use this switch as a page condition on later map events so they stay inactive until the terminal is solved. Opening the terminal runs a sync so the gate turns OFF as soon as the scene loads if still unsolved.
 * @type switch
 * @default 0
 *
 * @param terminalFontSize
 * @text Terminal font size
 * @type number
 * @min 12
 * @max 32
 * @default 20
 *
 * @command OpenTerminal
 * @text Open terminal
 * @desc Pushes the Cisco terminal scene.
 *
 * @arg scenarioId
 * @text Scenario id
 * @type string
 * @default two_worlds1
 *
 * @command OpenTerminalSite
 * @text Open terminal (R0 / two_worlds1)
 * @desc Opens two_worlds1 - R0, Gi0/0 10.0.0.0/30 (area 0) + Gi0/1 10.0.1.0/24 (area 1).
 *
 * @command OpenTerminalCampus
 * @text Open terminal (R1 / two_worlds2)
 * @desc Opens two_worlds2 - R1, 192.168.100.x /30 links, OSPF areas 0 & 10.
 *
 * @command OpenTerminalDaniel
 * @text Open terminal (Daniel finale / two_worlds4)
 * @desc Opens the Daniel shutdown finale: both uplinks start UP; the puzzle is solved when both interfaces are shutdown.
 *
 * @command CloseTerminal
 * @text Close terminal
 * @desc Returns to the previous scene if terminal is on top.
 *
 * @command ResetTerminal
 * @text Reset terminal state
 * @desc Reloads scenario baseline (in memory). Does not open the scene.
 *
 * @arg scenarioId
 * @text Scenario id
 * @type string
 * @default two_worlds1
 *
 * @command SetScenario
 * @text Set scenario (next open)
 * @desc Sets which scenario loads on next open/reset.
 *
 * @arg scenarioId
 * @text Scenario id
 * @type string
 * @default two_worlds1
 *
 * @command SyncStoryGate
 * @text Sync story gate switch
 * @desc Updates the Story gate switch from the current scenario's solved state (same as after terminal open / command line). Use after loading a save or changing switches manually if needed.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CiscoTerminalMZ";
    const params = PluginManager.parameters(PLUGIN_NAME);

    const defaultHostname = String(params.defaultHostname || "R0");
    const enablePassword = String(params.enablePassword || "");
    const strictAbbreviations = params.strictAbbreviations === "true";
    const scenarioJsonParam = String(params.scenarioJson || "").trim();
    const winSwitchId = Number(params.winSwitchId || 0);
    const winSwitchIdCampus = Number(params.winSwitchIdCampus || 0);
    const winSwitchIdDaniel = Number(params.winSwitchIdDaniel || 0);
    const winSwitchOffOnReset = params.winSwitchOffOnReset === "true";
    const persistSolvedState = params.persistSolvedState !== "false";
    const solvedPersistVariableId = Number(params.solvedPersistVariableId || 0);
    const storyGateSwitchId = Number(params.storyGateSwitchId || 0);
    const terminalFontSize = Number(params.terminalFontSize || 20);

    //-------------------------------------------------------------------------
    // Built-in scenarios (dual-WAN OSPF: interface areas must match remote / win baseline)
    //-------------------------------------------------------------------------
    const BUILTIN_SCENARIOS = {
        two_worlds1: {
            id: "two_worlds1",
            initialHostname: "R0",
            interfaces: {
                "GigabitEthernet0/0": {
                    ip: "10.0.0.1",
                    mask: "255.255.255.252",
                    neighborRouter: "R_WorldA",
                    neighborIp: "10.0.0.2",
                },
                "GigabitEthernet0/1": {
                    ip: "10.0.1.1",
                    mask: "255.255.255.0",
                    neighborRouter: "R_WorldB",
                    neighborIp: "10.0.1.2",
                },
            },
            remoteRouters: {
                R_WorldA: {
                    routes: [{ network: "10.1.0.0", mask: "255.255.0.0", area: 1 }],
                },
                R_WorldB: {
                    routes: [{ network: "10.2.0.0", mask: "255.255.0.0", area: 1 }],
                },
            },
            initialOspf: {
                processId: 1,
                routerId: "1.1.1.1",
                networks: [],
                passiveDefault: false,
                passiveIfaces: [],
                activeExceptions: [],
                areaRanges: [],
            },
            win: {
                expectIfaceAreas: { "GigabitEthernet0/0": 0, "GigabitEthernet0/1": 1 },
                requireAdjacencies: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
                persistedBaseline: {
                    initialIfShutdown: [],
                    initialOspfNetworks: [
                        { network: "10.0.0.0", wildcard: "0.0.0.3", area: 0 },
                        { network: "10.0.1.0", wildcard: "0.0.0.255", area: 1 },
                    ],
                },
            },
            initialIfShutdown: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
        },
        two_worlds2: {
            id: "two_worlds2",
            initialHostname: "R1",
            interfaces: {
                "GigabitEthernet0/0": {
                    ip: "192.168.100.1",
                    mask: "255.255.255.252",
                    neighborRouter: "R_NorthPOP",
                    neighborIp: "192.168.100.2",
                },
                "GigabitEthernet0/1": {
                    ip: "192.168.100.5",
                    mask: "255.255.255.252",
                    neighborRouter: "R_SouthPOP",
                    neighborIp: "192.168.100.6",
                },
            },
            remoteRouters: {
                R_NorthPOP: {
                    routes: [{ network: "172.16.0.0", mask: "255.255.0.0", area: 10 }],
                },
                R_SouthPOP: {
                    routes: [{ network: "192.168.200.0", mask: "255.255.255.0", area: 10 }],
                },
            },
            initialOspf: {
                processId: 1,
                routerId: "2.2.2.2",
                networks: [],
                passiveDefault: false,
                passiveIfaces: [],
                activeExceptions: [],
                areaRanges: [],
            },
            win: {
                expectIfaceAreas: { "GigabitEthernet0/0": 0, "GigabitEthernet0/1": 10 },
                requireAdjacencies: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
                persistedBaseline: {
                    initialIfShutdown: [],
                    initialOspfNetworks: [
                        { network: "192.168.100.0", wildcard: "0.0.0.3", area: 0 },
                        { network: "192.168.100.4", wildcard: "0.0.0.3", area: 10 },
                    ],
                },
            },
            initialIfShutdown: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
        },
        // Final boss CLI: Daniel's node. Both uplinks start UP and adjacencies are FULL.
        // Win condition is the OPPOSITE of two_worlds1–2: shut down BOTH interfaces.
        // Narratively this represents the player closing Daniel's two connections
        // (his node to her world, and his node to the network world) to free herself.
        two_worlds4: {
            id: "two_worlds4",
            initialHostname: "DANIEL",
            interfaces: {
                "GigabitEthernet0/0": {
                    ip: "169.254.1.1",
                    mask: "255.255.255.252",
                    neighborRouter: "R_RealWorld",
                    neighborIp: "169.254.1.2",
                },
                "GigabitEthernet0/1": {
                    ip: "169.254.2.1",
                    mask: "255.255.255.252",
                    neighborRouter: "R_NetworkWorld",
                    neighborIp: "169.254.2.2",
                },
            },
            remoteRouters: {
                R_RealWorld: {
                    routes: [{ network: "10.0.0.0", mask: "255.0.0.0", area: 1 }],
                },
                R_NetworkWorld: {
                    routes: [{ network: "172.16.0.0", mask: "255.255.0.0", area: 2 }],
                },
            },
            initialOspf: {
                processId: 1,
                routerId: "13.13.13.13",
                networks: [
                    { network: "169.254.1.0", wildcard: "0.0.0.3", area: 1 },
                    { network: "169.254.2.0", wildcard: "0.0.0.3", area: 2 },
                ],
                passiveDefault: false,
                passiveIfaces: [],
                activeExceptions: [],
                areaRanges: [],
            },
            win: {
                requireShutdown: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
                persistedBaseline: {
                    initialIfShutdown: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
                    initialOspfNetworks: [
                        { network: "169.254.1.0", wildcard: "0.0.0.3", area: 1 },
                        { network: "169.254.2.0", wildcard: "0.0.0.3", area: 2 },
                    ],
                },
            },
            initialIfShutdown: [],
        },
        two_worlds5: {
            id: "two_worlds5",
            initialHostname: "RESERVED5",
            welcomeExtraLines: [
                "**************************************************************************",
                "* REZERVIM puzzle #5: skenar bosh - shtoni interfaqe / OSPF / win kur jeni gati. *",
                "**************************************************************************",
                "",
            ],
            interfaces: {},
            remoteRouters: {},
            initialOspf: {
                processId: 1,
                routerId: "5.5.5.5",
                networks: [],
                passiveDefault: false,
                passiveIfaces: [],
                activeExceptions: [],
                areaRanges: [],
            },
            initialIfShutdown: [],
        },
        two_worlds6: {
            id: "two_worlds6",
            initialHostname: "RESERVED6",
            welcomeExtraLines: [
                "**************************************************************************",
                "* REZERVIM puzzle #6: skenar bosh - shtoni interfaqe / OSPF / win kur jeni gati. *",
                "**************************************************************************",
                "",
            ],
            interfaces: {},
            remoteRouters: {},
            initialOspf: {
                processId: 1,
                routerId: "6.6.6.6",
                networks: [],
                passiveDefault: false,
                passiveIfaces: [],
                activeExceptions: [],
                areaRanges: [],
            },
            initialIfShutdown: [],
        },
        two_worlds7: {
            id: "two_worlds7",
            initialHostname: "RESERVED7",
            welcomeExtraLines: [
                "**************************************************************************",
                "* REZERVIM puzzle #7: skenar bosh - shtoni interfaqe / OSPF / win kur jeni gati. *",
                "**************************************************************************",
                "",
            ],
            interfaces: {},
            remoteRouters: {},
            initialOspf: {
                processId: 1,
                routerId: "7.7.7.7",
                networks: [],
                passiveDefault: false,
                passiveIfaces: [],
                activeExceptions: [],
                areaRanges: [],
            },
            initialIfShutdown: [],
        },
    };

    function winSwitchForScenarioId(scenarioId) {
        const sid = resolveScenarioId(scenarioId);
        if (sid === "two_worlds5" || sid === "two_worlds6" || sid === "two_worlds7") return 0;
        if (sid === "two_worlds2") return winSwitchIdCampus;
        if (sid === "two_worlds4") return winSwitchIdDaniel;
        return winSwitchId;
    }

    /** One bit per built-in scenario so a single game variable does not mark every puzzle "solved". */
    const SOLVED_VAR_BIT = {
        two_worlds1: 1,
        two_worlds2: 2,
        two_worlds4: 8,
        two_worlds5: 16,
        two_worlds6: 32,
        two_worlds7: 64,
    };

    function solvedPersistBitForScenarioId(scenarioId) {
        const sid = resolveScenarioId(scenarioId);
        return SOLVED_VAR_BIT[sid] || 0;
    }

    function readSolvedPersistVariable() {
        if (solvedPersistVariableId <= 0 || !$gameVariables) return 0;
        return Number($gameVariables.value(solvedPersistVariableId)) | 0;
    }

    function mergeSolvedPersistBitForScenario(scenarioId) {
        const bit = solvedPersistBitForScenarioId(scenarioId);
        if (bit === 0 || solvedPersistVariableId <= 0 || !$gameVariables) return;
        const cur = readSolvedPersistVariable();
        $gameVariables.setValue(solvedPersistVariableId, cur | bit);
    }

    /** When win switch and solved variable are both unset (0), OR built-in wins into this mask on $gameParty (saved with the game). */
    const PARTY_SOLVED_MASK_KEY = "_ciscoTerminalMZSolved";

    function partySolvedMask() {
        if (!$gameParty) return 0;
        const raw = $gameParty[PARTY_SOLVED_MASK_KEY];
        return raw == null ? 0 : Number(raw) | 0;
    }

    function mergePartySolvedBitForScenario(scenarioId) {
        const bit = solvedPersistBitForScenarioId(scenarioId);
        if (bit === 0 || !$gameParty) return;
        $gameParty[PARTY_SOLVED_MASK_KEY] = partySolvedMask() | bit;
    }

    function usesPartySolvedFallback(scenarioId) {
        const sw = winSwitchForScenarioId(scenarioId);
        return sw <= 0 && solvedPersistVariableId <= 0;
    }

    //-------------------------------------------------------------------------
    // IP helpers
    //-------------------------------------------------------------------------
    function ipToLong(ip) {
        const p = ip.split(".").map((x) => Number(x));
        if (p.length !== 4 || p.some((n) => !Number.isFinite(n) || n < 0 || n > 255)) return null;
        return ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3];
    }

    function longToIp(n) {
        return [
            (n >>> 24) & 255,
            (n >>> 16) & 255,
            (n >>> 8) & 255,
            n & 255,
        ].join(".");
    }

    function maskToLong(mask) {
        return ipToLong(mask);
    }

    function prefixLenFromMaskLong(maskLong) {
        let m = maskLong >>> 0;
        let c = 0;
        while (m & 0x80000000) {
            c++;
            m = (m << 1) >>> 0;
        }
        if (m !== 0) return null;
        return c;
    }

    function applyWildcard(networkLong, wildcardLong) {
        const maskLong = (~wildcardLong) >>> 0;
        return { networkLong, maskLong };
    }

    function matchNetworkCommand(ifaceIp, ifaceMaskLong, net, wild) {
        const nl = ipToLong(net);
        const wl = ipToLong(wild);
        const il = ipToLong(ifaceIp);
        if (nl === null || wl === null || il === null) return false;
        const inv = (~wl) >>> 0;
        return (il & inv) === (nl & inv);
    }

    function cidrNotation(network, mask) {
        const ml = maskToLong(mask);
        const nl = ipToLong(network);
        const pl = prefixLenFromMaskLong(ml);
        if (pl === null) return `${network} ${mask}`;
        return `${longToIp(nl & ml)}/${pl}`;
    }

    function networkAddress(ip, mask) {
        const il = ipToLong(ip);
        const ml = maskToLong(mask);
        if (il === null || ml === null) return ip;
        return longToIp(il & ml);
    }

    //-------------------------------------------------------------------------
    // Interface name canonicalization
    //-------------------------------------------------------------------------
    const IFACE_ALIASES = [
        [/^gigabitethernet\s*(\d+)\s*\/\s*(\d+)$/i, (m) => `GigabitEthernet${m[1]}/${m[2]}`],
        [/^gi\s*(\d+)\s*\/\s*(\d+)$/i, (m) => `GigabitEthernet${m[1]}/${m[2]}`],
        [/^gige\s*(\d+)\s*\/\s*(\d+)$/i, (m) => `GigabitEthernet${m[1]}/${m[2]}`],
        [/^gigabitethernet(\d+)\/(\d+)$/i, (m) => `GigabitEthernet${m[1]}/${m[2]}`],
        [/^gi(\d+)\/(\d+)$/i, (m) => `GigabitEthernet${m[1]}/${m[2]}`],
    ];

    function canonicalIfaceName(raw, ifaceMap) {
        if (!raw) return null;
        const t = raw.trim();
        const compact = t.replace(/\s+/g, "");
        if (ifaceMap) {
            for (const k of Object.keys(ifaceMap)) {
                if (k.replace(/\s+/g, "") === compact) return k;
                if (k.toLowerCase() === t.toLowerCase()) return k;
            }
        }
        const low = compact.toLowerCase();
        for (const [re, fn] of IFACE_ALIASES) {
            const m = low.match(re);
            if (m) return fn(m);
        }
        if (/^gigabitethernet\d+\/\d+$/i.test(low)) {
            return low.replace(/^gigabitethernet/i, "GigabitEthernet");
        }
        return null;
    }

    //-------------------------------------------------------------------------
    // Tokenizer
    //-------------------------------------------------------------------------
    function tokenize(line) {
        return line
            .trim()
            .split(/\s+/)
            .filter((tok) => tok.length > 0);
    }

    //-------------------------------------------------------------------------
    // Abbreviation resolver
    //-------------------------------------------------------------------------
    function shortestUniquePrefixLen(word, candidates) {
        let len = 1;
        const w = word;
        while (len <= w.length) {
            const pref = w.slice(0, len).toLowerCase();
            const hits = candidates.filter((c) => c.toLowerCase().startsWith(pref));
            if (hits.length === 1) return len;
            len++;
        }
        return w.length;
    }

    function uniqueExpand(token, candidates, strict) {
        if (!token) return { ok: false, error: "% Incomplete command." };
        const tl = token.toLowerCase();
        const matches = candidates.filter((c) => c.toLowerCase().startsWith(tl));
        if (matches.length === 0) {
            return { ok: false, error: "% Invalid input detected at '^' marker." };
        }
        if (matches.length > 1) {
            return { ok: false, error: "% Ambiguous command." };
        }
        const resolved = matches[0];
        if (strict) {
            const need = shortestUniquePrefixLen(resolved, candidates);
            if (token.length < need) {
                return { ok: false, error: "% Ambiguous command." };
            }
        }
        return { ok: true, value: resolved };
    }

    //-------------------------------------------------------------------------
    // Session + engine
    //-------------------------------------------------------------------------
    const MODE = {
        USER: "USER",
        PRIVILEGED: "PRIVILEGED",
        CONFIG: "CONFIG",
        CONFIG_IF: "CONFIG_IF",
        CONFIG_ROUTER: "CONFIG_ROUTER",
    };

    function cloneDeep(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function resolveScenarioId(id) {
        const raw = String(id || "").trim();
        if (raw === "two_worlds" || raw === "site_corridor") return "two_worlds1";
        if (raw === "campus_dualwan") return "two_worlds2";
        if (raw === "dc_edge_pair") return "two_worlds1";
        return raw;
    }

    function loadScenario(id) {
        if (scenarioJsonParam) {
            try {
                return JSON.parse(scenarioJsonParam);
            } catch (e) {
                throw new Error(`${PLUGIN_NAME}: scenarioJson parse error`);
            }
        }
        const resolved = resolveScenarioId(id);
        const s = BUILTIN_SCENARIOS[resolved];
        if (!s) throw new Error(`${PLUGIN_NAME}: unknown scenario '${id}'`);
        return cloneDeep(s);
    }

    function isPuzzleMarkedSolved() {
        const sid = resolveScenarioId(CiscoTerminalMZ._scenarioId || "two_worlds1");
        const sw = winSwitchForScenarioId(sid);
        if (sw > 0 && $gameSwitches && $gameSwitches.value(sw)) return true;
        const bit = solvedPersistBitForScenarioId(sid);
        if (bit !== 0 && solvedPersistVariableId > 0 && $gameVariables) {
            const v = readSolvedPersistVariable();
            if ((v & bit) !== 0) return true;
        }
        if (usesPartySolvedFallback(sid) && bit !== 0 && (partySolvedMask() & bit) !== 0) {
            return true;
        }
        return false;
    }

    /** When storyGateSwitchId > 0, mirrors isPuzzleMarkedSolved() for the current scenario id. */
    function syncStoryGateSwitch() {
        if (storyGateSwitchId <= 0 || !$gameSwitches) return;
        $gameSwitches.setValue(storyGateSwitchId, isPuzzleMarkedSolved());
    }

    /** Mutates scenario clone; returns true if win.persistedBaseline was applied. */
    function applyPersistedBaselineToScenario(sc) {
        const w = sc.win;
        const pb = w && w.persistedBaseline;
        if (!pb) return false;
        if (Array.isArray(pb.initialIfShutdown)) {
            sc.initialIfShutdown = cloneDeep(pb.initialIfShutdown);
        } else {
            sc.initialIfShutdown = [];
        }
        if (Array.isArray(pb.initialOspfNetworks)) {
            const io = cloneDeep(sc.initialOspf || {
                processId: 1,
                routerId: "0.0.0.0",
                networks: [],
                passiveDefault: false,
                passiveIfaces: [],
                activeExceptions: [],
                areaRanges: [],
            });
            io.networks = cloneDeep(pb.initialOspfNetworks);
            sc.initialOspf = io;
        }
        return true;
    }

    class CiscoTerminalEngine {
        constructor(scenario) {
            this.scenario = scenario;
            this.mode = MODE.USER;
            this.hostname = scenario.initialHostname || defaultHostname;
            this.currentIface = null;
            this.ospfProcessContext = null;
            this.pendingEnablePassword = false;
            this.ospf = cloneDeep(scenario.initialOspf || {
                processId: 1,
                routerId: "0.0.0.0",
                networks: [],
                passiveDefault: false,
                passiveIfaces: [],
                activeExceptions: [],
                areaRanges: [],
            });
            this.ifShutdown = {};
            if (Array.isArray(scenario.initialIfShutdown)) {
                for (const n of scenario.initialIfShutdown) {
                    this.ifShutdown[n] = true;
                }
            }
            this.descriptions = {};
            this.terminalLength = 24;
            this._lastInvalidTokenIndex = -1;
        }

        _logTimestamp() {
            const d = new Date();
            const mo = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()];
            const pad = (n, w = 2) => String(n).padStart(w, "0");
            const ms = String(d.getMilliseconds()).padStart(3, "0");
            return `*${mo} ${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${ms}`;
        }

        _snapshotState() {
            const m = {};
            for (const ifn of Object.keys(this.scenario.interfaces)) {
                const down = !!this.ifShutdown[ifn];
                const adj = this.adjacencyFor(ifn);
                m[ifn] = {
                    down,
                    adjState: adj.state,
                    neighborId: adj.neighborId || null,
                };
            }
            return m;
        }

        prompt() {
            const h = this.hostname;
            switch (this.mode) {
                case MODE.USER:
                    return `${h}>`;
                case MODE.PRIVILEGED:
                    return `${h}#`;
                case MODE.CONFIG:
                    return `${h}(config)#`;
                case MODE.CONFIG_IF:
                    return `${h}(config-if)#`;
                case MODE.CONFIG_ROUTER:
                    return `${h}(config-router)#`;
                default:
                    return `${h}>`;
            }
        }

        ifaceParticipation(ifaceName) {
            const iface = this.scenario.interfaces[ifaceName];
            if (!iface || this.ifShutdown[ifaceName]) return { up: false };
            const matches = [];
            for (const row of this.ospf.networks) {
                if (matchNetworkCommand(iface.ip, null, row.network, row.wildcard)) {
                    matches.push(row);
                }
            }
            if (matches.length === 0) return { up: false };
            const w = this.scenario.win;
            const expectRaw = w && w.expectIfaceAreas ? w.expectIfaceAreas[ifaceName] : undefined;
            if (expectRaw !== undefined && expectRaw !== null && String(expectRaw) !== "") {
                const want = Number(expectRaw);
                for (let i = matches.length - 1; i >= 0; i--) {
                    if (Number(matches[i].area) === want) {
                        return { up: true, area: matches[i].area, row: matches[i] };
                    }
                }
            }
            const row = matches[matches.length - 1];
            return { up: true, area: row.area, row };
        }

        isPassive(ifaceName) {
            const part = this.ifaceParticipation(ifaceName);
            if (!part.up) return true;
            if (this.ospf.passiveDefault) {
                return !this.ospf.activeExceptions.includes(ifaceName);
            }
            return this.ospf.passiveIfaces.includes(ifaceName);
        }

        adjacencyFor(ifaceName) {
            const iface = this.scenario.interfaces[ifaceName];
            if (!iface) return { state: "DOWN", reason: "Unknown interface" };
            if (this.ifShutdown[ifaceName]) return { state: "DOWN", reason: "Interface shutdown" };
            const part = this.ifaceParticipation(ifaceName);
            if (!part.up) return { state: "DOWN", reason: "Not running OSPF on interface" };
            if (this.isPassive(ifaceName)) return { state: "DOWN", reason: "Passive interface" };
            return {
                state: "FULL",
                neighborId: iface.neighborRouter,
                neighborIp: iface.neighborIp,
                area: part.area,
            };
        }

        learnedRoutes() {
            const rows = [];
            const ifaces = Object.keys(this.scenario.interfaces);
            for (const ifn of ifaces) {
                const iface = this.scenario.interfaces[ifn];
                const adj = this.adjacencyFor(ifn);
                if (adj.state !== "FULL") continue;
                const nbr = this.scenario.remoteRouters[adj.neighborId];
                if (!nbr) continue;
                for (const rt of nbr.routes) {
                    const ifaceArea = Number(adj.area);
                    const rtArea = Number(rt.area);
                    // Area 0 on a link models a "broken / shared backbone" puzzle state: accept all remote areas (collision).
                    if (ifaceArea !== 0 && rtArea !== ifaceArea) continue;
                    rows.push({
                        code: "O",
                        network: rt.network,
                        mask: rt.mask,
                        via: iface.neighborIp,
                        iface: ifn,
                        area: adj.area,
                    });
                }
            }
            return rows;
        }

        connectedRoutes() {
            const out = [];
            for (const ifn of Object.keys(this.scenario.interfaces)) {
                if (this.ifShutdown[ifn]) continue;
                const iface = this.scenario.interfaces[ifn];
                out.push({
                    code: "C",
                    network: networkAddress(iface.ip, iface.mask),
                    mask: iface.mask,
                    via: "is directly connected",
                    iface: ifn,
                });
            }
            return out;
        }

        checkWin() {
            const w = this.scenario.win;
            if (!w) return false;
            // Inverse-style win: every listed interface must be shutdown (used by the Daniel finale).
            const shutdownList = w.requireShutdown || [];
            if (shutdownList.length > 0) {
                for (const ifn of shutdownList) {
                    if (!this.scenario.interfaces[ifn]) return false;
                    if (!this.ifShutdown[ifn]) return false;
                }
            }
            for (const ifn of w.requireAdjacencies || []) {
                if (this.adjacencyFor(ifn).state !== "FULL") return false;
            }
            const expect = w.expectIfaceAreas || {};
            for (const ifn of Object.keys(expect)) {
                const part = this.ifaceParticipation(ifn);
                if (!part.up) return false;
                if (Number(part.area) !== Number(expect[ifn])) return false;
            }
            // Guard against an empty win object accidentally auto-winning.
            const hasAnyCondition =
                shutdownList.length > 0 ||
                (w.requireAdjacencies && w.requireAdjacencies.length > 0) ||
                (w.expectIfaceAreas && Object.keys(w.expectIfaceAreas).length > 0);
            return hasAnyCondition;
        }

        //---------------------------------------------------------------------
        // Command execution
        //---------------------------------------------------------------------
        _caretLineForInvalidToken(rawLine, promptText, tokenIndex) {
            const line = String(rawLine || "");
            const matches = [...line.matchAll(/\S+/g)];
            let col = 0;
            if (matches.length > 0) {
                const idx = Math.max(0, Math.min(matches.length - 1, Number(tokenIndex) || 0));
                col = matches[idx].index || 0;
            }
            const promptPad = String(promptText || "").length + 1; // prompt + space before command text
            return `${" ".repeat(Math.max(0, promptPad + col))}^`;
        }

        execLine(rawLine) {
            const line = rawLine.replace(/\s+$/, "");
            const out = [];
            if (line.length === 0) return out;
            const promptBefore = this.prompt();
            this._lastInvalidTokenIndex = -1;

            const tokens = tokenize(line);
            const err = (msg) => {
                out.push(msg);
            };

            // Cisco-style output filter: `<command> | include|exclude|begin <pattern>`
            let pipeFilter = null;
            let activeTokens = tokens;
            const pIdx = tokens.indexOf("|");
            if (pIdx >= 0) {
                const ft = tokens.slice(pIdx + 1);
                activeTokens = tokens.slice(0, pIdx);
                if (ft.length < 2) {
                    out.push("% Pipe filter requires modifier and pattern.");
                    return out;
                }
                const k = ft[0].toLowerCase();
                if (!["include", "exclude", "begin"].includes(k)) {
                    out.push(`% Unknown pipe filter: ${ft[0]} (use include / exclude / begin)`);
                    return out;
                }
                pipeFilter = { kind: k, pattern: ft.slice(1).join(" ") };
            }

            const beforeState = this._snapshotState();
            const beforeMode = this.mode;
            try {
                this._dispatch(activeTokens, err);
            } catch (e) {
                out.push("% Internal error.");
            }
            const afterState = this._snapshotState();
            const ts = this._logTimestamp();
            const logs = [];
            for (const ifn of Object.keys(afterState)) {
                const b = beforeState[ifn];
                const a = afterState[ifn];
                if (!b || !a) continue;
                if (b.down !== a.down) {
                    if (a.down) {
                        logs.push(`${ts}: %LINK-5-CHANGED: Interface ${ifn}, changed state to administratively down`);
                        logs.push(`${ts}: %LINEPROTO-5-UPDOWN: Line protocol on Interface ${ifn}, changed state to down`);
                    } else {
                        logs.push(`${ts}: %LINK-3-UPDOWN: Interface ${ifn}, changed state to up`);
                        logs.push(`${ts}: %LINEPROTO-5-UPDOWN: Line protocol on Interface ${ifn}, changed state to up`);
                    }
                }
                if (b.adjState !== a.adjState) {
                    if (a.adjState === "FULL") {
                        logs.push(`${ts}: %OSPF-5-ADJCHG: Process ${this.ospf.processId}, Nbr ${a.neighborId} on ${ifn} from LOADING to FULL, Loading Done`);
                    } else if (b.adjState === "FULL") {
                        logs.push(`${ts}: %OSPF-5-ADJCHG: Process ${this.ospf.processId}, Nbr ${b.neighborId} on ${ifn} from FULL to DOWN, Neighbor Down: Interface down or detached`);
                    }
                }
            }
            const wasInConfig =
                beforeMode === MODE.CONFIG ||
                beforeMode === MODE.CONFIG_IF ||
                beforeMode === MODE.CONFIG_ROUTER;
            if (wasInConfig && this.mode === MODE.PRIVILEGED) {
                logs.push(`${ts}: %SYS-5-CONFIG_I: Configured from console by console`);
            }
            for (const l of logs) out.push(l);

            const invalidPos = out.findIndex((m) =>
                String(m).includes("% Invalid input detected at '^' marker.")
            );
            if (invalidPos >= 0) {
                // Some error paths emit the generic invalid-input message directly.
                // If no explicit token index was recorded, point at the last typed token.
                const fallbackIdx = Math.max(0, tokens.length - 1);
                const idx = this._lastInvalidTokenIndex >= 0 ? this._lastInvalidTokenIndex : fallbackIdx;
                const marker = this._caretLineForInvalidToken(line, promptBefore, idx);
                out.splice(invalidPos, 0, marker);
            }

            const won = this.checkWin();
            const winSw = winSwitchForScenarioId(this.scenario.id);
            if (won && winSw > 0 && $gameSwitches) {
                $gameSwitches.setValue(winSw, true);
            }
            if (won) {
                mergeSolvedPersistBitForScenario(this.scenario.id);
                if (usesPartySolvedFallback(this.scenario.id)) {
                    mergePartySolvedBitForScenario(this.scenario.id);
                }
            }
            if (!won) {
                CiscoTerminalMZ._wasWinning = false;
            } else if (won && !CiscoTerminalMZ._wasWinning) {
                CiscoTerminalMZ._wasWinning = true;
                CiscoTerminalMZ.requestWinAnimation = true;
            }
            syncStoryGateSwitch();

            if (pipeFilter) {
                const flat = out.reduce((acc, o) => {
                    String(o).split("\n").forEach((s) => acc.push(s));
                    return acc;
                }, []);
                let res = flat;
                if (pipeFilter.kind === "include") {
                    res = flat.filter((l) => l.includes(pipeFilter.pattern));
                } else if (pipeFilter.kind === "exclude") {
                    res = flat.filter((l) => !l.includes(pipeFilter.pattern));
                } else if (pipeFilter.kind === "begin") {
                    const i = flat.findIndex((l) => l.includes(pipeFilter.pattern));
                    res = i < 0 ? [] : flat.slice(i);
                }
                out.length = 0;
                if (res.length > 0) out.push(res.join("\n"));
            }
            return out;
        }

        _dispatch(tokens, err) {
            const t0 = tokens[0];
            if (!t0) return;

            if (this.pendingEnablePassword) {
                const ok = enablePassword.length === 0 || tokens.join(" ") === enablePassword;
                this.pendingEnablePassword = false;
                if (!ok) {
                    err("% Access denied");
                    return;
                }
                this.mode = MODE.PRIVILEGED;
                return;
            }

            if (this._maybeHelp(tokens, err)) return;

            if (this.mode === MODE.USER) {
                return this._execUser(tokens, err);
            }
            if (this.mode === MODE.PRIVILEGED) {
                return this._execPrivileged(tokens, err);
            }
            if (this.mode === MODE.CONFIG) {
                return this._execConfig(tokens, err);
            }
            if (this.mode === MODE.CONFIG_IF) {
                return this._execConfigIf(tokens, err);
            }
            if (this.mode === MODE.CONFIG_ROUTER) {
                return this._execConfigRouter(tokens, err);
            }
        }

        _helpForMode() {
            switch (this.mode) {
                case MODE.USER:
                    return [
                        ["enable", "Turn on privileged commands"],
                        ["?",      "Show this help list"],
                    ];
                case MODE.PRIVILEGED:
                    return [
                        ["configure", "Enter configuration mode (configure terminal)"],
                        ["show",      "Show running system information"],
                        ["ping",      "Send echo messages (ping <ip>)"],
                        ["write",     "Save running config (write / write memory)"],
                        ["copy",      "Copy from one file to another"],
                        ["terminal",  "Set terminal display options"],
                        ["clear",     "Reset functions (clear ip ospf process)"],
                        ["disable",   "Turn off privileged commands"],
                        ["exit",      "Exit current mode"],
                        ["end",       "Exit to privileged mode"],
                        ["?",         "Show this help list"],
                    ];
                case MODE.CONFIG:
                    return [
                        ["hostname",  "Set this device's hostname"],
                        ["interface", "Select an interface to configure"],
                        ["router",    "Enable a routing process (router ospf <id>)"],
                        ["do",        "Run a privileged-mode command (e.g. do show run)"],
                        ["show",      "Show running system information"],
                        ["exit",      "Exit current mode"],
                        ["end",       "Exit to privileged mode"],
                        ["?",         "Show this help list"],
                    ];
                case MODE.CONFIG_IF:
                    return [
                        ["shutdown",    "Disable this interface"],
                        ["description", "Set a one-line interface description"],
                        ["no",          "Negate a command (e.g. no shutdown)"],
                        ["do",          "Run a privileged-mode command"],
                        ["show",        "Show running system information"],
                        ["exit",        "Leave interface configuration mode"],
                        ["end",         "Exit to privileged mode"],
                        ["?",           "Show this help list"],
                    ];
                case MODE.CONFIG_ROUTER:
                    return [
                        ["router-id",         "Set OSPF router-id (router-id A.B.C.D)"],
                        ["network",           "Add OSPF network (network ADDR WILDCARD area N)"],
                        ["passive-interface", "Mark interface passive ('default' or <iface>)"],
                        ["area",              "Configure area params (area N range NET WILDCARD)"],
                        ["no",                "Negate a previous router command"],
                        ["do",                "Run a privileged-mode command"],
                        ["show",              "Show running system information"],
                        ["exit",              "Exit router config mode"],
                        ["end",               "Exit to privileged mode"],
                        ["?",                 "Show this help list"],
                    ];
                default:
                    return [["?", "Show this help list"]];
            }
        }

        complete(rawLine) {
            const line = String(rawLine || "");
            const trailingSpace = /\s$/.test(line);
            const tokens = tokenize(line);
            const stem = tokens.slice();
            const partial = !trailingSpace && stem.length > 0 ? stem.pop() : "";
            const partialLow = String(partial).toLowerCase();
            const cands = this._completionCandidates(stem.map((t) => t.toLowerCase()));
            if (!cands || cands.length === 0) return { candidates: [] };
            const matches = cands.filter((c) =>
                c.toLowerCase().startsWith(partialLow)
            );
            if (matches.length === 0) return { candidates: [] };
            if (matches.length === 1) {
                const full = matches[0];
                const stemStr = stem.join(" ");
                const newLine = (stemStr ? stemStr + " " : "") + full + " ";
                return { replacement: newLine };
            }
            return { candidates: matches };
        }

        _completionCandidates(lowerStem) {
            const ifaces = Object.keys(this.scenario.interfaces);
            const drop = (arr) => arr.filter((x) => x !== "?");

            if (lowerStem.length === 0) {
                return drop(this._helpForMode().map((r) => r[0]));
            }

            let stem = lowerStem.slice();
            if (stem[0] === "do") stem = stem.slice(1);

            if (stem.length === 0) return ["show"];

            if (stem[0] === "show") {
                if (stem.length === 1) {
                    return ["running-config", "ip", "interfaces", "version", "clock"];
                }
                if (stem[1] === "ip") {
                    if (stem.length === 2) return ["interface", "ospf", "route", "protocols"];
                    if (stem[2] === "ospf" && stem.length === 3) return ["neighbor", "interface"];
                    if (stem[2] === "interface" && stem.length === 3) return ["brief"];
                    if (stem[2] === "ospf" && stem[3] === "interface" && stem.length === 4) {
                        return Object.keys(this.scenario.interfaces);
                    }
                }
                if (stem[1] === "interfaces" && stem.length === 2) {
                    return ["description", ...Object.keys(this.scenario.interfaces)];
                }
                return [];
            }

            if (this.mode === MODE.PRIVILEGED) {
                if (stem[0] === "ping" && stem.length === 1) {
                    const ips = new Set();
                    for (const ifn of Object.keys(this.scenario.interfaces)) {
                        ips.add(this.scenario.interfaces[ifn].ip);
                        if (this.scenario.interfaces[ifn].neighborIp) {
                            ips.add(this.scenario.interfaces[ifn].neighborIp);
                        }
                    }
                    return Array.from(ips);
                }
                if (stem[0] === "write" && stem.length === 1) return ["memory", "terminal"];
                if (stem[0] === "copy" && stem.length === 1) return ["running-config"];
                if (
                    stem[0] === "copy" &&
                    stem[1] === "running-config" &&
                    stem.length === 2
                ) {
                    return ["startup-config"];
                }
                if (stem[0] === "terminal" && stem.length === 1) return ["length", "width"];
            }

            if (stem[0] === "router" && stem.length === 1) return ["ospf"];

            if (this.mode === MODE.CONFIG) {
                if (stem[0] === "interface" && stem.length === 1) return ifaces;
            }
            if (this.mode === MODE.CONFIG_IF) {
                if (stem[0] === "no" && stem.length === 1) return ["shutdown", "description"];
            }
            if (this.mode === MODE.CONFIG_ROUTER) {
                if (stem[0] === "no" && stem.length === 1) {
                    return ["network", "passive-interface", "area", "router-id"];
                }
                if (stem[0] === "passive-interface" && stem.length === 1) {
                    return ["default", ...ifaces];
                }
                if (stem[0] === "area" && /^\d+$/.test(stem[1] || "") && stem.length === 2) {
                    return ["range"];
                }
            }

            return [];
        }

        _maybeHelp(tokens, err) {
            const last = tokens[tokens.length - 1];
            if (last !== "?") return false;
            const stem = tokens.slice(0, -1);
            const lower = stem.map((t) => String(t).toLowerCase());
            const indent = "  ";
            const fmt = (rows) => {
                if (!rows || rows.length === 0) return `${indent}(no help available)`;
                const w = rows.reduce((m, r) => Math.max(m, String(r[0]).length), 0);
                return rows
                    .map(([k, d]) => `${indent}${String(k).padEnd(w)}  ${d}`)
                    .join("\n");
            };

            if (stem.length === 0) {
                err(fmt(this._helpForMode()));
                return true;
            }

            // `do ?` and `do show ?` → re-route by stripping `do` prefix.
            if (lower[0] === "do" && lower.length === 1) {
                err(fmt([["show", "Show running system information"]]));
                return true;
            }
            const showOff = lower[0] === "do" && lower[1] === "show" ? 1 : (lower[0] === "show" ? 0 : -1);
            if (showOff >= 0) {
                const rest = lower.slice(showOff + 1);
                if (rest.length === 0) {
                    err(fmt([
                        ["running-config", "Current operating configuration"],
                        ["ip",             "IP information"],
                        ["interfaces",     "Interface status and configuration"],
                        ["version",        "System hardware/software status"],
                        ["clock",          "Current system time"],
                    ]));
                    return true;
                }
                if (rest[0] === "ip" && rest.length === 1) {
                    err(fmt([
                        ["interface", "IP interface status (show ip interface brief)"],
                        ["ospf",      "OSPF protocol details"],
                        ["protocols", "Active routing protocols"],
                        ["route",     "IP routing table"],
                    ]));
                    return true;
                }
                if (rest[0] === "ip" && rest[1] === "ospf" && rest.length === 2) {
                    err(fmt([
                        ["neighbor",  "OSPF neighbor list"],
                        ["interface", "OSPF per-interface details"],
                    ]));
                    return true;
                }
                if (rest[0] === "ip" && rest[1] === "interface" && rest.length === 2) {
                    err(fmt([["brief", "Brief interface status summary"]]));
                    return true;
                }
                if (rest[0] === "interfaces" && rest.length === 1) {
                    const rows = [
                        ["description", "One-line description table for all interfaces"],
                    ];
                    for (const i of Object.keys(this.scenario.interfaces)) {
                        rows.push([i, "Show this interface in detail"]);
                    }
                    err(fmt(rows));
                    return true;
                }
            }

            if (this.mode === MODE.PRIVILEGED && lower[0] === "ping" && lower.length === 1) {
                const rows = [];
                for (const ifn of Object.keys(this.scenario.interfaces)) {
                    rows.push([this.scenario.interfaces[ifn].ip, `Local ${ifn} address`]);
                    if (this.scenario.interfaces[ifn].neighborIp) {
                        rows.push([this.scenario.interfaces[ifn].neighborIp, `Neighbor on ${ifn}`]);
                    }
                }
                err(fmt(rows));
                return true;
            }
            if (this.mode === MODE.PRIVILEGED && lower[0] === "copy" && lower.length === 1) {
                err(fmt([["running-config", "Source: current running configuration"]]));
                return true;
            }
            if (
                this.mode === MODE.PRIVILEGED &&
                lower[0] === "copy" &&
                lower[1] === "running-config" &&
                lower.length === 2
            ) {
                err(fmt([["startup-config", "Destination: saved configuration"]]));
                return true;
            }
            if (this.mode === MODE.PRIVILEGED && lower[0] === "write" && lower.length === 1) {
                err(fmt([
                    ["memory",   "Save running config to NVRAM"],
                    ["terminal", "Print running config to terminal"],
                ]));
                return true;
            }
            if (this.mode === MODE.PRIVILEGED && lower[0] === "terminal" && lower.length === 1) {
                err(fmt([
                    ["length", "Output paging length (terminal length 0 disables paging)"],
                    ["width",  "Terminal column width"],
                ]));
                return true;
            }

            if (this.mode === MODE.CONFIG && lower[0] === "interface" && lower.length === 1) {
                const ifs = Object.keys(this.scenario.interfaces);
                const rows = ifs.map((i) => [i, "Configure this interface"]);
                err(fmt(rows));
                return true;
            }

            if (lower[0] === "router" && lower.length === 1) {
                err(fmt([["ospf", "Open Shortest Path First (router ospf <id>)"]]));
                return true;
            }

            if (this.mode === MODE.CONFIG_ROUTER) {
                if (lower[0] === "no" && lower.length === 1) {
                    err(fmt([
                        ["network",           "Remove a network statement"],
                        ["passive-interface", "Remove passive-interface entry"],
                        ["area",              "Remove area parameters"],
                        ["router-id",         "Remove router-id"],
                    ]));
                    return true;
                }
                if (lower[0] === "passive-interface" && lower.length === 1) {
                    const rows = [["default", "Suppress routing updates on all interfaces"]];
                    for (const i of Object.keys(this.scenario.interfaces)) {
                        rows.push([i, "Suppress updates on this interface"]);
                    }
                    err(fmt(rows));
                    return true;
                }
                if (lower[0] === "area" && /^\d+$/.test(stem[1] || "") && lower.length === 2) {
                    err(fmt([["range", "Summarize routes for an area (range NET WILDCARD)"]]));
                    return true;
                }
            }

            err(fmt(this._helpForMode()));
            return true;
        }

        _expand(tokens, index, candidates, err) {
            const tok = tokens[index];
            const res = uniqueExpand(tok || "", candidates, strictAbbreviations);
            if (!res.ok) {
                if (String(res.error).includes("% Invalid input detected at '^' marker.")) {
                    this._lastInvalidTokenIndex = index;
                }
                err(res.error);
                return null;
            }
            return res.value;
        }

        _execUser(tokens, err) {
            const c0 = this._expand(tokens, 0, ["enable"], err);
            if (!c0) return;
            if (tokens.length > 1) {
                err("% Invalid input detected at '^' marker.");
                return;
            }
            if (enablePassword.length > 0) {
                this.pendingEnablePassword = true;
                err("Password:");
            } else {
                this.mode = MODE.PRIVILEGED;
            }
        }

        _execPrivileged(tokens, err) {
            const c0 = this._expand(
                tokens,
                0,
                [
                    "configure",
                    "show",
                    "exit",
                    "end",
                    "disable",
                    "ping",
                    "write",
                    "copy",
                    "terminal",
                    "reload",
                    "clear",
                ],
                err
            );
            if (!c0) return;

            if (c0 === "exit") {
                this.mode = MODE.USER;
                return;
            }
            if (c0 === "end") {
                this.mode = MODE.PRIVILEGED;
                this.currentIface = null;
                this.ospfProcessContext = null;
                return;
            }
            if (c0 === "disable") {
                if (tokens.length > 1) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.mode = MODE.USER;
                return;
            }

            if (c0 === "configure") {
                const c1 = this._expand(tokens, 1, ["terminal"], err);
                if (!c1) return;
                if (tokens.length > 2) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.mode = MODE.CONFIG;
                this.currentIface = null;
                this.ospfProcessContext = null;
                return;
            }

            if (c0 === "show") {
                return this._execShow(tokens, 1, err);
            }

            if (c0 === "ping") {
                const target = tokens[1];
                if (!target) {
                    err("% Incomplete command.");
                    return;
                }
                if (tokens.length > 2) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                const r = this._pingReachable(target);
                if (r === null) {
                    err("% Bad IP address.");
                    return;
                }
                err(this._pingFmt(target, r));
                return;
            }

            if (c0 === "write") {
                const t1 = (tokens[1] || "").toLowerCase();
                if (tokens.length > 2) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                if (!t1 || t1 === "memory") {
                    err("Building configuration...\n[OK]");
                    return;
                }
                if (t1 === "terminal") {
                    return this._printRunning(err);
                }
                err("% Invalid input detected at '^' marker.");
                return;
            }

            if (c0 === "copy") {
                const t1 = (tokens[1] || "").toLowerCase();
                const t2 = (tokens[2] || "").toLowerCase();
                if (
                    t1 === "running-config" &&
                    t2 === "startup-config" &&
                    tokens.length === 3
                ) {
                    err("Building configuration...\n[OK]");
                    return;
                }
                err("% Invalid input detected at '^' marker.");
                return;
            }

            if (c0 === "terminal") {
                const t1 = (tokens[1] || "").toLowerCase();
                if ((t1 === "length" || t1 === "width") && tokens[2] && tokens.length === 3) {
                    if (t1 === "length") {
                        const n = Number(tokens[2]);
                        if (Number.isFinite(n) && n >= 0 && n <= 512) {
                            this.terminalLength = n;
                        }
                    }
                    return;
                }
                err("% Invalid input detected at '^' marker.");
                return;
            }

            if (c0 === "reload") {
                if (tokens.length > 1) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                err("Proceed with reload? [confirm]\n*** --- SHUTDOWN NOW --- ***\n(simulated; close the terminal to reset)");
                return;
            }

            if (c0 === "clear") {
                // Accept "clear ip ospf process" etc. as a no-op acknowledgement.
                if (tokens.length === 1) {
                    err("% Incomplete command.");
                    return;
                }
                err("% OK");
                return;
            }

            err("% Invalid input detected at '^' marker.");
        }

        _execShow(tokens, startIdx, err) {
            const t1 = tokens[startIdx] ? tokens[startIdx].toLowerCase() : "";
            const t2 = tokens[startIdx + 1] ? tokens[startIdx + 1].toLowerCase() : "";
            if (t1 === "running" && t2 === "config") {
                const merged = tokens
                    .slice(0, startIdx)
                    .concat(["running-config"])
                    .concat(tokens.slice(startIdx + 2));
                return this._execShow(merged, startIdx, err);
            }
            const c = this._expand(
                tokens,
                startIdx,
                ["running-config", "ip", "version", "clock", "interfaces"],
                err
            );
            if (!c) return;
            if (c === "running-config") {
                if (tokens.length > startIdx + 1) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this._printRunning(err);
                return;
            }
            if (c === "version") {
                if (tokens.length > startIdx + 1) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this._printVersion(err);
                return;
            }
            if (c === "clock") {
                if (tokens.length > startIdx + 1) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this._printClock(err);
                return;
            }
            if (c === "interfaces") {
                if (tokens.length === startIdx + 1) {
                    this._printInterfacesAll(err);
                    return;
                }
                const t1l = (tokens[startIdx + 1] || "").toLowerCase();
                if (t1l === "description") {
                    if (tokens.length > startIdx + 2) {
                        err("% Invalid input detected at '^' marker.");
                        return;
                    }
                    this._printInterfacesDescription(err);
                    return;
                }
                const raw = tokens.slice(startIdx + 1).join(" ");
                const canon = canonicalIfaceName(raw, this.scenario.interfaces);
                if (!canon || !this.scenario.interfaces[canon]) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                err(this._interfaceText(canon));
                return;
            }
            if (c === "ip") {
                const c2 = this._expand(
                    tokens,
                    startIdx + 1,
                    ["route", "ospf", "interface", "protocols"],
                    err
                );
                if (!c2) return;
                if (c2 === "route") {
                    if (tokens.length > startIdx + 2) {
                        err("% Invalid input detected at '^' marker.");
                        return;
                    }
                    this._printIpRoute(err);
                    return;
                }
                if (c2 === "protocols") {
                    if (tokens.length > startIdx + 2) {
                        err("% Invalid input detected at '^' marker.");
                        return;
                    }
                    this._printIpProtocols(err);
                    return;
                }
                if (c2 === "ospf") {
                    if (tokens.length === startIdx + 2) {
                        this._printIpOspf(err);
                        return;
                    }
                    const c3 = this._expand(
                        tokens,
                        startIdx + 2,
                        ["neighbor", "interface"],
                        err
                    );
                    if (!c3) return;
                    if (c3 === "neighbor") {
                        if (tokens.length > startIdx + 3) {
                            err("% Invalid input detected at '^' marker.");
                            return;
                        }
                        this._printOspfNeighbor(err);
                        return;
                    }
                    if (c3 === "interface") {
                        if (tokens.length === startIdx + 3) {
                            this._printIpOspfInterfaceAll(err);
                            return;
                        }
                        const raw = tokens.slice(startIdx + 3).join(" ");
                        const canon = canonicalIfaceName(raw, this.scenario.interfaces);
                        if (!canon || !this.scenario.interfaces[canon]) {
                            err("% Invalid input detected at '^' marker.");
                            return;
                        }
                        err(this._ospfInterfaceText(canon));
                        return;
                    }
                }
                if (c2 === "interface") {
                    const c3 = this._expand(tokens, startIdx + 2, ["brief"], err);
                    if (!c3) return;
                    if (tokens.length > startIdx + 3) {
                        err("% Invalid input detected at '^' marker.");
                        return;
                    }
                    this._printIpInterfaceBrief(err);
                    return;
                }
            }
        }

        _printIpInterfaceBrief(err) {
            const lines = [];
            lines.push(
                "Interface              IP-Address      OK? Method Status                Protocol"
            );
            for (const ifn of Object.keys(this.scenario.interfaces)) {
                const iface = this.scenario.interfaces[ifn];
                const down = !!this.ifShutdown[ifn];
                const st = down ? "administratively down" : "up";
                const pr = down ? "down" : "up";
                const ipCol = String(iface.ip).padEnd(15, " ");
                lines.push(
                    `${String(ifn).padEnd(22)} ${ipCol} YES manual   ${String(st).padEnd(20)} ${pr}`
                );
            }
            err(lines.join("\n"));
        }

        _printVersion(err) {
            const sid = this.scenario.id || "scenario";
            const ifCount = Object.keys(this.scenario.interfaces).length;
            const lines = [
                `Cisco IOS Software, C800 Software (C800-UNIVERSALK9-M), Version 15.5(3)M, RELEASE SOFTWARE (fc1)`,
                `Compiled for puzzle scenario "${sid}"`,
                ``,
                `ROM: System Bootstrap, Version 15.0(1r)M, RELEASE SOFTWARE`,
                ``,
                `${this.hostname} uptime is 0 days, 0 hours, 5 minutes`,
                `System returned to ROM by reload`,
                `System image file is "flash:c800-universalk9-mz.SPA.155-3.M.bin"`,
                ``,
                `cisco ISR4321/K9 (revision 1.0) with 1048576K/6147K bytes of memory.`,
                `Processor board ID FCZ12345ABC`,
                `${ifCount} Gigabit Ethernet interfaces`,
                `32768K bytes of non-volatile configuration memory.`,
                `Configuration register is 0x2102`,
            ];
            err(lines.join("\n"));
        }

        _printClock(err) {
            const d = new Date();
            const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
            const mo = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
                d.getMonth()
            ];
            const pad = (n, w = 2) => String(n).padStart(w, "0");
            const ms = String(d.getMilliseconds()).padStart(3, "0");
            err(
                `*${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(
                    d.getSeconds()
                )}.${ms} UTC ${wd} ${mo} ${pad(d.getDate())} ${d.getFullYear()}`
            );
        }

        _printIpProtocols(err) {
            const o = this.ospf;
            const areasInUse = new Set();
            for (const n of o.networks) areasInUse.add(Number(n.area));
            const passive = o.passiveDefault
                ? Object.keys(this.scenario.interfaces).filter(
                      (i) => !o.activeExceptions.includes(i)
                  )
                : (o.passiveIfaces || []).slice();
            const ngs = [];
            for (const ifn of Object.keys(this.scenario.interfaces)) {
                const adj = this.adjacencyFor(ifn);
                if (adj.state === "FULL") {
                    ngs.push(`    ${String(adj.neighborId).padEnd(15)} 110          00:00:01`);
                }
            }
            const lines = [];
            lines.push("*** IP Routing is NSF aware ***");
            lines.push("");
            lines.push(`Routing Protocol is "ospf ${o.processId}"`);
            lines.push("  Outgoing update filter list for all interfaces is not set");
            lines.push("  Incoming update filter list for all interfaces is not set");
            lines.push(`  Router ID ${o.routerId || "0.0.0.0"}`);
            lines.push(
                `  Number of areas in this router is ${areasInUse.size}. ${areasInUse.size} normal 0 stub 0 nssa`
            );
            lines.push("  Maximum path: 4");
            lines.push("  Routing for Networks:");
            for (const n of o.networks) {
                lines.push(`    ${n.network} ${n.wildcard} area ${n.area}`);
            }
            if (passive.length) {
                lines.push("  Passive Interface(s):");
                for (const p of passive) lines.push(`    ${p}`);
            }
            if (ngs.length) {
                lines.push("  Routing Information Sources:");
                lines.push("    Gateway          Distance     Last Update");
                for (const g of ngs) lines.push(g);
            }
            lines.push("  Distance: (default is 110)");
            err(lines.join("\n"));
        }

        _printIpOspf(err) {
            const o = this.ospf;
            const areasInUse = new Set();
            for (const n of o.networks) areasInUse.add(Number(n.area));
            const lines = [];
            lines.push(` Routing Process "ospf ${o.processId}" with ID ${o.routerId || "0.0.0.0"}`);
            lines.push(" Start time: 00:00:00, Time elapsed: 00:05:00");
            lines.push(" Supports only single TOS(TOS0) routes");
            lines.push(" Supports opaque LSA");
            lines.push(" Supports Link-local Signaling (LLS)");
            lines.push(" Supports area transit capability");
            lines.push(" SPF schedule delay 5 secs, Hold time between two SPFs 10 secs");
            lines.push(
                ` Number of areas in this router is ${areasInUse.size}. ${areasInUse.size} normal 0 stub 0 nssa`
            );
            for (const a of areasInUse) {
                const ifs = Object.keys(this.scenario.interfaces).filter((i) => {
                    const p = this.ifaceParticipation(i);
                    return p.up && Number(p.area) === a;
                });
                lines.push(`    Area ${a}`);
                lines.push(`        Number of interfaces in this area is ${ifs.length}`);
            }
            err(lines.join("\n"));
        }

        _printIpOspfInterfaceAll(err) {
            const ifs = Object.keys(this.scenario.interfaces).filter(
                (i) => this.ifaceParticipation(i).up
            );
            if (ifs.length === 0) {
                err("OSPF: No interfaces participating");
                return;
            }
            const blocks = ifs.map((i) => this._ospfInterfaceText(i));
            err(blocks.join("\n"));
        }

        _ospfInterfaceText(ifn) {
            const iface = this.scenario.interfaces[ifn];
            const part = this.ifaceParticipation(ifn);
            const adj = this.adjacencyFor(ifn);
            const cidr = cidrNotation(iface.ip, iface.mask);
            const down = !!this.ifShutdown[ifn];
            const lines = [];
            lines.push(
                `${ifn} is ${down ? "administratively down" : "up"}, line protocol is ${
                    down ? "down" : "up"
                }`
            );
            lines.push(
                `  Internet Address ${cidr}, Area ${part.area || 0}, Attached via Network Statement`
            );
            lines.push(
                `  Process ID ${this.ospf.processId}, Router ID ${
                    this.ospf.routerId || "0.0.0.0"
                }, Network Type BROADCAST, Cost: 1`
            );
            const state =
                adj.state === "FULL" ? "DR" : down ? "DOWN" : this.isPassive(ifn) ? "PASSIVE" : "DOWN";
            lines.push(`  Transmit Delay is 1 sec, State ${state}, Priority 1`);
            if (adj.state === "FULL") {
                lines.push(
                    `  Designated Router (ID) ${this.ospf.routerId || "0.0.0.0"}, Interface address ${iface.ip}`
                );
                lines.push(
                    `  Backup Designated router (ID) ${adj.neighborId}, Interface address ${adj.neighborIp}`
                );
            } else {
                lines.push("  No designated router on this network");
            }
            lines.push("  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5");
            if (this.isPassive(ifn)) lines.push("  No Hellos (Passive interface)");
            if (adj.state === "FULL") {
                lines.push("  Neighbor Count is 1, Adjacent neighbor count is 1");
                lines.push(`    Adjacent with neighbor ${adj.neighborId}`);
            } else {
                lines.push("  Neighbor Count is 0, Adjacent neighbor count is 0");
            }
            return lines.join("\n");
        }

        _printInterfacesAll(err) {
            const blocks = Object.keys(this.scenario.interfaces).map((i) =>
                this._interfaceText(i)
            );
            err(blocks.join("\n"));
        }

        _interfaceText(ifn) {
            const iface = this.scenario.interfaces[ifn];
            const down = !!this.ifShutdown[ifn];
            const cidr = cidrNotation(iface.ip, iface.mask);
            const lines = [];
            lines.push(
                `${ifn} is ${down ? "administratively down" : "up"}, line protocol is ${
                    down ? "down" : "up"
                }`
            );
            lines.push("  Hardware is iGbE, address is aabb.cc00.0100 (bia aabb.cc00.0100)");
            if (this.descriptions[ifn]) {
                lines.push(`  Description: ${this.descriptions[ifn]}`);
            }
            lines.push(`  Internet address is ${cidr}`);
            lines.push("  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec");
            lines.push("  Encapsulation ARPA, loopback not set");
            lines.push("  Keepalive set (10 sec)");
            lines.push("  Full Duplex, 1Gbps, link type is auto, media type is RJ45");
            return lines.join("\n");
        }

        _pingFmt(targetIp, reachable) {
            const lines = [];
            lines.push("Type escape sequence to abort.");
            lines.push(
                `Sending 5, 100-byte ICMP Echos to ${targetIp}, timeout is 2 seconds:`
            );
            if (reachable) {
                lines.push("!!!!!");
                lines.push(
                    "Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms"
                );
            } else {
                lines.push(".....");
                lines.push("Success rate is 0 percent (0/5)");
            }
            return lines.join("\n");
        }

        _pingReachable(targetIp) {
            const il = ipToLong(targetIp);
            if (il === null) return null;
            for (const ifn of Object.keys(this.scenario.interfaces)) {
                if (this.ifShutdown[ifn]) continue;
                const iface = this.scenario.interfaces[ifn];
                const ml = maskToLong(iface.mask);
                if (((il & ml) >>> 0) === ((ipToLong(iface.ip) & ml) >>> 0)) return true;
            }
            for (const r of this.learnedRoutes()) {
                const ml = maskToLong(r.mask);
                if (((il & ml) >>> 0) === ((ipToLong(r.network) & ml) >>> 0)) return true;
            }
            return false;
        }

        _printRunning(err) {
            const body = [];
            body.push("!");
            body.push("version 15.5");
            body.push("service timestamps debug datetime msec");
            body.push("service timestamps log datetime msec");
            body.push("no service password-encryption");
            body.push("!");
            body.push(`hostname ${this.hostname}`);
            body.push("!");
            body.push("boot-start-marker");
            body.push("boot-end-marker");
            body.push("!");
            body.push("no aaa new-model");
            body.push("!");
            body.push("ip cef");
            body.push("no ipv6 cef");
            body.push("!");
            for (const ifn of Object.keys(this.scenario.interfaces)) {
                const iface = this.scenario.interfaces[ifn];
                body.push(`interface ${ifn}`);
                if (this.descriptions[ifn]) {
                    body.push(` description ${this.descriptions[ifn]}`);
                }
                body.push(` ip address ${iface.ip} ${iface.mask}`);
                body.push(" duplex auto");
                body.push(" speed auto");
                if (this.ifShutdown[ifn]) body.push(" shutdown");
                body.push("!");
            }
            const o = this.ospf;
            body.push(`router ospf ${o.processId}`);
            if (o.routerId && o.routerId !== "0.0.0.0") body.push(` router-id ${o.routerId}`);
            for (const n of o.networks) {
                body.push(` network ${n.network} ${n.wildcard} area ${n.area}`);
            }
            if (o.passiveDefault) body.push(" passive-interface default");
            for (const p of o.passiveIfaces) {
                body.push(` passive-interface ${p}`);
            }
            for (const e of o.activeExceptions) {
                body.push(` no passive-interface ${e}`);
            }
            for (const r of o.areaRanges) {
                body.push(` area ${r.area} range ${r.network} ${r.wildcard}`);
            }
            body.push("!");
            body.push("ip forward-protocol nd");
            body.push("!");
            body.push("line con 0");
            body.push(" logging synchronous");
            body.push("line aux 0");
            body.push("line vty 0 4");
            body.push(" login");
            body.push(" transport input ssh");
            body.push("!");
            body.push("end");

            const bytes = body.reduce((s, l) => s + l.length + 1, 0);
            const lines = [];
            lines.push("Building configuration...");
            lines.push("");
            lines.push(`Current configuration : ${bytes} bytes`);
            lines.push(...body);
            err(lines.join("\n"));
        }

        _printIpRoute(err) {
            const lines = [];
            lines.push("Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP");
            lines.push("       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area");
            lines.push("       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2");
            lines.push("       E1 - OSPF external type 1, E2 - OSPF external type 2");
            lines.push("       i - IS-IS, su - IS-IS summary, L1 - IS-IS level-1, L2 - IS-IS level-2");
            lines.push("       ia - IS-IS inter area, * - candidate default, U - per-user static route");
            lines.push("       o - ODR, P - periodic downloaded static route, H - NHRP, l - LISP");
            lines.push("       a - application route");
            lines.push("       + - replicated route, % - next hop override, p - overrides from PfR");
            lines.push("");
            lines.push("Gateway of last resort is not set");
            lines.push("");
            const conn = this.connectedRoutes();
            const learned = this.learnedRoutes();
            for (const r of conn) {
                lines.push(
                    `${r.code}        ${cidrNotation(r.network, r.mask)} is directly connected, ${r.iface}`
                );
            }
            for (const r of learned) {
                lines.push(
                    `${r.code}        ${cidrNotation(r.network, r.mask)} [110/10] via ${r.via}, 00:00:05, ${r.iface}`
                );
            }
            err(lines.join("\n"));
        }

        _printInterfacesDescription(err) {
            const lines = [];
            lines.push("Interface              Status                Protocol  Description");
            for (const ifn of Object.keys(this.scenario.interfaces)) {
                const down = !!this.ifShutdown[ifn];
                const st = down ? "admin down" : "up";
                const pr = down ? "down" : "up";
                const desc = this.descriptions[ifn] || "";
                lines.push(
                    `${String(ifn).padEnd(22)} ${String(st).padEnd(20)} ${String(pr).padEnd(9)} ${desc}`
                );
            }
            err(lines.join("\n"));
        }

        _printOspfNeighbor(err) {
            const lines = [];
            lines.push(
                "Neighbor ID     Pri State      Dead Time Address         Interface"
            );
            for (const ifn of Object.keys(this.scenario.interfaces)) {
                const adj = this.adjacencyFor(ifn);
                if (adj.state === "FULL") {
                    lines.push(
                        `${String(adj.neighborId).padEnd(15)} 1   FULL/DR    00:00:34    ${String(adj.neighborIp).padEnd(15)} ${ifn}`
                    );
                } else {
                    lines.push(`${ifn}: ${adj.state} (${adj.reason || "waiting"})`);
                }
            }
            err(lines.join("\n"));
        }

        _execConfig(tokens, err) {
            const c0 = this._expand(tokens, 0, ["do", "show", "hostname", "interface", "router", "exit", "end"], err);
            if (!c0) return;

            if (c0 === "do") {
                const rest = tokens.slice(1);
                if (rest.length < 2) {
                    err("% Incomplete command.");
                    return;
                }
                const sh = this._expand(rest, 0, ["show"], err);
                if (!sh) return;
                return this._execShow(rest, 1, err);
            }

            if (c0 === "show") {
                if (tokens.length < 2) {
                    err("% Incomplete command.");
                    return;
                }
                return this._execShow(tokens, 1, err);
            }

            if (c0 === "exit" || c0 === "end") {
                if (c0 === "end") {
                    this.mode = MODE.PRIVILEGED;
                } else {
                    this.mode = MODE.PRIVILEGED;
                }
                this.currentIface = null;
                this.ospfProcessContext = null;
                return;
            }

            if (c0 === "hostname") {
                const name = tokens[1];
                if (!name) {
                    err("% Incomplete command.");
                    return;
                }
                if (tokens.length > 2) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.hostname = name;
                return;
            }

            if (c0 === "interface") {
                const raw = tokens.slice(1).join(" ");
                if (!raw) {
                    err("% Incomplete command.");
                    return;
                }
                const canon = canonicalIfaceName(raw, this.scenario.interfaces);
                if (!canon || !this.scenario.interfaces[canon]) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.mode = MODE.CONFIG_IF;
                this.currentIface = canon;
                return;
            }

            if (c0 === "router") {
                const c1 = this._expand(tokens, 1, ["ospf"], err);
                if (!c1) return;
                const pid = tokens[2];
                if (!pid || !/^\d+$/.test(pid)) {
                    err("% Incomplete command.");
                    return;
                }
                if (tokens.length > 3) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.mode = MODE.CONFIG_ROUTER;
                this.ospfProcessContext = Number(pid);
                this.ospf.processId = Number(pid);
                return;
            }

            err("% Invalid input detected at '^' marker.");
        }

        _execConfigIf(tokens, err) {
            const c0 = this._expand(
                tokens,
                0,
                ["do", "show", "shutdown", "no", "description", "exit", "end"],
                err
            );
            if (!c0) return;

            if (c0 === "description") {
                if (tokens.length < 2) {
                    err("% Incomplete command.");
                    return;
                }
                if (this.currentIface) {
                    this.descriptions[this.currentIface] = tokens.slice(1).join(" ");
                }
                return;
            }

            if (c0 === "do") {
                const rest = tokens.slice(1);
                if (rest.length < 2) {
                    err("% Incomplete command.");
                    return;
                }
                const sh = this._expand(rest, 0, ["show"], err);
                if (!sh) return;
                return this._execShow(rest, 1, err);
            }

            if (c0 === "show") {
                if (tokens.length < 2) {
                    err("% Incomplete command.");
                    return;
                }
                return this._execShow(tokens, 1, err);
            }

            if (c0 === "exit") {
                this.mode = MODE.CONFIG;
                this.currentIface = null;
                return;
            }
            if (c0 === "end") {
                this.mode = MODE.PRIVILEGED;
                this.currentIface = null;
                this.ospfProcessContext = null;
                return;
            }

            if (c0 === "shutdown") {
                if (tokens.length > 1) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                if (this.currentIface) this.ifShutdown[this.currentIface] = true;
                return;
            }

            if (c0 === "no") {
                const c1 = this._expand(tokens, 1, ["shutdown", "description"], err);
                if (!c1) return;
                if (tokens.length > 2) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                if (c1 === "shutdown" && this.currentIface) {
                    this.ifShutdown[this.currentIface] = false;
                } else if (c1 === "description" && this.currentIface) {
                    delete this.descriptions[this.currentIface];
                }
                return;
            }

            err("% Invalid input detected at '^' marker.");
        }

        _execConfigRouter(tokens, err) {
            const head = tokens[0] ? tokens[0].toLowerCase() : "";
            if (head === "exit") {
                if (tokens.length > 1) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.mode = MODE.CONFIG;
                this.ospfProcessContext = null;
                return;
            }
            if (head === "end") {
                if (tokens.length > 1) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.mode = MODE.PRIVILEGED;
                this.ospfProcessContext = null;
                this.currentIface = null;
                return;
            }

            if (head === "no") {
                return this._execNoRouter(tokens, err);
            }

            if (head === "do") {
                const rest = tokens.slice(1);
                if (rest.length < 2) {
                    err("% Incomplete command.");
                    return;
                }
                const sh = this._expand(rest, 0, ["show"], err);
                if (!sh) return;
                return this._execShow(rest, 1, err);
            }

            if (head === "show") {
                if (tokens.length < 2) {
                    err("% Incomplete command.");
                    return;
                }
                return this._execShow(tokens, 1, err);
            }

            const c0 = this._expand(tokens, 0, ["router-id", "network", "passive-interface", "area"], err);
            if (!c0) return;

            if (c0 === "router-id") {
                const rid = tokens[1];
                if (!rid || ipToLong(rid) === null) {
                    err("% Incomplete command.");
                    return;
                }
                if (tokens.length > 2) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.ospf.routerId = rid;
                return;
            }

            if (c0 === "network") {
                const net = tokens[1];
                const wild = tokens[2];
                const areaTok = this._expand(tokens, 3, ["area"], err);
                if (!areaTok) return;
                const areaVal = tokens[4];
                if (!net || !wild || !areaVal || ipToLong(net) === null || ipToLong(wild) === null) {
                    err("% Incomplete command.");
                    return;
                }
                if (!/^\d+$/.test(areaVal)) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                if (tokens.length > 5) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.ospf.networks.push({
                    network: net,
                    wildcard: wild,
                    area: Number(areaVal),
                });
                return;
            }

            if (c0 === "passive-interface") {
                const p1 = tokens[1];
                if (!p1) {
                    err("% Incomplete command.");
                    return;
                }
                if (p1.toLowerCase() === "default") {
                    if (tokens.length > 2) {
                        err("% Invalid input detected at '^' marker.");
                        return;
                    }
                    this.ospf.passiveDefault = true;
                    this.ospf.activeExceptions = [];
                    return;
                }
                const canon = canonicalIfaceName(tokens.slice(1).join(" "), this.scenario.interfaces);
                if (!canon || !this.scenario.interfaces[canon]) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                if (!this.ospf.passiveIfaces.includes(canon)) this.ospf.passiveIfaces.push(canon);
                return;
            }

            if (c0 === "area") {
                const areaVal = tokens[1];
                const rangeTok = this._expand(tokens, 2, ["range"], err);
                if (!rangeTok) return;
                const net = tokens[3];
                const wild = tokens[4];
                if (!areaVal || !net || !wild || !/^\d+$/.test(areaVal)) {
                    err("% Incomplete command.");
                    return;
                }
                if (tokens.length > 5) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.ospf.areaRanges.push({
                    area: Number(areaVal),
                    network: net,
                    wildcard: wild,
                });
                return;
            }

            err("% Invalid input detected at '^' marker.");
        }

        _execNoRouter(tokens, err) {
            const c0 = this._expand(tokens, 1, ["network", "passive-interface", "router-id", "area"], err);
            if (!c0) return;

            if (c0 === "network") {
                const net = tokens[2];
                const wild = tokens[3];
                const areaTok = this._expand(tokens, 4, ["area"], err);
                if (!areaTok) return;
                const areaVal = tokens[5];
                if (!net || !wild || !areaVal) {
                    err("% Incomplete command.");
                    return;
                }
                if (tokens.length > 6) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                const idx = this.ospf.networks.findIndex(
                    (n) => n.network === net && n.wildcard === wild && String(n.area) === String(areaVal)
                );
                if (idx >= 0) this.ospf.networks.splice(idx, 1);
                return;
            }

            if (c0 === "passive-interface") {
                const p1 = tokens[2];
                if (!p1) {
                    err("% Incomplete command.");
                    return;
                }
                if (p1.toLowerCase() === "default") {
                    this.ospf.passiveDefault = false;
                    return;
                }
                const canon = canonicalIfaceName(tokens.slice(2).join(" "), this.scenario.interfaces);
                if (!canon) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.ospf.passiveIfaces = this.ospf.passiveIfaces.filter((x) => x !== canon);
                if (this.ospf.passiveDefault) {
                    if (!this.ospf.activeExceptions.includes(canon)) this.ospf.activeExceptions.push(canon);
                }
                return;
            }

            if (c0 === "router-id") {
                if (tokens.length > 2) {
                    err("% Invalid input detected at '^' marker.");
                    return;
                }
                this.ospf.routerId = "0.0.0.0";
                return;
            }

            if (c0 === "area") {
                const areaVal = tokens[2];
                const rangeTok = this._expand(tokens, 3, ["range"], err);
                if (!rangeTok) return;
                const net = tokens[4];
                const wild = tokens[5];
                if (!areaVal || !net || !wild) {
                    err("% Incomplete command.");
                    return;
                }
                this.ospf.areaRanges = this.ospf.areaRanges.filter(
                    (r) => !(String(r.area) === String(areaVal) && r.network === net && r.wildcard === wild)
                );
                return;
            }

            err("% Invalid input detected at '^' marker.");
        }
    }

    //-------------------------------------------------------------------------
    // Global session holder for Scene
    //-------------------------------------------------------------------------
    const CiscoTerminalMZ = {
        _scenarioId: "two_worlds1",
        _engine: null,
        _history: [],
        _histIdx: 0,
        _inputBuffer: "",
        _scroll: 0,
        _wasWinning: false,
        requestWinAnimation: false,
        /** When the player leaves unsolved, replay these commands next open (same scenario only). */
        _sessionResumeScenarioId: null,
        _sessionResumeCommands: null,
        _sessionResumeScroll: 0,

        engine() {
            return this._engine;
        },

        /**
         * @param {string} scenarioId
         * @param {{ pluginReset?: boolean }} [options] pluginReset: from ResetTerminal - clears win switch / marker per plugin settings.
         */
        reset(scenarioId, options) {
            const pluginReset = !!(options && options.pluginReset);
            this._scenarioId = resolveScenarioId(scenarioId || "two_worlds1") || "two_worlds1";
            if (pluginReset) {
                this._sessionResumeScenarioId = null;
                this._sessionResumeCommands = null;
            } else if (
                this._sessionResumeScenarioId &&
                this._sessionResumeScenarioId !== this._scenarioId
            ) {
                this._sessionResumeScenarioId = null;
                this._sessionResumeCommands = null;
            }
            let sc = loadScenario(this._scenarioId);
            const solved = persistSolvedState && !pluginReset && isPuzzleMarkedSolved();
            if (solved) {
                const scSolved = cloneDeep(sc);
                if (applyPersistedBaselineToScenario(scSolved)) {
                    sc = scSolved;
                }
            }
            this._engine = new CiscoTerminalEngine(sc);
            this._history = [];
            this._histIdx = 0;
            this._inputBuffer = "";
            this._scroll = 0;
            const alreadyWon = !!(this._engine && this._engine.checkWin());
            this._wasWinning = alreadyWon;
            this.requestWinAnimation = false;
            if (pluginReset) {
                if (winSwitchOffOnReset && $gameSwitches) {
                    if (winSwitchId > 0) $gameSwitches.setValue(winSwitchId, false);
                    if (winSwitchIdCampus > 0) $gameSwitches.setValue(winSwitchIdCampus, false);
                    if (winSwitchIdDaniel > 0) $gameSwitches.setValue(winSwitchIdDaniel, false);
                }
                if (solvedPersistVariableId > 0 && $gameVariables) {
                    $gameVariables.setValue(solvedPersistVariableId, 0);
                }
                if ($gameParty) {
                    $gameParty[PARTY_SOLVED_MASK_KEY] = 0;
                }
            } else if (!persistSolvedState && winSwitchOffOnReset && $gameSwitches) {
                if (winSwitchId > 0) $gameSwitches.setValue(winSwitchId, false);
                if (winSwitchIdCampus > 0) $gameSwitches.setValue(winSwitchIdCampus, false);
                if (winSwitchIdDaniel > 0) $gameSwitches.setValue(winSwitchIdDaniel, false);
            }
            syncStoryGateSwitch();
        },

        submitLine(line) {
            const eng = this._engine;
            if (!eng) return [];
            const trimmed = line.replace(/\s+$/, "");
            if (trimmed.length > 0) {
                this._history.push(trimmed);
                this._histIdx = this._history.length;
            }
            return eng.execLine(trimmed);
        },

        historyPrev() {
            if (this._history.length === 0) return null;
            this._histIdx = Math.max(0, this._histIdx - 1);
            return this._history[this._histIdx];
        },

        historyNext() {
            if (this._history.length === 0) return "";
            this._histIdx = Math.min(this._history.length, this._histIdx + 1);
            if (this._histIdx === this._history.length) return "";
            return this._history[this._histIdx];
        },
    };

    //-------------------------------------------------------------------------
    // Scene + Window - monitor-style green phosphor terminal
    //-------------------------------------------------------------------------
    // Bitmap.textColor must be CSS strings (e.g. "#fff"); numbers break fillStyle → invisible text.
    const IOS = {
        bezel: "#b8b8b8",
        screen: "#010603",
        border: "#5a5a5a",
        text: "#2eff77",
        input: "#8dffb7",
        err: "#6bff9a",
    };
    // Keep this visibly inset so map edges remain visible behind the monitor panel.
    const TERMINAL_MARGIN_X = 72;
    const TERMINAL_MARGIN_Y = 44;

    function rectFull() {
        const wx = TERMINAL_MARGIN_X;
        const wy = TERMINAL_MARGIN_Y;
        const ww = Math.max(320, Graphics.boxWidth - TERMINAL_MARGIN_X * 2);
        const wh = Math.max(240, Graphics.boxHeight - TERMINAL_MARGIN_Y * 2);
        return new Rectangle(wx, wy, ww, wh);
    }

    class Window_CiscoTerminal extends Window_Base {
        initialize(rect) {
            super.initialize(rect);
            this.opacity = 255;
            this.backOpacity = 255;
            this.setBackgroundType(2);
            this._lines = [];
            this._maxLines = 500;
            this._scroll = 0;
            this._termLineColor = undefined;
            this.refresh();
        }

        /** Clear scrollback (e.g. after SetScenario reloads the engine). */
        clearTranscript() {
            this._lines = [];
            this._scroll = 0;
            this.refresh();
        }

        lineHeight() {
            return Math.max(20, terminalFontSize + 6);
        }

        terminalFontSize() {
            return terminalFontSize;
        }

        resetFontSettings() {
            super.resetFontSettings();
            this.contents.fontFace =
                'Consolas, "Courier New", "Lucida Console", "DejaVu Sans Mono", monospace';
            this.contents.fontSize = this.terminalFontSize();
            this.contents.fontBold = false;
            this.contents.outlineWidth = 0;
            this.contents.outlineColor = "rgba(0,0,0,0)";
            const col = this._termLineColor !== undefined ? this._termLineColor : IOS.text;
            this.contents.textColor = col;
        }

        textMaxWidth() {
            const view = this.clientRect();
            return Math.max(80, view.w - 16);
        }

        chromeMetrics() {
            return {
                frame: 2,
                titleH: 28,
                gutter: 6,
                scrollW: 13,
                scrollH: 13,
            };
        }

        /** Inner monitor viewport where terminal text is drawn. */
        clientRect() {
            const m = this.chromeMetrics();
            const w = this.innerWidth || this.width - this.padding * 2;
            const h = this.innerHeight || this.height - this.padding * 2;
            const x = m.frame + m.gutter;
            const y = m.frame + m.titleH + m.gutter;
            const ww = Math.max(120, w - (m.frame + m.gutter) * 2 - m.scrollW - m.gutter);
            const hh = Math.max(80, h - y - m.gutter - m.scrollH - m.frame);
            return { x, y, w: ww, h: hh };
        }

        titleBarRect() {
            const m = this.chromeMetrics();
            const w = this.innerWidth || this.width - this.padding * 2;
            return { x: m.frame, y: m.frame, w: w - m.frame * 2, h: m.titleH };
        }

        closeButtonRect() {
            const t = this.titleBarRect();
            const btnW = 12;
            const btnPadRight = 8;
            const btnY = t.y + 7;
            const x = t.x + t.w - btnPadRight - btnW;
            return { x, y: btnY, w: btnW, h: btnW };
        }

        verticalScrollbarRect() {
            const m = this.chromeMetrics();
            const view = this.clientRect();
            return {
                x: view.x + view.w + m.gutter,
                y: view.y,
                w: m.scrollW,
                h: view.h,
            };
        }

        verticalScrollbarThumbRect() {
            const rail = this.verticalScrollbarRect();
            const vis = Math.max(1, this.historyViewportLines());
            const total = Math.max(vis, this._lines.length);
            const thumbH = Math.max(18, Math.min(rail.h - 4, Math.floor((vis / total) * rail.h)));
            const maxScr = Math.max(0, this.maxScrollLines());
            const thumbY = rail.y + 2 + (maxScr > 0 ? Math.floor((this._scroll / maxScr) * (rail.h - thumbH - 4)) : 0);
            return { x: rail.x + 2, y: thumbY, w: rail.w - 4, h: thumbH };
        }

        isInsideRect(px, py, r) {
            return px >= r.x && py >= r.y && px < r.x + r.w && py < r.y + r.h;
        }

        isCloseButtonHit(px, py) {
            return this.isInsideRect(px, py, this.closeButtonRect());
        }

        scrollToRatio(ratio) {
            const maxScr = Math.max(0, this.maxScrollLines());
            const t = Math.max(0, Math.min(1, ratio));
            this._scroll = Math.round(t * maxScr);
            this.refresh();
        }

        pageScrollBy(sign) {
            const step = Math.max(4, Math.floor(this.historyViewportLines() * 0.9));
            this.scrollBy(sign * step);
        }

        beginVerticalThumbDrag(localY) {
            const thumb = this.verticalScrollbarThumbRect();
            this._dragThumbOffsetY = localY - thumb.y;
        }

        dragVerticalThumbTo(localY) {
            const rail = this.verticalScrollbarRect();
            const thumb = this.verticalScrollbarThumbRect();
            const trackLen = Math.max(1, rail.h - thumb.h - 4);
            const top = rail.y + 2;
            const raw = localY - (this._dragThumbOffsetY || 0);
            const clamped = Math.max(top, Math.min(top + trackLen, raw));
            const ratio = (clamped - top) / trackLen;
            this.scrollToRatio(ratio);
        }

        /** Greedy word wrap; long words split by character using binary search. */
        wrapPlainText(text) {
            const maxW = this.textMaxWidth();
            this._termLineColor = undefined;
            this.resetFontSettings();
            const t = String(text);
            if (!t) return [""];
            if (this.textSizeEx(t).width <= maxW) return [t];
            const words = t.split(/(\s+)/);
            const lines = [];
            let cur = "";
            const lineFits = (s) => this.textSizeEx(s).width <= maxW;
            const hardBreak = (word) => {
                const out = [];
                let chunk = "";
                for (let i = 0; i < word.length; i++) {
                    const next = chunk + word[i];
                    if (!lineFits(next)) {
                        if (chunk) out.push(chunk);
                        chunk = word[i];
                    } else {
                        chunk = next;
                    }
                }
                if (chunk) out.push(chunk);
                return out;
            };
            for (const w of words) {
                const trial = cur + w;
                if (lineFits(trial)) {
                    cur = trial;
                } else {
                    if (cur.trim().length) lines.push(cur.replace(/\s+$/, ""));
                    cur = "";
                    if (lineFits(w)) {
                        cur = w;
                    } else {
                        const parts = hardBreak(w);
                        for (let i = 0; i < parts.length - 1; i++) lines.push(parts[i]);
                        cur = parts[parts.length - 1] || "";
                    }
                }
            }
            if (cur.trim().length) lines.push(cur.replace(/\s+$/, ""));
            return lines.length ? lines : [""];
        }

        wrapPromptAndCommand(prompt, cmd) {
            const maxW = this.textMaxWidth();
            this._termLineColor = undefined;
            this.resetFontSettings();
            const prefix = `${prompt} `;
            const tail = String(cmd || "");
            if (!tail.length) {
                return [String(prompt)];
            }
            const full = prefix + tail;
            if (this.textSizeEx(full).width <= maxW) return [full];
            const lines = [];
            const indent = " ".repeat(Math.min(32, prompt.length + 1));
            let remain = tail.trimStart();
            let first = true;
            while (remain.length > 0) {
                const lead = first ? prefix : indent;
                const budget = maxW - this.textSizeEx(lead).width;
                if (budget < 8) {
                    lines.push(lead + remain.slice(0, 1));
                    remain = remain.slice(1);
                    first = false;
                    continue;
                }
                let lo = 0;
                let hi = remain.length;
                let best = 0;
                while (lo <= hi) {
                    const mid = (lo + hi) >> 1;
                    const sub = remain.slice(0, mid);
                    if (this.textSizeEx(sub).width <= budget) {
                        best = mid;
                        lo = mid + 1;
                    } else {
                        hi = mid - 1;
                    }
                }
                if (best === 0) best = 1;
                let chunk = remain.slice(0, best);
                remain = remain.slice(best);
                if (!first) chunk = chunk.replace(/^\s+/, "");
                lines.push(lead + chunk);
                first = false;
            }
            return lines;
        }

        currentInputRows() {
            const eng = CiscoTerminalMZ.engine();
            const prompt = eng ? eng.prompt() : `${defaultHostname}>`;
            return this.wrapPromptAndCommand(prompt, `${CiscoTerminalMZ._inputBuffer}_`);
        }

        historyViewportLines() {
            const lh = this.lineHeight();
            const topPad = 10;
            const bottomPad = 10;
            const inputGap = 8;
            const view = this.clientRect();
            const reserved = this.currentInputRows().length * lh + bottomPad * 2 + inputGap;
            return Math.max(4, Math.floor((view.h - reserved - topPad) / lh));
        }

        pushWrappedRows(strs) {
            for (const s of strs) {
                for (const row of this.wrapPlainText(s)) {
                    this._lines.push(row);
                }
            }
            while (this._lines.length > this._maxLines) {
                this._lines.shift();
            }
            this._scroll = this.maxScrollLines();
        }

        /** Old Telnet-style frame/title + monitor viewport + decorative scrollbars. */
        paintIosBezel() {
            const bb = this.contentsBack;
            if (!bb || !bb.width) return;
            const w = bb.width;
            const h = bb.height;
            const m = this.chromeMetrics();
            const view = this.clientRect();
            bb.fillAll(IOS.bezel);
            const t = m.frame;
            const c = IOS.border;
            bb.fillRect(0, 0, w, t, c);
            bb.fillRect(0, h - t, w, t, c);
            bb.fillRect(0, 0, t, h, c);
            bb.fillRect(w - t, 0, t, h, c);

            // Title bar
            const titleY = t;
            const titleH = m.titleH;
            bb.fillRect(t, titleY, w - t * 2, titleH, "#1a5ed6");
            bb.fontFace = 'Consolas, "Courier New", monospace';
            bb.fontSize = 15;
            bb.textColor = "#ffffff";
            bb.drawText("CLI", t + 8, titleY + 4, w - 80, titleH - 6, "left");

            // Window buttons: _, □, X (only X is interactive).
            const btnY = titleY + 5;
            const btnW = 12;
            const btnGap = 3;
            let bx = w - t - 8 - btnW;
            bb.fillRect(bx, btnY, btnW, btnW, "#dcdcdc"); // X
            bb.fontFace = 'Consolas, "Courier New", monospace';
            bb.fontSize = 10;
            bb.textColor = "#2d2d2d";
            bb.drawText("X", bx, btnY - 1, btnW, btnW + 2, "center");
            bx -= btnW + btnGap;
            bb.fillRect(bx, btnY, btnW, btnW, "#dcdcdc"); // Maximize
            bb.drawText("□", bx, btnY - 1, btnW, btnW + 2, "center");
            bx -= btnW + btnGap;
            bb.fillRect(bx, btnY, btnW, btnW, "#dcdcdc"); // Minimize
            bb.drawText("_", bx, btnY - 3, btnW, btnW + 2, "center");

            // Monitor viewport
            bb.fillRect(view.x - 1, view.y - 1, view.w + 2, view.h + 2, "#13411f");
            bb.fillRect(view.x, view.y, view.w, view.h, IOS.screen);

            // Scrollbar rails (active when transcript exceeds viewport).
            const vRailX = view.x + view.w + m.gutter;
            const vRailY = view.y;
            const vRailW = m.scrollW;
            const vRailH = view.h;
            bb.fillRect(vRailX, vRailY, vRailW, vRailH, "#d0d0d0");
            bb.fillRect(vRailX + 1, vRailY + 1, vRailW - 2, vRailH - 2, "#a8a8a8");

            const hRailX = view.x;
            const hRailY = view.y + view.h + m.gutter;
            const hRailW = view.w;
            const hRailH = m.scrollH;
            bb.fillRect(hRailX, hRailY, hRailW, hRailH, "#d0d0d0");
            bb.fillRect(hRailX + 1, hRailY + 1, hRailW - 2, hRailH - 2, "#a8a8a8");

            // Bottom-right corner block where bars meet
            bb.fillRect(vRailX, hRailY, vRailW, hRailH, "#b6b6b6");

            // Vertical thumb reflects transcript scroll.
            const vis = Math.max(1, this.historyViewportLines());
            const total = Math.max(vis, this._lines.length);
            const thumbH = Math.max(18, Math.min(vRailH - 4, Math.floor((vis / total) * vRailH)));
            const maxScr = Math.max(0, this.maxScrollLines());
            const thumbY = vRailY + 2 + (maxScr > 0 ? Math.floor((this._scroll / maxScr) * (vRailH - thumbH - 4)) : 0);
            bb.fillRect(vRailX + 2, thumbY, vRailW - 4, thumbH, "#e7e7e7");
            bb.fillRect(vRailX + 3, thumbY + 1, vRailW - 6, Math.max(1, thumbH - 2), "#7f7f7f");

            // Horizontal thumb is decorative (text wraps), anchored left.
            const hThumbW = Math.max(40, Math.floor(hRailW * 0.36));
            bb.fillRect(hRailX + 2, hRailY + 2, hThumbW, hRailH - 4, "#e7e7e7");
            bb.fillRect(hRailX + 3, hRailY + 3, hThumbW - 2, Math.max(1, hRailH - 6), "#7f7f7f");
        }

        refresh() {
            this.paintIosBezel();
            this.contents.clear();
            const view = this.clientRect();
            this.contents.fillRect(view.x, view.y, view.w, view.h, IOS.screen);

            const lh = this.lineHeight();
            const topPad = 10;
            const bottomPad = 10;
            const inputGap = 8;
            const maxW = this.textMaxWidth();
            const inputRows = this.currentInputRows();
            const reserved = inputRows.length * lh + bottomPad * 2 + inputGap;
            const historyClipY = view.y + view.h - reserved;

            const drawLineAt = (text, yPos, isInputLine) => {
                // Keep complete lines inside viewport so text never bleeds into title/input strips.
                if (yPos < view.y || yPos + lh > view.y + view.h) return;
                const isErr = text.startsWith("%");
                this._termLineColor = isErr ? IOS.err : isInputLine ? IOS.input : IOS.text;
                this.drawTextEx(text, view.x + 8, yPos, maxW);
            };

            let y = view.y + topPad - this._scroll * lh;
            for (const row of this._lines) {
                if (y >= historyClipY) break;
                drawLineAt(row, y, false);
                y += lh;
            }

            // Separator between transcript and active input rows.
            this.contents.fillRect(view.x + 4, historyClipY + 1, Math.max(0, view.w - 8), 1, "#0f2a16");

            let iy = view.y + view.h - inputRows.length * lh - bottomPad;
            for (const seg of inputRows) {
                drawLineAt(seg, iy, true);
                iy += lh;
            }

            this._termLineColor = undefined;
            this.resetTextColor();
        }

        appendEchoAndOutput(line, outputs) {
            const eng = CiscoTerminalMZ.engine();
            const prompt = eng ? eng.prompt() : `${defaultHostname}>`;
            this.pushWrappedRows(this.wrapPromptAndCommand(prompt, line));
            this.appendOutputBlocks(outputs);
        }

        appendOutputBlocks(outputs) {
            const buf = [];
            for (const block of outputs) {
                for (const sub of String(block).split("\n")) {
                    buf.push(sub);
                }
            }
            this.pushWrappedRows(buf);
            this.refresh();
        }

        maxScrollLines() {
            const vis = this.historyViewportLines();
            return Math.max(0, this._lines.length - vis + 1);
        }

        scrollBy(deltaLines) {
            this._scroll = Math.max(0, Math.min(this.maxScrollLines(), this._scroll + deltaLines));
            this.refresh();
        }

        setInputBuffer(s) {
            CiscoTerminalMZ._inputBuffer = s;
            this.refresh();
        }
    }

    class Scene_CiscoTerminal extends Scene_Base {
        createBackground() {
            this._backgroundSprite = new Sprite();
            this._backgroundSprite.bitmap = SceneManager.backgroundBitmap();
            this.addChild(this._backgroundSprite);
        }

        create() {
            super.create();
            this.createBackground();
            const dim = new Sprite();
            dim.bitmap = new Bitmap(Graphics.boxWidth, Graphics.boxHeight);
            dim.bitmap.fillAll("#000000");
            dim.opacity = 72;
            this.addChild(dim);
            this.createWindowLayer();
            const sid =
                Scene_CiscoTerminal._bootScenarioId ||
                CiscoTerminalMZ._scenarioId ||
                "two_worlds1";
            Scene_CiscoTerminal._bootScenarioId = null;
            CiscoTerminalMZ.reset(sid);
            this.createCiscoWindow();
            this._attachKeys = this._attachKeys.bind(this);
            this._onMouseDown = this._onMouseDown.bind(this);
            this._onMouseMove = this._onMouseMove.bind(this);
            this._onMouseUp = this._onMouseUp.bind(this);
            this._winFxSprite = null;
            this._winFxFrame = 0;
            this._draggingVScroll = false;
        }

        start() {
            super.start();
            document.addEventListener("keydown", this._attachKeys, true);
            document.addEventListener("mousedown", this._onMouseDown, true);
            document.addEventListener("mousemove", this._onMouseMove, true);
            document.addEventListener("mouseup", this._onMouseUp, true);
        }

        terminate() {
            const tw = this._termWindow;
            if (tw && !isPuzzleMarkedSolved()) {
                CiscoTerminalMZ._sessionResumeScenarioId = CiscoTerminalMZ._scenarioId;
                CiscoTerminalMZ._sessionResumeCommands = CiscoTerminalMZ._history.slice();
                CiscoTerminalMZ._sessionResumeScroll = tw._scroll;
            } else {
                CiscoTerminalMZ._sessionResumeScenarioId = null;
                CiscoTerminalMZ._sessionResumeCommands = null;
            }
            document.removeEventListener("keydown", this._attachKeys, true);
            document.removeEventListener("mousedown", this._onMouseDown, true);
            document.removeEventListener("mousemove", this._onMouseMove, true);
            document.removeEventListener("mouseup", this._onMouseUp, true);
            this._clearWinFx();
            super.terminate();
        }

        _mouseLocalToTerm(e) {
            const tw = this._termWindow;
            if (!tw) return null;
            const px = Number.isFinite(e.pageX) ? e.pageX : e.clientX + window.scrollX;
            const py = Number.isFinite(e.pageY) ? e.pageY : e.clientY + window.scrollY;
            const cx = Graphics.pageToCanvasX(px);
            const cy = Graphics.pageToCanvasY(py);
            if (cx < 0 || cy < 0 || cx >= Graphics.boxWidth || cy >= Graphics.boxHeight) return null;
            const wl = this._windowLayer;
            const wlX = wl ? wl.x : 0;
            const wlY = wl ? wl.y : 0;
            const lx = cx - wlX - tw.x - tw.padding;
            const ly = cy - wlY - tw.y - tw.padding;
            return { lx, ly };
        }

        _onMouseDown(e) {
            if (!(SceneManager._scene instanceof Scene_CiscoTerminal)) return;
            const tw = this._termWindow;
            if (!tw) return;
            const p = this._mouseLocalToTerm(e);
            if (!p) return;

            if (tw.isCloseButtonHit(p.lx, p.ly)) {
                e.preventDefault();
                SceneManager.pop();
                return;
            }

            const rail = tw.verticalScrollbarRect();
            if (!tw.isInsideRect(p.lx, p.ly, rail)) return;
            e.preventDefault();
            const thumb = tw.verticalScrollbarThumbRect();
            if (tw.isInsideRect(p.lx, p.ly, thumb)) {
                this._draggingVScroll = true;
                tw.beginVerticalThumbDrag(p.ly);
                return;
            }
            // Click rail above/below thumb for page scroll.
            if (p.ly < thumb.y) tw.pageScrollBy(-1);
            else tw.pageScrollBy(1);
        }

        _onMouseMove(e) {
            if (!(SceneManager._scene instanceof Scene_CiscoTerminal)) return;
            if (!this._draggingVScroll) return;
            const tw = this._termWindow;
            if (!tw) return;
            const p = this._mouseLocalToTerm(e);
            if (!p) return;
            e.preventDefault();
            tw.dragVerticalThumbTo(p.ly);
        }

        _onMouseUp() {
            this._draggingVScroll = false;
        }

        _clearWinFx() {
            if (this._winFxSprite) {
                this.removeChild(this._winFxSprite);
                this._winFxSprite.destroy();
                this._winFxSprite = null;
            }
            this._winFxFrame = 0;
        }

        beginWinFx() {
            this._clearWinFx();
            const w = Math.min(520, Graphics.boxWidth - 40);
            const h = 52;
            const bmp = new Bitmap(w, h);
            const isDaniel =
                resolveScenarioId(CiscoTerminalMZ._scenarioId || "") === "two_worlds4";
            const bg = isDaniel ? "#28080d" : "#0d2818";
            const stroke = isDaniel ? "#ff7a8a" : "#3dffb0";
            const text = isDaniel ? "#ffd9df" : "#b8ffd9";
            const banner = isDaniel
                ? "Node DANIEL: all interfaces administratively down."
                : "OSPF puzzle complete - routing checks passed.";
            bmp.fillRect(0, 0, w, h, bg);
            bmp.strokeRect(0, 0, w, h, stroke);
            bmp.fontFace = 'Consolas, "Courier New", monospace';
            bmp.fontSize = 22;
            bmp.textColor = text;
            bmp.drawText(banner, 8, 14, w - 16, 24, "center");
            const spr = new Sprite();
            spr.bitmap = bmp;
            spr.anchor.x = 0.5;
            spr.anchor.y = 0.5;
            spr.x = Graphics.boxWidth / 2;
            spr.y = Math.floor(Graphics.boxHeight * 0.14);
            spr.opacity = 0;
            spr.scale.x = 0.88;
            spr.scale.y = 0.88;
            this.addChild(spr);
            this._winFxSprite = spr;
            this._winFxFrame = 0;
        }

        updateWinFx() {
            const spr = this._winFxSprite;
            if (!spr) return;
            this._winFxFrame++;
            const f = this._winFxFrame;
            const baseY = Math.floor(Graphics.boxHeight * 0.14);
            const fadeInEnd = 18;
            const holdEnd = 168; // full-opacity + subtle bob (~2.5s longer than before at 60fps)
            const fadeOutLen = 48;
            const fadeOutEnd = holdEnd + fadeOutLen;
            if (f <= fadeInEnd) {
                spr.opacity = Math.min(255, Math.floor((f / fadeInEnd) * 255));
                const t = f / fadeInEnd;
                const sc = 0.88 + 0.12 * t;
                spr.scale.set(sc, sc);
            } else if (f <= holdEnd) {
                spr.opacity = 255;
                spr.scale.set(1, 1);
                spr.y = baseY + Math.sin(f * 0.2) * 2;
            } else if (f <= fadeOutEnd) {
                const t = (f - holdEnd) / fadeOutLen;
                spr.opacity = Math.floor(255 * (1 - t));
                spr.y = baseY;
                spr.scale.set(1 + 0.04 * t, 1 + 0.04 * t);
            } else {
                this._clearWinFx();
                if (SceneManager._scene instanceof Scene_CiscoTerminal) {
                    SceneManager.pop();
                }
            }
        }

        update() {
            super.update();
            if (CiscoTerminalMZ.requestWinAnimation) {
                CiscoTerminalMZ.requestWinAnimation = false;
                this.beginWinFx();
            }
            this.updateWinFx();
        }

        _engineTerminalLength() {
            const e = CiscoTerminalMZ.engine();
            const tl = e && Number.isFinite(e.terminalLength) ? e.terminalLength : 24;
            return tl > 0 ? tl : 24;
        }

        _renderWithPager(line, outputs) {
            const e = CiscoTerminalMZ.engine();
            const tl = e && Number.isFinite(e.terminalLength) ? e.terminalLength : 24;
            const all = [];
            for (const o of outputs || []) {
                String(o).split("\n").forEach((s) => all.push(s));
            }
            if (tl === 0 || all.length <= tl) {
                this._termWindow.appendEchoAndOutput(line, outputs);
                return;
            }
            this._termWindow.appendEchoAndOutput(line, []);
            const firstCount = Math.max(1, tl - 1);
            const first = all.slice(0, firstCount);
            const rest = all.slice(firstCount);
            this._termWindow.appendOutputBlocks([first.join("\n")]);
            this._termWindow.appendOutputBlocks([" --More-- "]);
            this._pagedLines = rest;
            this._paging = true;
        }

        _pagerStep(n) {
            const take = Math.max(1, Number(n) || 1);
            const taking = this._pagedLines.slice(0, take);
            const remain = this._pagedLines.slice(take);
            if (taking.length > 0) {
                this._termWindow.appendOutputBlocks([taking.join("\n")]);
            }
            this._pagedLines = remain;
            if (remain.length > 0) {
                this._termWindow.appendOutputBlocks([" --More-- "]);
            } else {
                this._paging = false;
            }
        }

        _pagerEnd() {
            this._pagedLines = [];
            this._paging = false;
        }

        createCiscoWindow() {
            const rect = rectFull();
            this._termWindow = new Window_CiscoTerminal(rect);
            this.addWindow(this._termWindow);
            this._paging = false;
            this._pagedLines = [];
            const cmds = CiscoTerminalMZ._sessionResumeCommands;
            const rid = CiscoTerminalMZ._sessionResumeScenarioId;
            const cur = CiscoTerminalMZ._scenarioId;
            const replay =
                cmds &&
                cmds.length > 0 &&
                rid === cur &&
                !isPuzzleMarkedSolved();
            if (replay) {
                for (const cmd of cmds) {
                    const out = CiscoTerminalMZ.submitLine(cmd);
                    this._termWindow.appendEchoAndOutput(cmd, out);
                }
                const maxS = this._termWindow.maxScrollLines();
                const s = Number(CiscoTerminalMZ._sessionResumeScroll) || 0;
                this._termWindow._scroll = Math.max(0, Math.min(maxS, Math.floor(s)));
                this._termWindow.refresh();
                CiscoTerminalMZ._sessionResumeCommands = null;
                CiscoTerminalMZ._sessionResumeScenarioId = null;
            } else {
                const eng = CiscoTerminalMZ.engine();
                const sid = eng ? eng.scenario.id || "" : CiscoTerminalMZ._scenarioId || "";
                const hn = eng ? eng.hostname : defaultHostname;
                const extras = [];
                const sc0 = eng && eng.scenario;
                if (sc0 && Array.isArray(sc0.welcomeExtraLines)) {
                    for (const ln of sc0.welcomeExtraLines) {
                        extras.push(String(ln));
                    }
                }
                this._termWindow.appendOutputBlocks([
                    "",
                    "User Access Verification",
                    "",
                    ...extras,
                    `Connected to ${hn} (${sid}).`,
                    "Type ?  to list commands, Tab to autocomplete.",
                    "Ctrl+C abort line, Ctrl+Z back to enable, Ctrl+L clear screen.",
                    "",
                ]);
            }
        }

        _attachKeys(e) {
            if (!(SceneManager._scene instanceof Scene_CiscoTerminal)) return;
            const eng = CiscoTerminalMZ.engine();
            if (eng && eng.pendingEnablePassword) {
                // mask password echo: swallow printable keys except enter
                if (e.key === "Enter") {
                    e.preventDefault();
                    const line = CiscoTerminalMZ._inputBuffer;
                    CiscoTerminalMZ._inputBuffer = "";
                    const out = eng.execLine(line);
                    this._termWindow.appendOutputBlocks(out);
                } else if (e.key === "Backspace") {
                    e.preventDefault();
                    CiscoTerminalMZ._inputBuffer = CiscoTerminalMZ._inputBuffer.slice(0, -1);
                    this._termWindow.setInputBuffer(CiscoTerminalMZ._inputBuffer);
                } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    CiscoTerminalMZ._inputBuffer += e.key;
                    this._termWindow.setInputBuffer(CiscoTerminalMZ._inputBuffer);
                }
                return;
            }

            if (this._paging) {
                e.preventDefault();
                if (e.key === " " || e.key === "Spacebar") {
                    this._pagerStep(this._engineTerminalLength());
                } else if (e.key === "Enter") {
                    this._pagerStep(1);
                } else if (e.key === "q" || e.key === "Q" || e.key === "Escape") {
                    this._pagerEnd();
                }
                return;
            }
            if (e.key === "Enter") {
                e.preventDefault();
                const line = CiscoTerminalMZ._inputBuffer;
                CiscoTerminalMZ._inputBuffer = "";
                const out = CiscoTerminalMZ.submitLine(line);
                this._renderWithPager(line, out);
                return;
            }
            if (e.key === "Backspace") {
                e.preventDefault();
                CiscoTerminalMZ._inputBuffer = CiscoTerminalMZ._inputBuffer.slice(0, -1);
                this._termWindow.setInputBuffer(CiscoTerminalMZ._inputBuffer);
                return;
            }
            if (e.key === "Tab") {
                e.preventDefault();
                const engT = CiscoTerminalMZ.engine();
                if (!engT) return;
                const line = CiscoTerminalMZ._inputBuffer;
                const res = engT.complete(line);
                if (!res) return;
                if (res.replacement !== undefined) {
                    CiscoTerminalMZ._inputBuffer = res.replacement;
                    this._termWindow.setInputBuffer(res.replacement);
                } else if (res.candidates && res.candidates.length > 0) {
                    this._termWindow.appendEchoAndOutput(line, [res.candidates.join("  ")]);
                    this._termWindow.setInputBuffer(CiscoTerminalMZ._inputBuffer);
                }
                return;
            }
            if ((e.key === "c" || e.key === "C") && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                const line = CiscoTerminalMZ._inputBuffer;
                CiscoTerminalMZ._inputBuffer = "";
                this._termWindow.appendEchoAndOutput(line + "^C", []);
                this._termWindow.setInputBuffer("");
                return;
            }
            if ((e.key === "z" || e.key === "Z") && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                const engZ = CiscoTerminalMZ.engine();
                const partial = CiscoTerminalMZ._inputBuffer;
                CiscoTerminalMZ._inputBuffer = "";
                if (engZ && engZ.mode !== "USER" && engZ.mode !== "PRIVILEGED") {
                    const out = engZ.execLine("end");
                    this._termWindow.appendEchoAndOutput(partial + "^Z", out);
                } else {
                    this._termWindow.appendEchoAndOutput(partial + "^Z", []);
                }
                this._termWindow.setInputBuffer("");
                return;
            }
            if ((e.key === "l" || e.key === "L") && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                this._termWindow.clearTranscript();
                this._termWindow.setInputBuffer(CiscoTerminalMZ._inputBuffer);
                return;
            }
            if (e.key === "ArrowUp") {
                e.preventDefault();
                const h = CiscoTerminalMZ.historyPrev();
                if (h !== null) {
                    CiscoTerminalMZ._inputBuffer = h;
                    this._termWindow.setInputBuffer(h);
                }
                return;
            }
            if (e.key === "ArrowDown") {
                e.preventDefault();
                const h = CiscoTerminalMZ.historyNext();
                CiscoTerminalMZ._inputBuffer = h;
                this._termWindow.setInputBuffer(h);
                return;
            }
            if (e.key === "Escape") {
                e.preventDefault();
                SceneManager.pop();
                return;
            }
            if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                CiscoTerminalMZ._inputBuffer += e.key;
                this._termWindow.setInputBuffer(CiscoTerminalMZ._inputBuffer);
            }
        }
    }

    Scene_CiscoTerminal._bootScenarioId = null;

    //-------------------------------------------------------------------------
    // Plugin commands
    //-------------------------------------------------------------------------
    PluginManager.registerCommand(PLUGIN_NAME, "OpenTerminal", (args) => {
        const scenarioId = String(args.scenarioId || "two_worlds1");
        Scene_CiscoTerminal._bootScenarioId = scenarioId;
        SceneManager.snapForBackground();
        SceneManager.push(Scene_CiscoTerminal);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "OpenTerminalSite", () => {
        Scene_CiscoTerminal._bootScenarioId = "two_worlds1";
        SceneManager.snapForBackground();
        SceneManager.push(Scene_CiscoTerminal);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "OpenTerminalCampus", () => {
        Scene_CiscoTerminal._bootScenarioId = "two_worlds2";
        SceneManager.snapForBackground();
        SceneManager.push(Scene_CiscoTerminal);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "OpenTerminalDaniel", () => {
        Scene_CiscoTerminal._bootScenarioId = "two_worlds4";
        SceneManager.snapForBackground();
        SceneManager.push(Scene_CiscoTerminal);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "CloseTerminal", () => {
        if (SceneManager._scene instanceof Scene_CiscoTerminal) {
            SceneManager.pop();
        }
    });

    PluginManager.registerCommand(PLUGIN_NAME, "ResetTerminal", (args) => {
        const id = args.scenarioId || CiscoTerminalMZ._scenarioId || "two_worlds1";
        CiscoTerminalMZ.reset(id, { pluginReset: true });
    });

    PluginManager.registerCommand(PLUGIN_NAME, "SetScenario", (args) => {
        const id =
            resolveScenarioId(String(args.scenarioId || "two_worlds1")) || "two_worlds1";
        CiscoTerminalMZ._scenarioId = id;
        const scn = SceneManager._scene;
        if (scn instanceof Scene_CiscoTerminal && scn._termWindow) {
            CiscoTerminalMZ.reset(id, { pluginReset: false });
            scn._termWindow.clearTranscript();
        } else {
            syncStoryGateSwitch();
        }
    });

    PluginManager.registerCommand(PLUGIN_NAME, "SyncStoryGate", () => {
        syncStoryGateSwitch();
    });

    window[PLUGIN_NAME] = CiscoTerminalMZ;
})();
