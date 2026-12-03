/*:
 * @target MZ
 * @plugindesc Global UI font face and size for all window text.
 * @author Livia Hada
 *
 * @param Font Face
 * @type text
 * @default Georgia
 * @desc CSS font family name (must be installed or loaded as a web font).
 *
 * @param Font Size
 * @type number
 * @min 12
 * @max 72
 * @default 26
 * @desc Base font size for window contents.
 *
 * @help
 * Overrides Game_System main font face and size used by Window_Base.
 * Place above plugins that also change fonts if you want this to win;
 * place below if another plugin should override.
 */

(() => {
    "use strict";

    const pluginName = "Livia_GlobalFont";
    const params = PluginManager.parameters(pluginName);
    const fontFace = String(params["Font Face"] || "Georgia");
    const fontSize = Number(params["Font Size"] || 26);

    Game_System.prototype.mainFontFace = function() {
        return `${fontFace}, rmmz-mainfont, ${$dataSystem.advanced.fallbackFonts}`;
    };

    Game_System.prototype.mainFontSize = function() {
        return fontSize;
    };
})();
