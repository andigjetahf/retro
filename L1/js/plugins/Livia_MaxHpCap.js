/*:
 * @target MZ
 * @plugindesc Caps Max HP (MHP) to a fixed value.
 * @author Livia Hada
 *
 * @param Max HP Cap
 * @type number
 * @min 1
 * @max 9999
 * @default 100
 * @desc Maximum allowed MHP value.
 *
 * @help
 * Enforces a hard cap on parameter 0 (Max HP / MHP).
 * Applies to actors and enemies.
 * Also clamps existing current HP down to the cap.
 */

(() => {
    "use strict";

    const pluginName = "Livia_MaxHpCap";
    const params = PluginManager.parameters(pluginName);
    const maxHpCap = Math.max(1, Number(params["Max HP Cap"] || 100));

    const _Game_BattlerBase_paramMax = Game_BattlerBase.prototype.paramMax;
    Game_BattlerBase.prototype.paramMax = function(paramId) {
        if (paramId === 0) {
            return maxHpCap;
        }
        return _Game_BattlerBase_paramMax.call(this, paramId);
    };

    const _Game_BattlerBase_refresh = Game_BattlerBase.prototype.refresh;
    Game_BattlerBase.prototype.refresh = function() {
        _Game_BattlerBase_refresh.call(this);
        if (this._hp > maxHpCap) {
            this._hp = maxHpCap;
        }
    };

    const _Game_BattlerBase_setHp = Game_BattlerBase.prototype.setHp;
    Game_BattlerBase.prototype.setHp = function(hp) {
        _Game_BattlerBase_setHp.call(this, Math.min(hp, maxHpCap));
    };

    const _DataManager_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        _DataManager_extractSaveContents.call(this, contents);
        if ($gameParty) {
            for (const actor of $gameParty.members()) {
                actor.refresh();
            }
        }
    };
})();
