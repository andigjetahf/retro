/*:
 * @target MZ
 * @plugindesc Global window theme: tone, solid back, frame, selection highlight.
 * @author Livia Hada
 *
 * @param Window Tone Red
 * @type number
 * @min -255
 * @max 255
 * @default -96
 * @desc Red tone offset for all windows.
 *
 * @param Window Tone Green
 * @type number
 * @min -255
 * @max 255
 * @default -96
 * @desc Green tone offset for all windows.
 *
 * @param Window Tone Blue
 * @type number
 * @min -255
 * @max 255
 * @default -96
 * @desc Blue tone offset for all windows.
 *
 * @param Window Background Opacity
 * @type number
 * @min 0
 * @max 255
 * @default 120
 * @desc 0 fully transparent, 255 fully opaque window background.
 *
 * @param Solid Black Background
 * @type boolean
 * @default true
 * @desc If true, ignores brown Window.png fill and draws transparent black.
 *
 * @param Select Highlight 1
 * @type string
 * @default rgba(255, 255, 255, 0.28)
 * @desc Top gradient color for selected row background.
 *
 * @param Select Highlight 2
 * @type string
 * @default rgba(255, 255, 255, 0.08)
 * @desc Bottom gradient color for selected row background.
 *
 * @param Frame Thickness
 * @type number
 * @min 2
 * @max 24
 * @default 6
 * @desc Window frame border thickness (smaller = thinner).
 *
 * @param Frame White Strength
 * @type number
 * @min 0
 * @max 255
 * @default 255
 * @desc White tint strength applied to window frame.
 *
 * @help
 * This plugin applies a global visual style across windows:
 * - Optional neutral tone; solid back avoids brown default skin tint.
 * - Changes row selection highlight from blue-ish to white-ish.
 *
 * Place below UI/menu plugins for best results.
 */

(() => {
    "use strict";

    const pluginName = "Livia_GlobalWindowTheme";
    const params = PluginManager.parameters(pluginName);

    const toneR = Number(params["Window Tone Red"] || -96);
    const toneG = Number(params["Window Tone Green"] || -96);
    const toneB = Number(params["Window Tone Blue"] || -96);
    const windowBackOpacity = Math.max(
        0,
        Math.min(255, Number(params["Window Background Opacity"] || 120))
    );
    const solidBlackBack = String(params["Solid Black Background"] || "true") === "true";
    const highlight1 = String(params["Select Highlight 1"] || "rgba(255, 255, 255, 0.28)");
    const highlight2 = String(params["Select Highlight 2"] || "rgba(255, 255, 255, 0.08)");
    const frameThickness = Math.max(2, Math.min(24, Number(params["Frame Thickness"] || 6)));
    const frameWhiteStrength = Math.max(
        0,
        Math.min(255, Number(params["Frame White Strength"] || 255))
    );

    const _Window_Base_updateTone = Window_Base.prototype.updateTone;
    Window_Base.prototype.updateTone = function() {
        _Window_Base_updateTone.call(this);
        this.setTone(toneR, toneG, toneB);
    };

    Window_Base.prototype.updateBackOpacity = function() {
        this.backOpacity = windowBackOpacity;
    };

    const _Window_refreshBack = Window.prototype._refreshBack;
    Window.prototype._refreshBack = function() {
        if (!solidBlackBack) {
            _Window_refreshBack.call(this);
            return;
        }
        const m = this._margin;
        const w = Math.max(0, this._width - m * 2);
        const h = Math.max(0, this._height - m * 2);
        const sprite = this._backSprite;
        const tilingSprite = sprite.children[0];
        tilingSprite.visible = false;
        sprite.move(m, m);
        sprite.scale.x = 1;
        sprite.scale.y = 1;
        if (!sprite._liviaSolidBackBmp || sprite._liviaSolidBackBmp.width !== w || sprite._liviaSolidBackBmp.height !== h) {
            if (sprite._liviaSolidBackBmp) {
                sprite._liviaSolidBackBmp.destroy();
            }
            sprite._liviaSolidBackBmp = new Bitmap(w, h);
        }
        const bmp = sprite._liviaSolidBackBmp;
        bmp.clear();
        bmp.fillRect(0, 0, w, h, "#000000");
        sprite.bitmap = bmp;
        sprite.setFrame(0, 0, w, h);
        sprite.setColorTone([0, 0, 0, 0]);
    };

    ColorManager.itemBackColor1 = function() {
        return highlight1;
    };

    ColorManager.itemBackColor2 = function() {
        return highlight2;
    };

    Window.prototype._refreshFrame = function() {
        const drect = { x: 0, y: 0, width: this._width, height: this._height };
        const srect = { x: 96, y: 0, width: 96, height: 96 };
        for (const child of this._frameSprite.children) {
            child.bitmap = this._windowskin;
        }
        this._setRectPartsGeometry(this._frameSprite, srect, drect, frameThickness);
        for (const child of this._frameSprite.children) {
            child.setBlendColor([255, 255, 255, frameWhiteStrength]);
        }
    };
})();
