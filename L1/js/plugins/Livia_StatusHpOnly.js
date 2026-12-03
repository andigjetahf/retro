/*:
 * @target MZ
 * @plugindesc Hides Lv/MP on status strips, optional battle MP, white HP gauge.
 * @author Livia Hada
 *
 * @param Show MP on battle status
 * @type boolean
 * @default false
 * @desc If true, party battle window still shows MP/TP. If false, HP only everywhere.
 *
 * @param HP label uses white
 * @type boolean
 * @default true
 * @desc Uses white for the HP gauge label text (was dark system color).
 *
 * @param HP gauge color 1
 * @type string
 * @default #ffffff
 * @desc Left/top color of the HP fill gradient.
 *
 * @param HP gauge color 2
 * @type string
 * @default #d0d0d0
 * @desc Right/bottom color of the HP fill gradient.
 *
 * @param Gauge track color
 * @type string
 * @default rgba(255,255,255,0.18)
 * @desc Background bar behind the HP fill (all gauge types use this).
 *
 * @help
 * - Menu / skill status: removes level row and MP/TP gauge rows; HP only.
 * - Full Status scene: removes level row and MP/TP gauges from the left block.
 * - Battle: set "Show MP on battle status" to keep MP/TP there if you want.
 */

(() => {
    "use strict";

    const pluginName = "Livia_StatusHpOnly";
    const params = PluginManager.parameters(pluginName);
    const showMpBattle = String(params["Show MP on battle status"] || "false") === "true";
    const whiteHpLabel = String(params["HP label uses white"] || "true") === "true";
    const hpC1 = String(params["HP gauge color 1"] || "#ffffff");
    const hpC2 = String(params["HP gauge color 2"] || "#d0d0d0");
    const trackColor = String(params["Gauge track color"] || "rgba(255,255,255,0.18)");

    const _placeBasicGauges = Window_StatusBase.prototype.placeBasicGauges;
    Window_StatusBase.prototype.placeBasicGauges = function(actor, x, y) {
        if (showMpBattle && this instanceof Window_BattleStatus) {
            _placeBasicGauges.call(this, actor, x, y);
            return;
        }
        this.placeGauge(actor, "hp", x, y);
    };

    Window_StatusBase.prototype.drawActorSimpleStatus = function(actor, x, y) {
        const lineHeight = this.lineHeight();
        const x2 = x + 180;
        this.drawActorName(actor, x, y);
        this.drawActorIcons(actor, x, y + lineHeight * 1);
        this.drawActorClass(actor, x2, y);
        this.placeBasicGauges(actor, x2, y + lineHeight);
    };

    Window_Status.prototype.drawBasicInfo = function(x, y) {
        const lineHeight = this.lineHeight();
        this.drawActorIcons(this._actor, x, y + lineHeight * 0);
        this.placeBasicGauges(this._actor, x, y + lineHeight * 1);
    };

    ColorManager.hpGaugeColor1 = function() {
        return hpC1;
    };

    ColorManager.hpGaugeColor2 = function() {
        return hpC2;
    };

    ColorManager.gaugeBackColor = function() {
        return trackColor;
    };

    if (whiteHpLabel) {
        const _Sprite_Gauge_labelColor = Sprite_Gauge.prototype.labelColor;
        Sprite_Gauge.prototype.labelColor = function() {
            if (this._statusType === "hp") {
                return "#ffffff";
            }
            return _Sprite_Gauge_labelColor.call(this);
        };
    }
})();
