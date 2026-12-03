/*:
 * @target MZ
 * @plugindesc Auto-opens Item command after battle events (Project3 helper).
 * @author Livia Hada
 *
 * @param Auto Open Mode
 * @type select
 * @option Only After Troop Event
 * @value afterEvent
 * @option Always
 * @value always
 * @option Off
 * @value off
 * @default afterEvent
 * @desc Controls when actor command should jump directly to Item.
 *
 * @command ArmOnceAfterEvent
 * @text Arm Once (Event Style)
 * @desc Forces next actor command phase to open Item once.
 *
 * @command SetMode
 * @text Set Auto Mode
 * @desc Changes behavior at runtime.
 *
 * @arg mode
 * @type select
 * @option Only After Troop Event
 * @value afterEvent
 * @option Always
 * @value always
 * @option Off
 * @value off
 * @default afterEvent
 *
 * @help
 * Darc_BattleEventAutoItem.js
 *
 * What it does:
 * - When actor command input starts, this plugin can immediately open the Item
 *   window instead of waiting for manual command selection.
 *
 * Modes:
 * - Only After Troop Event: auto-opens Item only after a troop battle event
 *   page starts running.
 * - Always: auto-opens Item every time actor command selection starts.
 *
 * Notes:
 * - If an actor has no Item command (or it's disabled), normal behavior is used.
 * - Place this plugin below command-list plugins that modify actor commands.
 * - Plugin Commands now appear in Event Commands > Plugin Command.
 */

(() => {
    "use strict";

    const pluginName = "Darc_BattleEventAutoItem";
    const params = PluginManager.parameters(pluginName);
    const defaultMode = String(params["Auto Open Mode"] || "afterEvent");
    let mode = defaultMode;

    const markEventFlag = () => {
        if ($gameTemp) {
            $gameTemp._darcAutoItemFromBattleEvent = true;
        }
    };

    const shouldAutoOpen = () => {
        if (mode === "off") {
            return false;
        }
        if (mode === "always") {
            return true;
        }
        return !!($gameTemp && $gameTemp._darcAutoItemFromBattleEvent);
    };

    const clearAutoOpenFlag = () => {
        if ($gameTemp) {
            $gameTemp._darcAutoItemFromBattleEvent = false;
        }
    };

    const _Game_Troop_setupBattleEvent = Game_Troop.prototype.setupBattleEvent;
    Game_Troop.prototype.setupBattleEvent = function() {
        const wasRunning = this._interpreter.isRunning();
        _Game_Troop_setupBattleEvent.call(this);
        const startedRunning = !wasRunning && this._interpreter.isRunning();
        if (startedRunning && mode === "afterEvent") {
            markEventFlag();
        }
    };

    PluginManager.registerCommand(pluginName, "ArmOnceAfterEvent", () => {
        markEventFlag();
    });

    PluginManager.registerCommand(pluginName, "SetMode", args => {
        const nextMode = String(args.mode || defaultMode);
        if (nextMode === "afterEvent" || nextMode === "always" || nextMode === "off") {
            mode = nextMode;
            if (mode !== "afterEvent") {
                clearAutoOpenFlag();
            }
        }
    });

    const _Scene_Battle_startActorCommandSelection =
        Scene_Battle.prototype.startActorCommandSelection;
    Scene_Battle.prototype.startActorCommandSelection = function() {
        _Scene_Battle_startActorCommandSelection.call(this);

        if (!shouldAutoOpen()) {
            return;
        }
        clearAutoOpenFlag();

        const index = this._actorCommandWindow.findSymbol("item");
        if (index < 0 || !this._actorCommandWindow.isCommandEnabled(index)) {
            return;
        }

        this._actorCommandWindow.select(index);
        this.commandItem();
    };
})();
