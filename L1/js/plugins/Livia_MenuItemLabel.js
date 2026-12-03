/*:
 * @target MZ
 * @plugindesc Renames main menu Item command label only.
 * @author Livia Hada
 *
 * @param Menu Item Label
 * @type text
 * @default Items
 * @desc Label shown in the main menu for the item command.
 *
 * @help
 * Keeps item-related labels elsewhere unchanged (item scene tabs, battle, etc).
 */

(() => {
    "use strict";

    const pluginName = "Livia_MenuItemLabel";
    const params = PluginManager.parameters(pluginName);
    const menuItemLabel = String(params["Menu Item Label"] || "Items");

    const _Window_MenuCommand_makeCommandList =
        Window_MenuCommand.prototype.makeCommandList;
    Window_MenuCommand.prototype.makeCommandList = function() {
        _Window_MenuCommand_makeCommandList.call(this);
        const itemCommand = this._list.find(cmd => cmd.symbol === "item");
        if (itemCommand) {
            itemCommand.name = menuItemLabel;
        }
    };
})();
