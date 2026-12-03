//=============================================================================
// Darc_ChoiceRowMZ.js
//=============================================================================

/*:
 * @target MZ
 * @plugindesc v1.2.7 - Choice rows: icons, counts, shillings (cap 30), optional Leave, glow.
 * @author Livia Hada
 *
 * @param selectionHighlight
 * @text Selection highlight
 * @type select
 * @option Default (MZ windowskin rows + cursor)
 * @value default
 * @option Blue glow (selected row only)
 * @value glow
 * @option None (no row tint; windowskin cursor)
 * @value none
 * @default glow
 *
 * @param rightAlignNumericSuffix
 * @text Right-align trailing [number]
 * @desc If the choice ends with whitespace then [digits only], that segment is drawn on the right.
 * @type boolean
 * @default true
 *
 * @param hideCursorWithGlow
 * @text Hide windowskin cursor when using glow
 * @type boolean
 * @default true
 *
 * @param glowInnerColor
 * @text Glow inner color (CSS rgba/hex)
 * @default rgba(90,150,255,0.42)
 *
 * @param glowOuterColor
 * @text Glow outer color (CSS rgba/hex)
 * @default rgba(30,60,140,0)
 *
 * @param choiceFontFace
 * @text Choice font face
 * @desc Blank = game default (Game_System main font).
 * @default
 *
 * @param leadInMessage
 * @text Lead-in message (plugin command)
 * @desc One message line before choices. Default \\^ skips input wait on that line. Use a normal sentence if you want text first.
 * @default \^
 *
 * @param showShillingPrices
 * @text Show shilling prices (plugin command)
 * @desc Adds “ 42 Shillings ” style text (space between number and word); yellow hex draw with spaces around that chunk.
 * @type boolean
 * @default true
 *
 * @param shillingAbbrev
 * @text Currency word (after the number)
 * @desc Shown after a space following the amount, e.g. **42 Shillings**. One-letter suffixes like **s** still work (no space).
 * @default Shillings
 *
 * @param shillingHexColor
 * @text Shilling price color (HTML hex)
 * @desc Drawn with a real pixel color (not \\C), so it stays yellow on any windowskin. Example: #FFEA00
 * @default #FFEA00
 *
 * @param ComponentRow1
 * @text --- Component 1 (choice index 0) ---
 *
 * @param comp1Name
 * @parent ComponentRow1
 * @text Label
 * @default Resistor
 *
 * @param comp1Icon
 * @parent ComponentRow1
 * @text Icon index (IconSet.png)
 * @type number
 * @min 0
 * @default 1
 * @desc Slot on img/system/IconSet.png (merge iconimages into this sheet).
 *
 * @param comp1CountVar
 * @parent ComponentRow1
 * @text Count variable (0 = no [n])
 * @type variable
 * @default 0
 *
 * @param comp1PriceShillings
 * @parent ComponentRow1
 * @text Price (shillings)
 * @type number
 * @min 0
 * @max 30
 * @default 2
 * @desc Max 30 shillings. Cheap passives low; tune in Plugin Manager.
 *
 * @param ComponentRow2
 * @text --- Component 2 (choice index 1) ---
 *
 * @param comp2Name
 * @parent ComponentRow2
 * @text Label
 * @default Capacitor
 *
 * @param comp2Icon
 * @parent ComponentRow2
 * @text Icon index (IconSet.png)
 * @type number
 * @min 0
 * @default 2
 *
 * @param comp2CountVar
 * @parent ComponentRow2
 * @text Count variable (0 = no [n])
 * @type variable
 * @default 0
 *
 * @param comp2PriceShillings
 * @parent ComponentRow2
 * @text Price (shillings)
 * @type number
 * @min 0
 * @max 30
 * @default 5
 *
 * @param ComponentRow3
 * @text --- Component 3 (choice index 2) ---
 *
 * @param comp3Name
 * @parent ComponentRow3
 * @text Label
 * @default Wire
 *
 * @param comp3Icon
 * @parent ComponentRow3
 * @text Icon index (IconSet.png)
 * @type number
 * @min 0
 * @default 3
 *
 * @param comp3CountVar
 * @parent ComponentRow3
 * @text Count variable (0 = no [n])
 * @type variable
 * @default 0
 *
 * @param comp3PriceShillings
 * @parent ComponentRow3
 * @text Price (shillings)
 * @type number
 * @min 0
 * @max 30
 * @default 3
 *
 * @param ComponentRow4
 * @text --- Component 4 (choice index 3) ---
 *
 * @param comp4Name
 * @parent ComponentRow4
 * @text Label
 * @default Battery
 *
 * @param comp4Icon
 * @parent ComponentRow4
 * @text Icon index (IconSet.png)
 * @type number
 * @min 0
 * @default 4
 *
 * @param comp4CountVar
 * @parent ComponentRow4
 * @text Count variable (0 = no [n])
 * @type variable
 * @default 0
 *
 * @param comp4PriceShillings
 * @parent ComponentRow4
 * @text Price (shillings)
 * @type number
 * @min 0
 * @max 30
 * @default 16
 *
 * @param ComponentRow5
 * @text --- Component 5 (choice index 4) ---
 *
 * @param comp5Name
 * @parent ComponentRow5
 * @text Label
 * @default Diode
 *
 * @param comp5Icon
 * @parent ComponentRow5
 * @text Icon index (IconSet.png)
 * @type number
 * @min 0
 * @default 5
 *
 * @param comp5CountVar
 * @parent ComponentRow5
 * @text Count variable (0 = no [n])
 * @type variable
 * @default 0
 *
 * @param comp5PriceShillings
 * @parent ComponentRow5
 * @text Price (shillings)
 * @type number
 * @min 0
 * @max 30
 * @default 4
 *
 * @param ComponentRow6
 * @text --- Component 6 (choice index 5) ---
 *
 * @param comp6Name
 * @parent ComponentRow6
 * @text Label
 * @default Microchip
 *
 * @param comp6Icon
 * @parent ComponentRow6
 * @text Icon index (IconSet.png)
 * @type number
 * @min 0
 * @default 6
 *
 * @param comp6CountVar
 * @parent ComponentRow6
 * @text Count variable (0 = no [n])
 * @type variable
 * @default 0
 *
 * @param comp6PriceShillings
 * @parent ComponentRow6
 * @text Price (shillings)
 * @type number
 * @min 0
 * @max 30
 * @default 18
 *
 * @param ComponentRow7
 * @text --- Component 7 (choice index 6) ---
 *
 * @param comp7Name
 * @parent ComponentRow7
 * @text Label
 * @default Sensor module
 *
 * @param comp7Icon
 * @parent ComponentRow7
 * @text Icon index (IconSet.png)
 * @type number
 * @min 0
 * @default 7
 *
 * @param comp7CountVar
 * @parent ComponentRow7
 * @text Count variable (0 = no [n])
 * @type variable
 * @default 0
 *
 * @param comp7PriceShillings
 * @parent ComponentRow7
 * @text Price (shillings)
 * @type number
 * @min 0
 * @max 30
 * @default 24
 *
 * @param ComponentRow8
 * @text --- Component 8 (choice index 7) ---
 *
 * @param comp8Name
 * @parent ComponentRow8
 * @text Label
 * @default Actuator
 *
 * @param comp8Icon
 * @parent ComponentRow8
 * @text Icon index (IconSet.png)
 * @type number
 * @min 0
 * @default 8
 *
 * @param comp8CountVar
 * @parent ComponentRow8
 * @text Count variable (0 = no [n])
 * @type variable
 * @default 0
 *
 * @param comp8PriceShillings
 * @parent ComponentRow8
 * @text Price (shillings)
 * @type number
 * @min 0
 * @max 30
 * @default 30
 *
 * @param LeaveOptionGroup
 * @text --- Leave option (plugin command) ---
 *
 * @param showLeaveChoice
 * @parent LeaveOptionGroup
 * @text Show “Leave” row
 * @desc Adds a last choice (index 8 when on). Use When [8] in the same event.
 * @type boolean
 * @default true
 *
 * @param leaveLabel
 * @parent LeaveOptionGroup
 * @text Leave label
 * @default Leave
 *
 * @param leaveIcon
 * @parent LeaveOptionGroup
 * @text Leave icon index
 * @type number
 * @min -1
 * @default -1
 * @desc -1 = text only (no \\I). Otherwise same as parts: IconSet index 0+.
 *
 * @command showComponentChoices
 * @text Show component choices
 * @desc Pushes the 8 parts as choices; optional 9th “Leave”. Then When [0]…[7] and When [8] if Leave on; When Cancel if cancel type -2.
 *
 * @arg cancelType
 * @text Cancel type
 * @type number
 * @min -2
 * @max 8
 * @default -2
 * @desc -2 = When Cancel branch, -1 = disallow cancel, 0–8 = that choice is the cancel button (8 = Leave if shown).
 *
 * @arg defaultChoice
 * @text Default cursor (0–8)
 * @type number
 * @min 0
 * @max 8
 * @default 0
 *
 * @arg positionType
 * @text Window position
 * @type number
 * @min 0
 * @max 2
 * @default 2
 * @desc 0 left, 1 center, 2 right (same as event Show Choices).
 *
 * @arg background
 * @text Choice window background
 * @type number
 * @min 0
 * @max 2
 * @default 0
 * @desc 0 window, 1 dim, 2 transparent.
 *
 * @help
 * Icons (iconimages → IconSet)
 * -----------------------------
 * RPG Maker MZ always draws \\I[n] from img/system/IconSet.png. Import your
 * iconimages into that sheet (any image editor or the MZ resource workflow),
 * note each icon’s index (left-to-right, top-to-bottom, 0-based), and enter
 * those numbers in the eight “Icon index” plugin parameters.
 *
 * Common Event usage
 * ------------------
 * 1) Plugin Command → Darc_ChoiceRowMZ → Show component choices
 * 2) Add branches like after “Show Choices”:
 *    When [0]…[7] for the eight parts. If “Show Leave row” is on, add **When [8]**
 *    for Leave. If Cancel type is -2, add **When Cancel** for Esc / cancel button.
 *
 * Manual Show Choices still works: use \\I[12]Label [5] in any event choice
 * text; the plugin command only saves typing for the eight preset rows.
 *
 * Shilling prices (preset command only)
 * -------------------------------------
 * Shilling amounts use the **hex color** parameter (true yellow, not windowskin \\C).
 * **0–30** shillings (clamped). No parentheses around the price. Turn off
 * “Show shilling prices” to hide. Payment is still your event logic.
 *
 * Selection highlight
 * -------------------
 * “Blue glow” = soft bar on the selected row; can hide the windowskin cursor.
 */

(() => {
    "use strict";

    const pluginName = "Darc_ChoiceRowMZ";
    const params = PluginManager.parameters(pluginName);

    const highlightMode = String(params.selectionHighlight || "glow");
    const rightAlignSuffix = params.rightAlignNumericSuffix !== "false";
    const hideCursorWithGlow = params.hideCursorWithGlow !== "false";
    const glowInner = String(params.glowInnerColor || "rgba(90,150,255,0.42)");
    const glowOuter = String(params.glowOuterColor || "rgba(30,60,140,0)");
    const choiceFontFace = String(params.choiceFontFace || "").trim();
    const showShillingPrices = params.showShillingPrices !== "false";
    const shillingAbbrev =
        String(params.shillingAbbrev || "Shillings").trim() || "Shillings";
    const MAX_SHILLING_PRICE = 30;
    const showLeaveChoice = params.showLeaveChoice !== "false";

    function numArg(value, fallback) {
        const n = Number(value);
        return Number.isFinite(n) ? n : fallback;
    }

    function sanitizeHexColor(h) {
        const s = String(h || "").trim();
        if (/^#[0-9A-Fa-f]{6}$/.test(s) || /^#[0-9A-Fa-f]{3}$/i.test(s)) {
            return s;
        }
        return "#FFEA00";
    }

    const shillingHexColor = sanitizeHexColor(params.shillingHexColor);

    /** Avoid crashes if $gameMessage or _choices is missing (other plugins / load order). */
    function safeMessageChoices() {
        if (!$gameMessage || typeof $gameMessage.choices !== "function") {
            return [];
        }
        const ch = $gameMessage.choices();
        return Array.isArray(ch) ? ch : [];
    }

    const ChoiceRowMZ = {};

    ChoiceRowMZ.parse = function (raw) {
        const original = String(raw == null ? "" : raw);
        let s = original;
        let iconIndex = -1;
        const lead = /^\\I\[(\d+)\]/i.exec(s);
        if (lead) {
            iconIndex = parseInt(lead[1], 10);
            s = s.slice(lead[0].length);
        }
        let suffix = null;
        let body = s;
        if (rightAlignSuffix) {
            const trail = /\s+\[(\d+)\]\s*$/.exec(s);
            if (trail) {
                suffix = `[${trail[1]}]`;
                body = s.slice(0, trail.index).trimEnd();
            }
        }
        body = body.replace(/^\s+/, "");
        const usesLayout = iconIndex >= 0 || !!suffix;
        return { original, iconIndex, suffix, body, usesLayout };
    };

    /**
     * Preset shilling tail: "Name 42 Shillings" or short "Name 4s".
     * Plain text (no \\C); drawItem paints the amount tail in hex yellow.
     */
    ChoiceRowMZ.splitShillingTail = function (body, abbrev) {
        const b = String(body == null ? "" : body).trim();
        const ab = String(abbrev == null ? "Shillings" : abbrev).trim() || "Shillings";
        const esc = ab.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        let re = new RegExp(`^(.+?)\\s+(\\d+\\s+${esc})$`);
        let m = re.exec(b);
        if (!m && ab.length <= 2) {
            re = new RegExp(`^(.+?)\\s+(\\d+${esc})$`);
            m = re.exec(b);
        }
        if (!m) {
            return null;
        }
        return { main: m[1], amount: m[2] };
    };

    ChoiceRowMZ.choiceWidthFor = function (win, data) {
        if (!win.contents) {
            return 96 + win.itemPadding() * 2;
        }
        if (!data.usesLayout) {
            return Math.ceil(win.textSizeEx(data.original).width) + win.itemPadding() * 2;
        }
        let inner = 0;
        if (data.iconIndex >= 0) {
            inner += ImageManager.iconWidth + 4;
        }
        const bodyStr = String(data.body == null ? "" : data.body);
        if (bodyStr.length > 0) {
            inner += win.textSizeEx(bodyStr).width;
        }
        if (data.suffix) {
            win.resetFontSettings();
            const sw = win.textWidth(data.suffix) + 12;
            inner += sw;
        }
        return Math.ceil(inner) + win.itemPadding() * 2;
    };

    if (choiceFontFace) {
        const _resetFontSettings = Window_Base.prototype.resetFontSettings;
        Window_Base.prototype.resetFontSettings = function () {
            _resetFontSettings.call(this);
            if (this instanceof Window_ChoiceList) {
                this.contents.fontFace = choiceFontFace;
            }
        };
    }

    const _Window_ChoiceList_maxChoiceWidth = Window_ChoiceList.prototype.maxChoiceWidth;
    Window_ChoiceList.prototype.maxChoiceWidth = function () {
        let maxWidth = 96;
        const choices = safeMessageChoices();
        for (let i = 0; i < choices.length; i++) {
            const d = ChoiceRowMZ.parse(choices[i]);
            const choiceWidth = ChoiceRowMZ.choiceWidthFor(this, d);
            if (maxWidth < choiceWidth) {
                maxWidth = choiceWidth;
            }
        }
        return maxWidth;
    };

    Window_ChoiceList.prototype.numVisibleRows = function () {
        const choices = safeMessageChoices();
        return Math.min(choices.length, this.maxLines());
    };

    Window_ChoiceList.prototype.makeCommandList = function () {
        const choices = safeMessageChoices();
        for (let i = 0; i < choices.length; i++) {
            const line = choices[i];
            this.addCommand(line == null ? "" : String(line), "choice");
        }
    };

    const _Window_ChoiceList_drawItem = Window_ChoiceList.prototype.drawItem;
    Window_ChoiceList.prototype.drawItem = function (index) {
        if (!this.contents) {
            return;
        }
        const raw = this.commandName(index);
        const d = ChoiceRowMZ.parse(raw);
        const rect = this.itemLineRect(index);
        this.resetTextColor();
        this.changePaintOpacity(this.isCommandEnabled(index));
        if (!d.usesLayout) {
            _Window_ChoiceList_drawItem.call(this, index);
            return;
        }
        this.resetFontSettings();
        let x = rect.x;
        const y = rect.y;
        if (d.iconIndex >= 0) {
            this.drawIcon(d.iconIndex, x + 2, y + 2);
            x += ImageManager.iconWidth + 4;
        }
        const suffixW = d.suffix ? this.textWidth(d.suffix) : 0;
        const gap = d.suffix ? 12 : 0;
        const reservedRight = suffixW + gap;
        if (d.body.length > 0) {
            const innerW = Math.max(0, rect.x + rect.width - x - reservedRight);
            const abbrev =
                String(params.shillingAbbrev || "Shillings").trim() ||
                "Shillings";
            const split =
                showShillingPrices &&
                ChoiceRowMZ.splitShillingTail(d.body, abbrev);
            if (split) {
                const wMain = this.drawTextEx(split.main, x, y, innerW);
                const priceChunk = ` ${split.amount} `;
                const pw = this.textWidth(priceChunk);
                this.changeTextColor(shillingHexColor);
                this.drawText(priceChunk, x + wMain, y, pw, "left");
                this.resetTextColor();
            } else {
                this.drawTextEx(d.body, x, y, innerW);
            }
        }
        if (d.suffix) {
            const sx = rect.x + rect.width - suffixW;
            this.drawText(d.suffix, sx, y, suffixW, "left");
        }
    };

    const _Window_ChoiceList_drawItemBackground = Window_ChoiceList.prototype.drawItemBackground;
    Window_ChoiceList.prototype.drawItemBackground = function (index) {
        if (highlightMode === "default") {
            _Window_ChoiceList_drawItemBackground.call(this, index);
        } else if (highlightMode === "glow") {
            if (index === this.index() && this.contentsBack) {
                const rect = this.itemRect(index);
                const w2 = Math.max(1, Math.floor(rect.width / 2));
                this.contentsBack.gradientFillRect(
                    rect.x,
                    rect.y,
                    w2,
                    rect.height,
                    glowOuter,
                    glowInner,
                    false
                );
                this.contentsBack.gradientFillRect(
                    rect.x + w2,
                    rect.y,
                    rect.width - w2,
                    rect.height,
                    glowInner,
                    glowOuter,
                    false
                );
            }
        }
    };

    const _Window_ChoiceList_reselect = Window_ChoiceList.prototype.reselect;
    Window_ChoiceList.prototype.reselect = function () {
        _Window_ChoiceList_reselect.call(this);
        if (highlightMode === "glow" && hideCursorWithGlow) {
            this.cursorVisible = false;
        }
    };

    const _Window_ChoiceList_refreshCursor = Window_ChoiceList.prototype.refreshCursor;
    Window_ChoiceList.prototype.refreshCursor = function () {
        _Window_ChoiceList_refreshCursor.call(this);
        // Never paint here before Window_Command.refresh() runs: during
        // Window_Selectable.initialize, deactivate() -> reselect() -> select(-1)
        // calls refreshCursor while this._list is still undefined (maxItems would crash).
        if (
            highlightMode === "glow" &&
            this.contents &&
            Array.isArray(this._list)
        ) {
            this.paint();
        }
    };

    if (typeof PluginManager.registerCommand === "function") {
        PluginManager.registerCommand(pluginName, "showComponentChoices", function (args) {
            if ($gameMessage.isBusy()) {
                return;
            }
            const positionType = numArg(args.positionType, 2);
            const background = numArg(args.background, 0);
            const choices = [];
            for (let i = 1; i <= 8; i++) {
                const name = String(params[`comp${i}Name`] || "").trim();
                const icon = numArg(params[`comp${i}Icon`], 0);
                const countVar = numArg(params[`comp${i}CountVar`], 0);
                const price = Math.min(
                    MAX_SHILLING_PRICE,
                    Math.max(
                        0,
                        Math.round(numArg(params[`comp${i}PriceShillings`], 0))
                    )
                );
                let label = name || `Row ${i}`;
                if (showShillingPrices) {
                    label += ` ${price} ${shillingAbbrev}`;
                }
                let line = `\\I[${icon}]${label}`;
                if (countVar > 0) {
                    const c = $gameVariables.value(countVar);
                    const n = Number(c);
                    const shown = Number.isFinite(n) ? Math.floor(n) : 0;
                    line += ` [${shown}]`;
                }
                choices.push(line);
            }
            if (showLeaveChoice) {
                const lbl = String(params.leaveLabel || "Leave").trim() || "Leave";
                const li = numArg(params.leaveIcon, -1);
                const leaveLine =
                    li < 0 ? lbl : `\\I[${Math.max(0, Math.floor(li))}]${lbl}`;
                choices.push(leaveLine);
            }
            const nChoices = choices.length;
            let cancelType = numArg(args.cancelType, -2);
            if (cancelType !== -1 && cancelType !== -2) {
                if (cancelType < 0 || cancelType >= nChoices) {
                    cancelType = -2;
                }
            }
            let defaultType = Math.max(0, Math.floor(numArg(args.defaultChoice, 0)));
            if (defaultType >= nChoices) {
                defaultType = 0;
            }
            const leadRaw = params.leadInMessage;
            const leadIn =
                leadRaw === undefined ||
                leadRaw === null ||
                String(leadRaw).trim() === ""
                    ? "\\^"
                    : String(leadRaw);
            $gameMessage.add(leadIn);
            $gameMessage.setChoices(choices.slice(), defaultType, cancelType);
            $gameMessage.setChoiceBackground(background);
            $gameMessage.setChoicePositionType(positionType);
            const ip = this;
            $gameMessage.setChoiceCallback(function (n) {
                ip._branch[ip._indent] = n;
            });
            this.setWaitMode("message");
        });
    }
})();
