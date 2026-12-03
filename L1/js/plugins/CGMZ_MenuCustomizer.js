/*:
 * @author Casper Gaming
 * @url https://www.caspergaming.com/plugins/cgmz/menucustomizer/
 * @target MZ
 * @base CGMZ_Core
 * @orderAfter CGMZ_Core
 * @plugindesc Change menu windows and their contents
 * @help
 * ============================================================================
 * For terms and conditions using this plugin in your game please visit:
 * https://www.caspergaming.com/terms-of-use/
 * ============================================================================
 * Become a Patron to get access to beta/alpha plugins plus other goodies!
 * https://www.patreon.com/CasperGamingRPGM
 * ============================================================================
 * Version: Alpha R4
 * ----------------------------------------------------------------------------
 * Compatibility: Only tested with my CGMZ plugins.
 * Made for RPG Maker MZ 1.9.0
 * ----------------------------------------------------------------------------
 * Description: Allows you to change where the default menu windows display,
 * how their contents display, and add some custom windows.
 * ----------------------------------------------------------------------------
 * Documentation:
 * ----------------------------Alpha Notes-------------------------------------
 * Planned features to be added:
 * 1) Ability to add custom windows besides the 3 default windows
 * 2) More control over the data that appears in the actor window
 * 3) Integration with other CGMZ plugins to add custom CGMZ-specific windows
 *
 * Want additional features not already present/listed above? Make suggestions
 * on the Patreon Post or in my discord under the #suggestions channel!
 * https://discord.gg/Gbx7JXP
 * ---------------------------Positioning--------------------------------------
 * Positioning for most elements can either be absolute (you provide an exact
 * pixel amount for that positional value) or percentage based. Percentages
 * will be based on the UI area height for height and y, or width for width
 * and x.
 *
 * There are also some special positional types for certain elements.
 * The X positional element can be set to Right Edge, which will cause it to
 * appear as far to the right edge of the screen as possible without overflow
 *
 * The Y positional element can be set to Bottom Edge, which will cause it to
 * appear as far to the bottom edge of the screen as possible without overflow
 *
 * For the Height element, you can also create windows that will fit a certain
 * amount of text lines in them. This can make it hard to calculate absolute
 * values for aspects of the window you may want to be based on this height.
 * By default, these values will be used for a window of the following lines
 * tall:
 * 1 line = 68px
 * 2 lines = 112px
 * 3 lines = 156px
 * If you do not observe these values, some other plugin has changed how this
 * is calculated. You will need to ask that plugin author what values to
 * expect.
 *
 * It is also common to need to know the Y value most windows start at if the
 * touch UI buttons need room to display. This value is 60 by default.
 *
 * A custom formula for positioning can also be used. If a custom formula
 * exists, other position settings will be ignored.
 *
 * Custom formulas are JavaScript code you can write, which will be executed
 * in the context of Scene_Menu. Your custom formula should return a Rectangle
 * object. If it does not return a Rectangle object, your game will crash.
 * A sample custom formula which would re-create the default gold window 
 * positioning would be:
 * const ww = this.mainCommandWidth();
 * const wh = this.calcWindowHeight(1, true);
 * const wx = this.isRightInputMode() ? Graphics.boxWidth - ww : 0;
 * const wy = this.mainAreaBottom() - wh;
 * return new Rectangle(wx, wy, ww, wh);
 *
 * You can find Casper Gaming's unofficial documentation for Scene_Menu here:
 * https://www.caspergaming.com/documentation/mz/Scene_Menu.html
 * ---------------------Actor Window Display Type------------------------------
 * This parameter allows you to choose how your actor window has its info
 * displayed. There are 3 hard-coded layouts and 1 customizable layout:
 *
 * Horizontal
 * The original layout, fits well with a window with 1 column. Ignores most
 * custom settings for the actor window.
 * 
 * Square
 * A layout that fits well with a window that has 2 cols, 2 rows. Ignores most
 * custom settings for the actor window.
 * 
 * Vertical
 * A layout that fits well with a window that only has 1 row. Ignores most
 * custom settings for the actor window.
 * 
 * Custom
 * This layout uses the additional Actor Window Display parameters to display
 * various pieces of info in certain locations. It requires a lot of additional
 * setup, but should allow you to almost completely control every piece of data
 * drawn in the window for each actor.
 * --------------------------Hiding Windows------------------------------------
 * You should proceed with caution when hiding certain windows. Hiding the gold
 * window is most likely not going to have any consequences. Hiding the actor
 * window will break any menu commands that require actor selection. Hiding the
 * command window will not allow the player to select any commands. The option
 * to hide these windows is provided in the rare case you may need them, for
 * example if you are using a plugin that replaces those windows' functionality
 * with its own custom windows. Unless you know what you are doing, please do
 * not hide the actor or command windows.
 * ----------------------Gold Window Settings----------------------------------
 * The gold window is shown in more places than just the menu. The settings for
 * the gold window available in this plugin only affect the gold window when it
 * appears in the menu scene, it will not affect the gold window anywhere else.
 * ---------------------------Integrations-------------------------------------
 * [CGMZ] Scene Backgrounds
 * Use this plugin to customize the background image in the menu. It focusing
 * on background images means it can offer a lot more options than other [CGMZ]
 * plugins can, including scrolling backgrounds.
 *
 * [CGMZ] Controls Window
 * Show the player keyboard or gamepad controls in the scene, based on the 
 * player's last input. The controls window is completely customizable to fit
 * in to any scene.
 *
 * [CGMZ] Window Backgrounds
 * Add a background image to any window, including scrolling animated parallax
 * images. This integration allows a no-code way to add a background to the
 * windows in the menu scene.
 *
 * [CGMZ] Window Settings
 * Control any window's tone, skin, style, and more. With the integration, you
 * can now control these window settings for the menu windows without needing
 * to know any js.
 * --------------------------Compatibility-------------------------------------
 * Sometimes, other plugins may add their own windows to the menu. This plugin
 * will not allow you to customize those third-party windows. It is the other
 * plugin's responsibility to allow you to customize its windows.
 *
 * If using [CGMZ] Menu Command Window, the Command Window Alignment setting 
 * may use the Menu Command Window's setting for that depending on Plugin
 * Manager order.
 * -------------------------Plugin Commands------------------------------------
 * This plugin does not have any plugin commands.
 * ---------------------------Saved Games--------------------------------------
 * This plugin partially supports saved games.
 * ✓ You should be able to add this plugin to a saved game
 * ✓ You can modify plugin parameters and have changes reflect in saved games
 * ✓ You can remove this plugin with no issue to save data
 * -----------------------------Filename---------------------------------------
 * The filename for this plugin MUST remain CGMZ_MenuCustomizer.js
 * This is what it comes as when downloaded. The filename is used to load
 * parameters and execute plugin commands. If you change it, things will begin
 * behaving incorrectly and your game will probably crash. Please do not
 * rename the js file.
 * -------------------------Latest Version-------------------------------------
 * Hi all, this latest version added some integrations with [CGMZ] plugins.
 * You can now customize windowskin, tone, style, etc. via [CGMZ] Window
 * Settings. You can also add background images to your windows with [CGMZ]
 * Window Backgrounds.
 *
 * This update also adds animated walk and battle sprites to your menu. Now
 * you can show the animated walking or battle sprite for each actor. This is
 * set up via a simple display item in the Actor Window Display Info parameter,
 * but due to how variable those sprites can be there are also additional
 * configuration options. These include an x and y offset for the sprites, the
 * sprite height, and for the battle sprite, which motion it uses.
 *
 * Version Alpha R4
 * - Added animated walk sprite option for actors
 * - Added animated battle sprite option for actors
 * - Added [CGMZ] Window Settings integration
 * - Added [CGMZ] Window Backgrounds integration
 *
 * @param Command Window Options
 *
 * @param Command Window Display
 * @parent Command Window Options
 * @type boolean
 * @desc Whether the default command window displays. See documentation, turning this off could cause issues.
 * @default true
 *
 * @param Command Window Custom Position
 * @parent Command Window Options
 * @type boolean
 * @desc Whether to use a custom command window position
 * @default true
 *
 * @param Command Window Position
 * @parent Command Window Options
 * @type struct<Position>
 * @desc The position of the command window
 * @default {"X Type":"Percentage","X":"0","Y Type":"Percentage","Y":"0","Width Type":"Percentage","Width":"0","Height Type":"Percentage","Height":"0","Custom Formula":"const ww = this.mainCommandWidth();\nconst wh = this.mainAreaHeight() - this.goldWindowRect().height;\nconst wx = this.isRightInputMode() ? Graphics.boxWidth - ww : 0;\nconst wy = this.mainAreaTop();\nreturn new Rectangle(wx, wy, ww, wh);"}
 *
 * @param Command Window Columns
 * @parent Command Window Options
 * @type number
 * @desc Number of columns to show in the menu command window
 * @default 1
 *
 * @param Command Window Column Spacing
 * @parent Command Window Options
 * @type number
 * @min 0
 * @desc Amount of blank space between each column
 * @default 8
 *
 * @param Command Window Row Spacing
 * @parent Command Window Options
 * @type number
 * @min 0
 * @desc Amount of blank space between each row
 * @default 4
 *
 * @param Command Window Alignment
 * @parent Command Window Options
 * @type select
 * @option left
 * @value left
 * @option center
 * @value center
 * @option right
 * @value right
 * @default center
 * @desc The alignment of the text in the command window
 *
 * @param Gold Window Options
 *
 * @param Gold Window Display
 * @parent Gold Window Options
 * @type boolean
 * @desc Whether the default gold window displays
 * @default true
 *
 * @param Gold Window Custom Position
 * @parent Gold Window Options
 * @type boolean
 * @desc Whether to use a custom gold window position
 * @default true
 *
 * @param Gold Window Position
 * @parent Gold Window Options
 * @type struct<Position>
 * @desc The position of the gold window
 * @default {"X Type":"Right Edge","X":"0","Y Type":"Bottom Edge","Y":"0","Width Type":"Absolute","Width":"240","Height Type":"Line Count","Height":"1","Custom Formula":""}
 *
 * @param Gold Window Display Info
 * @parent Gold Window Options
 * @type select[]
 * @option Gold
 * @option Playtime
 * @option Location
 * @option Variable
 * @desc Info and order to display it in the gold window
 * @default ["Gold"]
 *
 * @param Actor Window Options
 *
 * @param Actor Window Display
 * @parent Actor Window Options
 * @type boolean
 * @desc Whether the default actor window displays. See documentation, turning this off could cause issues.
 * @default true
 *
 * @param Actor Window Default Info
 * @parent Actor Window Options
 * @type boolean
 * @desc This will draw the default actor window info, use this if you have another plugin that modifies this window info.
 * @default false
 *
 * @param Actor Window Columns
 * @parent Actor Window Options
 * @type number
 * @min 1
 * @desc Amount of columns to show in the actor window.
 * @default 1
 *
 * @param Actor Window Column Spacing
 * @parent Actor Window Options
 * @type number
 * @min 0
 * @desc Amount of blank space between each column
 * @default 8
 *
 * @param Actor Window Rows
 * @parent Actor Window Options
 * @type number
 * @min 1
 * @desc Amount of rows to show in the actor window.
 * @default 4
 *
 * @param Actor Window Row Spacing
 * @parent Actor Window Options
 * @type number
 * @min 0
 * @desc Amount of blank space between each row
 * @default 4
 *
 * @param Actor Window Item Padding
 * @parent Actor Window Options
 * @type number
 * @min -1
 * @desc Amount of padding on the actor frames, use -1 for game default
 * @default -1
 *
 * @param Actor Window Display Type
 * @parent Actor Window Options
 * @type select
 * @option horizontal
 * @option square
 * @option vertical
 * @option custom
 * @desc How to draw actor status on the window
 * @default horizontal
 *
 * @param Actor Window Display Columns
 * @parent Actor Window Options
 * @type struct<ActorDisplayColumnInfo>[]
 * @default []
 * @desc Column and its starting x value
 *
 * @param Actor Window Display Info
 * @parent Actor Window Options
 * @type select[]
 * @option Face
 * @option Walk Sprite
 * @option Battle Sprite
 * @option Name
 * @option Level
 * @option Icons
 * @option Class
 * @option HP
 * @option MP
 * @option TP
 * @option Next Column
 * @option Blank Line
 * @option Custom Space
 * @default []
 * @desc Info to display and order to display the info in for the Actor Display Window
 *
 * @param Actor Image Settings
 * @parent Actor Window Options
 *
 * @param Center Actor Image Horizontal
 * @parent Actor Image Settings
 * @type boolean
 * @desc When drawing custom actor info, horizontally center the actor image?
 * @default false
 *
 * @param Center Actor Image Vertical
 * @parent Actor Image Settings
 * @type boolean
 * @desc When drawing custom actor info, vertically center the actor image?
 * @default false
 *
 * @param Walk Sprite Height
 * @parent Actor Image Settings
 * @type number
 * @desc The amount of vertical space to give to walk sprites. Note that this does not need to be the sprite height, and should include any padding you want to have.
 * @default 144
 *
 * @param Walk Sprite X Offset
 * @parent Actor Image Settings
 * @type number
 * @desc The amount to add to the x coordinate of the walk sprite
 * @min -9999
 * @default 48
 *
 * @param Walk Sprite Y Offset
 * @parent Actor Image Settings
 * @type number
 * @desc The amount to add to the y coordinate of the walk sprite
 * @min -9999
 * @default 48
 *
 * @param Battle Sprite Height
 * @parent Actor Image Settings
 * @type number
 * @desc The amount of vertical space to give to battle sprites. Note that this does not need to be the sprite height, and should include any padding you want to have.
 * @default 144
 *
 * @param Battle Sprite X Offset
 * @parent Actor Image Settings
 * @type number
 * @desc The amount to add to the x coordinate of the battle sprite
 * @min -9999
 * @default 48
 *
 * @param Battle Sprite Y Offset
 * @parent Actor Image Settings
 * @type number
 * @desc The amount to add to the y coordinate of the battle sprite
 * @min -9999
 * @default 48
 *
 * @param Battle Sprite Motion
 * @parent Actor Image Settings
 * @type number
 * @desc The motion of the battle sprite.
 * @default 13
 *
 * @param Actor Window Custom Space
 * @parent Actor Window Options
 * @type number
 * @desc Pixel amount to increase the y value by when drawing a Custom Space
 * @default 0
 *
 * @param Actor Window Custom Position
 * @parent Actor Window Options
 * @type boolean
 * @desc Whether to use a custom actor window position
 * @default true
 *
 * @param Actor Window Position
 * @parent Actor Window Options
 * @type struct<Position>
 * @desc The position of the actor window
 * @default {"X Type":"Percentage","X":"0","Y Type":"Absolute","Y":"60","Width Type":"Absolute","Width":"568","Height Type":"Absolute","Height":"556","Custom Formula":""}
 *
 * @param Custom Actor Info
 * @parent Actor Window Options
 * @type struct<ActorInfo>[]
 * @desc Custom info to associate with each actor
 * @default []
 *
 * @param Text Settings
 *
 * @param Gold Window Label Color
 * @parent Text Settings
 * @type color
 * @default 1
 * @desc The color to use for labels in the gold window
 *
 * @param Gold Window Variable
 * @parent Text Settings
 * @type variable
 * @default 0
 * @desc The variable to display the value of in the gold window
 *
 * @param Playtime Text
 * @parent Text Settings
 * @desc The text to show for the playtime label
 * @default Time:
 *
 * @param Location Text
 * @parent Text Settings
 * @desc The text to show for the location label
 * @default Area:
 *
 * @param Variable Text
 * @parent Text Settings
 * @desc The text to show for the variable label
 * @default Chapter:
 *
 * @param Misc Settings
 *
 * @param Report Actor Rect
 * @parent Misc Settings
 * @type boolean
 * @desc Report actor window rect size for each actor
 * @default false
 *
 * @param Integrations
 *
 * @param Scene Background
 * @parent Integrations
 * @desc [CGMZ] Scene Backgrounds preset id to use for the background image
 *
 * @param Controls Window
 * @parent Integrations
 * @desc [CGMZ] Controls Window preset id to use for the controls window
 *
 * @param Command Window Settings
 * @parent Integrations
 * @desc [CGMZ] Window Settings preset id to use for the command window
 *
 * @param Actor Window Settings
 * @parent Integrations
 * @desc [CGMZ] Window Settings preset id to use for the actor window
 *
 * @param Gold Window Settings
 * @parent Integrations
 * @desc [CGMZ] Window Settings preset id to use for the gold window
 *
 * @param Command Window Background
 * @parent Integrations
 * @desc [CGMZ] Window Backgrounds preset id to use for the command window
 *
 * @param Actor Window Background
 * @parent Integrations
 * @desc [CGMZ] Window Backgrounds preset id to use for the actor window
 *
 * @param Gold Window Background
 * @parent Integrations
 * @desc [CGMZ] Window Backgrounds preset id to use for the gold window
*/
/*~struct~Position:
 * @param X Type
 * @type select
 * @option Absolute
 * @option Percentage
 * @option Right Edge
 * @default Percentage
 * @desc Whether the x value is absolute or a percent of the screen width. If Right Edge, will disregard X value
 *
 * @param X
 * @type number
 * @default 0
 * @desc The value to use for the window X coordinate
 *
 * @param Y Type
 * @type select
 * @option Absolute
 * @option Percentage
 * @option Bottom Edge
 * @default Percentage
 * @desc Whether the y value is absolute or a percent of the screen height. If Bottom Edge, will disregard Y value.
 *
 * @param Y
 * @type number
 * @default 0
 * @desc The value to use for the window Y coordinate
 *
 * @param Width Type
 * @type select
 * @option Absolute
 * @option Percentage
 * @default Percentage
 * @desc Whether the width value is absolute or a percent of the screen width.
 *
 * @param Width
 * @type number
 * @default 0
 * @desc The value to use for the window width
 *
 * @param Height Type
 * @type select
 * @option Absolute
 * @option Percentage
 * @option Line Count
 * @option Small Line Count
 * @default Percentage
 * @desc Whether the height value is absolute, a percent of the screen height, or fit to an amount of text lines
 *
 * @param Height
 * @type number
 * @default 0
 * @desc The value to use for the window height
 *
 * @param Custom Formula
 * @type multiline_string
 * @desc Create your own rectangle object to use for the window
*/
/*~struct~ActorInfo:
 * @param Actor
 * @type actor
 * @default 0
 * @desc The actor to associate these parameters with
 *
 * @param Background Image
 * @type file
 * @dir img
 * @desc Image to use as the background image for the actor
 *
 * @param Back Img X
 * @type number
 * @default 0
 * @desc The x coordinate to start taking from the Background Image (if set)
 *
 * @param Back Img Y
 * @type number
 * @default 0
 * @desc The y coordinate to start taking from the Background Image (if set)
*/
/*~struct~ActorDisplayColumnInfo:
 * @param X
 * @type number
 * @default 0
 * @desc The x value to use for the column
 *
 * @param Width
 * @type number
 * @min -1
 * @default -1
 * @desc The width value to use for the column. If -1, will be the entire remaining window width
 *
 * @param X Type
 * @type select
 * @option absolute
 * @option percent
 * @default absolute
 * @desc The type of value X is, absolute in pixels or percent as a percentage of window width
 *
 * @param Width Type
 * @type select
 * @option absolute
 * @option percent
 * @default absolute
 * @desc The type of value the width is, absolute in pixels or percent as a percentage of window width
*/
Imported.CGMZ_MenuCustomizer = true;
CGMZ.Versions["Menu Customizer"] = "Alpha R4";
CGMZ.MenuCustomizer = {};
CGMZ.MenuCustomizer.parameters = PluginManager.parameters('CGMZ_MenuCustomizer');
CGMZ.MenuCustomizer.CommandWindowAlignment = CGMZ.MenuCustomizer.parameters["Command Window Alignment"];
CGMZ.MenuCustomizer.SceneBackground = CGMZ.MenuCustomizer.parameters["Scene Background"];
CGMZ.MenuCustomizer.ControlsWindow = CGMZ.MenuCustomizer.parameters["Controls Window"];
CGMZ.MenuCustomizer.ActorWindowDisplayType = CGMZ.MenuCustomizer.parameters["Actor Window Display Type"];
CGMZ.MenuCustomizer.CommandWindowSettings = CGMZ.MenuCustomizer.parameters["Command Window Settings"];
CGMZ.MenuCustomizer.ActorWindowSettings = CGMZ.MenuCustomizer.parameters["Actor Window Settings"];
CGMZ.MenuCustomizer.GoldWindowSettings = CGMZ.MenuCustomizer.parameters["Gold Window Settings"];
CGMZ.MenuCustomizer.CommandWindowBackground = CGMZ.MenuCustomizer.parameters["Command Window Background"];
CGMZ.MenuCustomizer.ActorWindowBackground = CGMZ.MenuCustomizer.parameters["Actor Window Background"];
CGMZ.MenuCustomizer.GoldWindowBackground = CGMZ.MenuCustomizer.parameters["Gold Window Background"];
CGMZ.MenuCustomizer.PlaytimeText = CGMZ.MenuCustomizer.parameters["Playtime Text"];
CGMZ.MenuCustomizer.LocationText = CGMZ.MenuCustomizer.parameters["Location Text"];
CGMZ.MenuCustomizer.VariableText = CGMZ.MenuCustomizer.parameters["Variable Text"];
CGMZ.MenuCustomizer.CommandWindowColumns = Number(CGMZ.MenuCustomizer.parameters["Command Window Columns"]);
CGMZ.MenuCustomizer.ActorWindowColumns = Number(CGMZ.MenuCustomizer.parameters["Actor Window Columns"]);
CGMZ.MenuCustomizer.ActorWindowRows = Number(CGMZ.MenuCustomizer.parameters["Actor Window Rows"]);
CGMZ.MenuCustomizer.ActorWindowColumnSpacing = Number(CGMZ.MenuCustomizer.parameters["Actor Window Column Spacing"]);
CGMZ.MenuCustomizer.ActorWindowRowSpacing = Number(CGMZ.MenuCustomizer.parameters["Actor Window Row Spacing"]);
CGMZ.MenuCustomizer.CommandWindowColumnSpacing = Number(CGMZ.MenuCustomizer.parameters["Command Window Column Spacing"]);
CGMZ.MenuCustomizer.CommandWindowRowSpacing = Number(CGMZ.MenuCustomizer.parameters["Command Window Row Spacing"]);
CGMZ.MenuCustomizer.ActorWindowCustomSpace = Number(CGMZ.MenuCustomizer.parameters["Actor Window Custom Space"]);
CGMZ.MenuCustomizer.ActorWindowItemPadding = Number(CGMZ.MenuCustomizer.parameters["Actor Window Item Padding"]);
CGMZ.MenuCustomizer.GoldWindowLabelColor = Number(CGMZ.MenuCustomizer.parameters["Gold Window Label Color"]);
CGMZ.MenuCustomizer.GoldWindowVariable = Number(CGMZ.MenuCustomizer.parameters["Gold Window Variable"]);
CGMZ.MenuCustomizer.WalkSpriteHeight = Number(CGMZ.MenuCustomizer.parameters["Walk Sprite Height"]);
CGMZ.MenuCustomizer.WalkSpriteXOffset = Number(CGMZ.MenuCustomizer.parameters["Walk Sprite X Offset"]);
CGMZ.MenuCustomizer.WalkSpriteYOffset = Number(CGMZ.MenuCustomizer.parameters["Walk Sprite Y Offset"]);
CGMZ.MenuCustomizer.BattleSpriteHeight = Number(CGMZ.MenuCustomizer.parameters["Battle Sprite Height"]);
CGMZ.MenuCustomizer.BattleSpriteXOffset = Number(CGMZ.MenuCustomizer.parameters["Battle Sprite X Offset"]);
CGMZ.MenuCustomizer.BattleSpriteYOffset = Number(CGMZ.MenuCustomizer.parameters["Battle Sprite Y Offset"]);
CGMZ.MenuCustomizer.BattleSpriteMotion = Number(CGMZ.MenuCustomizer.parameters["Battle Sprite Motion"]);
CGMZ.MenuCustomizer.GoldWindowDisplay = (CGMZ.MenuCustomizer.parameters["Gold Window Display"] === 'true');
CGMZ.MenuCustomizer.ActorWindowDisplay = (CGMZ.MenuCustomizer.parameters["Actor Window Display"] === 'true');
CGMZ.MenuCustomizer.CommandWindowDisplay = (CGMZ.MenuCustomizer.parameters["Command Window Display"] === 'true');
CGMZ.MenuCustomizer.GoldWindowCustomPosition = (CGMZ.MenuCustomizer.parameters["Gold Window Custom Position"] === 'true');
CGMZ.MenuCustomizer.ActorWindowCustomPosition = (CGMZ.MenuCustomizer.parameters["Actor Window Custom Position"] === 'true');
CGMZ.MenuCustomizer.CommandWindowCustomPosition = (CGMZ.MenuCustomizer.parameters["Command Window Custom Position"] === 'true');
CGMZ.MenuCustomizer.ActorWindowDefaultInfo = (CGMZ.MenuCustomizer.parameters["Actor Window Default Info"] === 'true');
CGMZ.MenuCustomizer.ReportActorRect = (CGMZ.MenuCustomizer.parameters["Report Actor Rect"] === 'true');
CGMZ.MenuCustomizer.CenterActorImageHorizontal = (CGMZ.MenuCustomizer.parameters["Center Actor Image Horizontal"] === 'true');
CGMZ.MenuCustomizer.CenterActorImageVertical = (CGMZ.MenuCustomizer.parameters["Center Actor Image Vertical"] === 'true');
CGMZ.MenuCustomizer.GoldWindowPosition = CGMZ_Utils.parseJSON(CGMZ.MenuCustomizer.parameters["Gold Window Position"], null, "[CGMZ] Menu Customizer", "Your Gold Window Position parameter was invalid and could not be read.");
CGMZ.MenuCustomizer.ActorWindowPosition = CGMZ_Utils.parseJSON(CGMZ.MenuCustomizer.parameters["Actor Window Position"], null, "[CGMZ] Menu Customizer", "Your Actor Window Position parameter was invalid and could not be read.");
CGMZ.MenuCustomizer.CommandWindowPosition = CGMZ_Utils.parseJSON(CGMZ.MenuCustomizer.parameters["Command Window Position"], null, "[CGMZ] Menu Customizer", "Your Command Window Position parameter was invalid and could not be read.");
CGMZ.MenuCustomizer.ActorWindowDisplayInfo = CGMZ_Utils.parseJSON(CGMZ.MenuCustomizer.parameters["Actor Window Display Info"], [], "[CGMZ] Menu Customizer", "Your Actor Window Display Info parameter was invalid and could not be read.");
CGMZ.MenuCustomizer.GoldWindowDisplayInfo = CGMZ_Utils.parseJSON(CGMZ.MenuCustomizer.parameters["Gold Window Display Info"], [], "[CGMZ] Menu Customizer", "Your Gold Window Display Info parameter was invalid and could not be read.");
CGMZ.MenuCustomizer.ActorDisplayColumnInfo = CGMZ_Utils.parseJSON(CGMZ.MenuCustomizer.parameters["Actor Window Display Columns"], [], "[CGMZ] Menu Customizer", "Your Actor Window Display Columns parameter was invalid and could not be read.").map((cJSON) => {
	const c = CGMZ_Utils.parseJSON(cJSON, null, "[CGMZ] Menu Customizer", "One of your Actor Window Display Columns was invalid and could not be read.");
	if(!c) return {x:0,width:0,xType:"absolute",widthType:"absolute"};
	return {
		x: Number(c.X),
		width: Number(c.Width),
		xType: c["X Type"],
		widthType: c["Width Type"]
	}
});
//=============================================================================
// CGMZ_Utils
//-----------------------------------------------------------------------------
// Add Menu Customizer Helper functions
//=============================================================================
//-----------------------------------------------------------------------------
// Convert position info to more usable object
//-----------------------------------------------------------------------------
CGMZ_Utils.MenuCustomizer_parsePositionInfo = function(info) {
	const obj = {};
	obj.x = Number(info.X);
	obj.y = Number(info.Y);
	obj.w = Number(info.Width);
	obj.h = Number(info.Height);
	obj.xtype = info["X Type"];
	obj.ytype = info["Y Type"];
	obj.wtype = info["Width Type"];
	obj.htype = info["Height Type"];
	obj.custom = info["Custom Formula"];
	return obj;
};
//-----------------------------------------------------------------------------
// Convert actor info to more usable object
//-----------------------------------------------------------------------------
CGMZ_Utils.MenuCustomizer_parseActorInfo = function(infoJSON) {
	const info = CGMZ_Utils.parseJSON(infoJSON, null, "[CGMZ] Menu Customizer", "One of your custom actor info parameters was set up incorrectly and could not be read");
	if(!info) return {actor: 0};
	const obj = {};
	obj.actor = Number(info.Actor);
	obj.backImgX = Number(info["Back Img X"]);
	obj.backImgY = Number(info["Back Img Y"]);
	obj.backImg = info["Background Image"];
	return obj;
};
CGMZ.MenuCustomizer.CustomActorInfo = CGMZ_Utils.parseJSON(CGMZ.MenuCustomizer.parameters["Custom Actor Info"], [], "[CGMZ] Menu Customizer", "Your Custom Actor Info parameter was invalid and could not be read.").map(x => CGMZ_Utils.MenuCustomizer_parseActorInfo(x));
//=============================================================================
// Scene_Menu
//-----------------------------------------------------------------------------
// Add new windows, apply old window settings
//=============================================================================
//-----------------------------------------------------------------------------
// Check if command window should display or not
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_SceneMenu_createCommandWindow = Scene_Menu.prototype.createCommandWindow;
Scene_Menu.prototype.createCommandWindow = function() {
	alias_CGMZ_MenuCustomizer_SceneMenu_createCommandWindow.apply(this, arguments);
	if(!CGMZ.MenuCustomizer.CommandWindowDisplay) this._commandWindow.hide();
};
//-----------------------------------------------------------------------------
// Check if gold window should display or not
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_SceneMenu_createGoldWindow = Scene_Menu.prototype.createGoldWindow;
Scene_Menu.prototype.createGoldWindow = function() {
	alias_CGMZ_MenuCustomizer_SceneMenu_createGoldWindow.apply(this, arguments);
	if(!CGMZ.MenuCustomizer.GoldWindowDisplay) this._goldWindow.hide();
};
//-----------------------------------------------------------------------------
// Check if status (actor) window should display or not
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_SceneMenu_createStatusWindow = Scene_Menu.prototype.createStatusWindow;
Scene_Menu.prototype.createStatusWindow = function() {
	alias_CGMZ_MenuCustomizer_SceneMenu_createStatusWindow.apply(this, arguments);
	if(!CGMZ.MenuCustomizer.ActorWindowDisplay) this._statusWindow.hide();
};
//-----------------------------------------------------------------------------
// Change gold window rect if needed
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_SceneMenu_goldWindowRect = Scene_Menu.prototype.goldWindowRect;
Scene_Menu.prototype.goldWindowRect = function() {
	if(!CGMZ.MenuCustomizer.GoldWindowCustomPosition || !CGMZ.MenuCustomizer.GoldWindowPosition) return alias_CGMZ_MenuCustomizer_SceneMenu_goldWindowRect.call(this);
	const pos = CGMZ_Utils.MenuCustomizer_parsePositionInfo(CGMZ.MenuCustomizer.GoldWindowPosition);
	if(pos.custom) {
		const customFunc = new Function(pos.custom);
		return customFunc.call(this);
	}
	const ww = this.CGMZ_createWindowWidth(pos.w, pos.wtype);
	const wh = this.CGMZ_createWindowHeight(pos.h, pos.htype);
	const wx = this.CGMZ_createWindowX(pos.x, pos.xtype, ww);
	const wy = this.CGMZ_createWindowY(pos.y, pos.ytype, wh);
	return new Rectangle(wx, wy, ww, wh);
};
//-----------------------------------------------------------------------------
// Change status (actor) window rect if needed
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_SceneMenu_statusWindowRect = Scene_Menu.prototype.statusWindowRect;
Scene_Menu.prototype.statusWindowRect = function() {
	if(!CGMZ.MenuCustomizer.ActorWindowCustomPosition || !CGMZ.MenuCustomizer.ActorWindowPosition) return alias_CGMZ_MenuCustomizer_SceneMenu_statusWindowRect.call(this);
	const pos = CGMZ_Utils.MenuCustomizer_parsePositionInfo(CGMZ.MenuCustomizer.ActorWindowPosition);
	if(pos.custom) {
		const customFunc = new Function(pos.custom);
		return customFunc.call(this);
	}
	const ww = this.CGMZ_createWindowWidth(pos.w, pos.wtype);
	const wh = this.CGMZ_createWindowHeight(pos.h, pos.htype);
	const wx = this.CGMZ_createWindowX(pos.x, pos.xtype, ww);
	const wy = this.CGMZ_createWindowY(pos.y, pos.ytype, wh);
	return new Rectangle(wx, wy, ww, wh);
};
//-----------------------------------------------------------------------------
// Change command window rect if needed
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_SceneMenu_commandWindowRect = Scene_Menu.prototype.commandWindowRect;
Scene_Menu.prototype.commandWindowRect = function() {
	if(!CGMZ.MenuCustomizer.CommandWindowCustomPosition || !CGMZ.MenuCustomizer.CommandWindowPosition) return alias_CGMZ_MenuCustomizer_SceneMenu_commandWindowRect.call(this);
	const pos = CGMZ_Utils.MenuCustomizer_parsePositionInfo(CGMZ.MenuCustomizer.CommandWindowPosition);
	if(pos.custom) {
		const customFunc = new Function(pos.custom);
		return customFunc.call(this);
	}
	const ww = this.CGMZ_createWindowWidth(pos.w, pos.wtype);
	const wh = this.CGMZ_createWindowHeight(pos.h, pos.htype);
	const wx = this.CGMZ_createWindowX(pos.x, pos.xtype, ww);
	const wy = this.CGMZ_createWindowY(pos.y, pos.ytype, wh);
	return new Rectangle(wx, wy, ww, wh);
};
//-----------------------------------------------------------------------------
// Create a window's width value by options
//-----------------------------------------------------------------------------
Scene_Menu.prototype.CGMZ_createWindowWidth = function(width, type) {
	switch(type) {
		case 'Percentage': return Graphics.boxWidth * (width / 100.0);
		case 'Absolute': return width;
	}
	return 0;
};
//-----------------------------------------------------------------------------
// Create a window's height value by options
//-----------------------------------------------------------------------------
Scene_Menu.prototype.CGMZ_createWindowHeight = function(height, type) {
	switch(type) {
		case 'Percentage': return Graphics.boxHeight * (height / 100.0);
		case 'Line Count': return this.calcWindowHeight(height, true);
		case 'Small Line Count': return this.calcWindowHeight(height, false);
		case 'Absolute': return height;
	}
	return 0;
};
//-----------------------------------------------------------------------------
// Create a window's x value by options
//-----------------------------------------------------------------------------
Scene_Menu.prototype.CGMZ_createWindowX = function(x, type, width) {
	switch(type) {
		case 'Percentage': return Graphics.boxWidth * (x / 100.0);
		case 'Absolute': return x;
		case 'Right Edge': return Graphics.boxWidth - width;
	}
	return 0;
};
//-----------------------------------------------------------------------------
// Create a window's y value by options
//-----------------------------------------------------------------------------
Scene_Menu.prototype.CGMZ_createWindowY = function(y, type, height) {
	switch(type) {
		case 'Percentage': return Graphics.boxHeight * (y / 100.0);
		case 'Absolute': return y;
		case 'Bottom Edge': return Graphics.boxHeight - height;
	}
	return 0;
};
//-----------------------------------------------------------------------------
// Get the item popup scene's custom scene background
// No need to check if Scene Backgrounds is installed because this custom func
// is only called by that plugin
//-----------------------------------------------------------------------------
Scene_Menu.prototype.CGMZ_getCustomSceneBackground = function() {
	return $cgmzTemp.sceneBackgroundPresets[CGMZ.MenuCustomizer.SceneBackground];
};
//-----------------------------------------------------------------------------
// Get controls window preset for [CGMZ] Controls Window
// No need to check if plugin is installed because this custom func is only called by that plugin
//-----------------------------------------------------------------------------
Scene_Menu.prototype.CGMZ_getControlsWindowOtherPreset = function() {
	return $cgmzTemp.getControlWindowPresetOther(CGMZ.MenuCustomizer.ControlsWindow);
};
//=============================================================================
// Window_Gold
//-----------------------------------------------------------------------------
// Add cgmz window options if in menu scene
//=============================================================================
//-----------------------------------------------------------------------------
// Set background type on initialization
//-----------------------------------------------------------------------------
const alias_CGMZMenuCustomizer_WindowGold_initialize = Window_Gold.prototype.initialize;
Window_Gold.prototype.initialize = function(rect) {
	alias_CGMZMenuCustomizer_WindowGold_initialize.call(this, rect);
	if(SceneManager._scene.constructor === Scene_Menu) {
		if(Imported.CGMZ_WindowSettings && CGMZ.MenuCustomizer.GoldWindowSettings) this.CGMZ_setWindowSettings(CGMZ.MenuCustomizer.GoldWindowSettings);
		if(Imported.CGMZ_WindowBackgrounds && CGMZ.MenuCustomizer.GoldWindowBackground) this.CGMZ_setWindowBackground(CGMZ.MenuCustomizer.GoldWindowBackground);
	}
};
//-----------------------------------------------------------------------------
// Change what is drawn by scene
//-----------------------------------------------------------------------------
const alias_CGMZMenuCustomizer_WindowGold_update = Window_Gold.prototype.update;
Window_Gold.prototype.update = function() {
	alias_CGMZMenuCustomizer_WindowGold_update.call(this);
	if(this._cgmz_needsRefreshOnUpdate) this.refresh();
};
//-----------------------------------------------------------------------------
// Change what is drawn by scene
//-----------------------------------------------------------------------------
const alias_CGMZMenuCustomizer_WindowGold_refresh = Window_Gold.prototype.refresh;
Window_Gold.prototype.refresh = function() {
	if(SceneManager._scene.constructor === Scene_Menu) {
		this.CGMZ_drawCustomGoldWindow();
	} else {
		alias_CGMZMenuCustomizer_WindowGold_refresh.call(this);
	}
};
//-----------------------------------------------------------------------------
// Draw custom menu customizer info
//-----------------------------------------------------------------------------
Window_Gold.prototype.CGMZ_drawCustomGoldWindow = function() {
	const rect = this.itemLineRect(0);
	this.contents.clear();
	for(const info of CGMZ.MenuCustomizer.GoldWindowDisplayInfo) {
		switch(info) {
			case 'Gold': this.drawCurrencyValue(this.value(), this.currencyUnit(), rect.x, rect.y, rect.width); break;
			case 'Playtime': this.CGMZ_drawMenuPlaytime(rect); break;
			case 'Location': this.CGMZ_drawMenuLocation(rect); break;
			case 'Variable': this.CGMZ_drawMenuVariable(rect); break;
		}
		rect.y += this.lineHeight();
	}
};
//-----------------------------------------------------------------------------
// Draw playtime info
//-----------------------------------------------------------------------------
Window_Gold.prototype.CGMZ_drawMenuPlaytime = function(rect) {
	const playtimeString = $gameSystem.playtimeText();
	const label = `\\c[${CGMZ.MenuCustomizer.GoldWindowLabelColor}]${CGMZ.MenuCustomizer.PlaytimeText}\\c[0]`;
	this.CGMZ_drawTextLine(label, rect.x, rect.y, rect.width / 2, 'left');
	this.CGMZ_drawTextLine(playtimeString, rect.width / 2, rect.y, rect.width / 2, 'right');
	this._cgmz_needsRefreshOnUpdate = true;
};
//-----------------------------------------------------------------------------
// Draw location info
//-----------------------------------------------------------------------------
Window_Gold.prototype.CGMZ_drawMenuLocation = function(rect) {
	const locationString = $gameMap.CGMZ_getMapName();
	const label = `\\c[${CGMZ.MenuCustomizer.GoldWindowLabelColor}]${CGMZ.MenuCustomizer.LocationText}\\c[0]`;
	this.CGMZ_drawTextLine(label, rect.x, rect.y, rect.width / 2, 'left');
	this.CGMZ_drawTextLine(locationString, rect.width / 2, rect.y, rect.width / 2, 'right');
};
//-----------------------------------------------------------------------------
// Draw variable info
//-----------------------------------------------------------------------------
Window_Gold.prototype.CGMZ_drawMenuVariable = function(rect) {
	const variableString = `${$gameVariables.value(CGMZ.MenuCustomizer.GoldWindowVariable)}`;
	const label = `\\c[${CGMZ.MenuCustomizer.GoldWindowLabelColor}]${CGMZ.MenuCustomizer.VariableText}\\c[0]`;
	this.CGMZ_drawTextLine(label, rect.x, rect.y, rect.width / 2, 'left');
	this.CGMZ_drawTextLine(variableString, rect.width / 2, rect.y, rect.width / 2, 'right');
};
//=============================================================================
// Window_MenuCommand
//-----------------------------------------------------------------------------
// Change column count, text align, add cgmz window options
//=============================================================================
//-----------------------------------------------------------------------------
// Set background type on initialization
//-----------------------------------------------------------------------------
const alias_CGMZMenuCustomizer_WindowMenuCommand_initialize = Window_MenuCommand.prototype.initialize;
Window_MenuCommand.prototype.initialize = function(rect) {
	alias_CGMZMenuCustomizer_WindowMenuCommand_initialize.call(this, rect);
	if(Imported.CGMZ_WindowSettings && CGMZ.MenuCustomizer.CommandWindowSettings) this.CGMZ_setWindowSettings(CGMZ.MenuCustomizer.CommandWindowSettings);
	if(Imported.CGMZ_WindowBackgrounds && CGMZ.MenuCustomizer.CommandWindowBackground) this.CGMZ_setWindowBackground(CGMZ.MenuCustomizer.CommandWindowBackground);
};
//-----------------------------------------------------------------------------
// Change amount of columns shown in command window
//-----------------------------------------------------------------------------
Window_MenuCommand.prototype.maxCols = function() {
	return CGMZ.MenuCustomizer.CommandWindowColumns;
};
//-----------------------------------------------------------------------------
// Change alignment of command window text - if [CGMZ] Menu Command Window not imported
//-----------------------------------------------------------------------------
Window_MenuCommand.prototype.itemTextAlign = function() {
	return CGMZ.MenuCustomizer.CommandWindowAlignment;
};
//-----------------------------------------------------------------------------
// Change window col spacing
//-----------------------------------------------------------------------------
Window_MenuCommand.prototype.colSpacing = function() {
	return CGMZ.MenuCustomizer.CommandWindowColumnSpacing;
};
//-----------------------------------------------------------------------------
// Change window row spacing
//-----------------------------------------------------------------------------
Window_MenuCommand.prototype.rowSpacing = function() {
	return CGMZ.MenuCustomizer.CommandWindowRowSpacing;
};
//=============================================================================
// Window_MenuStatus
//-----------------------------------------------------------------------------
// Change what is drawn for actors
//=============================================================================
//-----------------------------------------------------------------------------
// Check if need to report rect size during initialization
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_WindowMenuStatus_initialize = Window_MenuStatus.prototype.initialize;
Window_MenuStatus.prototype.initialize = function(rect) {
	this._cgmz_walkSprites = {};
	this._cgmz_battleSprites = {};
	alias_CGMZ_MenuCustomizer_WindowMenuStatus_initialize.call(this, rect);
	if($gameTemp.isPlaytest() && CGMZ.MenuCustomizer.ReportActorRect) {
		const rect = this.itemRect(0);
		CGMZ_Utils.reportDimensions(rect.width, rect.height, '[CGMZ] Menu Customizer - Actor Rect Dimensions');
	}
	if(Imported.CGMZ_WindowSettings && CGMZ.MenuCustomizer.ActorWindowSettings) this.CGMZ_setWindowSettings(CGMZ.MenuCustomizer.ActorWindowSettings);
	if(Imported.CGMZ_WindowBackgrounds && CGMZ.MenuCustomizer.ActorWindowBackground) this.CGMZ_setWindowBackground(CGMZ.MenuCustomizer.ActorWindowBackground);
};
//-----------------------------------------------------------------------------
// Get item padding
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_WindowMenuStatus_itemPadding = Window_MenuStatus.prototype.itemPadding;
Window_MenuStatus.prototype.itemPadding = function() {
    return (CGMZ.MenuCustomizer.ActorWindowItemPadding < 0) ? alias_CGMZ_MenuCustomizer_WindowMenuStatus_itemPadding.call(this) : CGMZ.MenuCustomizer.ActorWindowItemPadding;
};
//-----------------------------------------------------------------------------
// Get item rect with both x and y padding
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.itemRectWithPaddingBoth = function(index) {
    const rect = this.itemRect(index);
    const padding = this.itemPadding();
    rect.x += padding;
    rect.width -= padding * 2;
	rect.y += padding;
	rect.height -= padding * 2;
    return rect;
};
//-----------------------------------------------------------------------------
// Change window columns
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.maxCols = function() {
	return CGMZ.MenuCustomizer.ActorWindowColumns;
};
//-----------------------------------------------------------------------------
// Change window rows
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.numVisibleRows = function() {
	return CGMZ.MenuCustomizer.ActorWindowRows;
};
//-----------------------------------------------------------------------------
// Change window col spacing
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.colSpacing = function() {
	return CGMZ.MenuCustomizer.ActorWindowColumnSpacing;
};
//-----------------------------------------------------------------------------
// Change window row spacing
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.rowSpacing = function() {
	return CGMZ.MenuCustomizer.ActorWindowRowSpacing;
};
//-----------------------------------------------------------------------------
// Change to custom actor drawing function (if desired)
//-----------------------------------------------------------------------------
const alias_CGMZ_MenuCustomizer_WindowMenuStatus_drawItem = Window_MenuStatus.prototype.drawItem;
Window_MenuStatus.prototype.drawItem = function(index) {
	if(CGMZ.MenuCustomizer.ActorWindowDefaultInfo) {
		alias_CGMZ_MenuCustomizer_WindowMenuStatus_drawItem.call(this, index);
	} else {
		this.drawPendingItemBackground(index);
		this.CGMZ_drawItem(index);
	}
};
//-----------------------------------------------------------------------------
// Get selectable cgmz options
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_getSelectableCGMZOptions = function(index) {
	const actor = this.actor(index);
	const customInfo = CGMZ.MenuCustomizer.CustomActorInfo.find(info => info.actor === actor.actorId());
	if(customInfo && customInfo.backImg) {
		const bg = {
			img: customInfo.backImg,
			imgX: customInfo.backImgX,
			imgY: customInfo.backImgY
		};
		return {bg: bg};
	}
	return Window_StatusBase.prototype.CGMZ_getSelectableCGMZOptions.call(this, index);
};
//-----------------------------------------------------------------------------
// Draw custom actor info
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_drawItem = function(index) {
	switch(CGMZ.MenuCustomizer.ActorWindowDisplayType) {
		case 'horizontal': this.CGMZ_drawHorizontalItem(index); break;
		case 'square': this.CGMZ_drawSquareItem(index); break;
		case 'vertical': this.CGMZ_drawVerticalItem(index); break;
		case 'custom': this.CGMZ_drawCustomItem(index); break;
		default: alias_CGMZ_MenuCustomizer_WindowMenuStatus_drawItem.call(this, index);
	}
};
//-----------------------------------------------------------------------------
// Draw horizontal actor info
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_drawHorizontalItem = function(index) {
	this.drawItemImage(index);
	this.drawItemStatus(index);
};
//-----------------------------------------------------------------------------
// Draw square actor info
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_drawSquareItem = function(index) {
	const actor = this.actor(index);
	const rect = this.itemRect(index);
	this.CGMZ_drawSquareImage(index);
	const faceOffset = ImageManager.faceWidth + 4;
	this.drawActorName(actor, rect.x + faceOffset, rect.y);
	this.changeTextColor(ColorManager.systemColor());
	this.drawText(TextManager.levelA, rect.x + faceOffset, rect.y + this.lineHeight(), 48);
	this.resetTextColor();
	this.drawText(actor.level, rect.x + faceOffset + 42, rect.y + this.lineHeight(), 36, "right");
	this.drawActorIcons(actor, rect.x + faceOffset, rect.y + this.lineHeight() * 2, rect.width - faceOffset);
	this.drawActorClass(actor, rect.x + faceOffset, rect.y + this.lineHeight() * 3);
	this.CGMZ_placeSquareBasicGauges(actor, rect.x + 8, rect.y + ImageManager.faceHeight + 18, rect.width - 16);
};
//-----------------------------------------------------------------------------
// Draw vertical actor info
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_drawVerticalItem = function(index) {
	const actor = this.actor(index);
	const rect = this.itemRect(index);
	const x = rect.x + 2;
	const faceOffset = ImageManager.faceHeight + 4;
	this.CGMZ_drawVerticalImage(index);
	this.CGMZ_drawTextLine(actor.name(), x, rect.y + faceOffset, rect.width - 4, 'center');
	this.changeTextColor(ColorManager.systemColor());
	this.drawText(TextManager.levelA, x + rect.width * 0.1, rect.y + faceOffset + this.lineHeight(), 48);
	this.resetTextColor();
	this.drawText(actor.level, x, rect.y + faceOffset + this.lineHeight(), rect.width * 0.9, "right");
	this.drawActorIcons(actor, x, rect.y + faceOffset + this.lineHeight() * 2, rect.width - 4);
	this.CGMZ_drawTextLine(actor.currentClass().name, x, rect.y + faceOffset + this.lineHeight() * 3, rect.width - 4, 'center');
	this.CGMZ_placeSquareBasicGauges(actor, x, rect.y + faceOffset + this.lineHeight() * 4, rect.width - 4);
};
//-----------------------------------------------------------------------------
// Draw custom actor info
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_drawCustomItem = function(index) {
	const actor = this.actor(index);
	const rect = this.itemRectWithPaddingBoth(index);
	let colCount = -1;
	let col;
	let y = rect.y;
	let x = rect.x;
	let width = rect.width;
	for(const info of CGMZ.MenuCustomizer.ActorWindowDisplayInfo) {
		switch(info) {
			case 'Face': y += this.CGMZ_drawCustomFaceImage(actor, x, y, width, rect); break;
			case 'Walk Sprite':  y += this.CGMZ_addAnimatedCharacterWalkSprite(actor, x, y); break;
			case 'Battle Sprite':  y += this.CGMZ_addAnimatedCharacterBattleSprite(actor, x, y); break;
			case 'Name':
				this.drawActorName(actor, x, y);
				y += this.lineHeight();
				break;
			case 'Level':
				this.changeTextColor(ColorManager.systemColor());
				this.drawText(TextManager.levelA, x, y, 48);
				this.resetTextColor();
				this.drawText(actor.level, x, y, width, "right");
				y += this.lineHeight();
				break;
			case 'Icons':
				this.drawActorIcons(actor, x, y, width);
				y += this.lineHeight();
				break;
			case 'Class': y += this.CGMZ_drawTextLine(actor.currentClass().name, x, y, width, 'left'); break;
			case 'HP':
				this.CGMZ_placeCustomGauge(actor, x, y, width, "hp");
				y += this.gaugeLineHeight();
				break;
			case 'MP':
				this.CGMZ_placeCustomGauge(actor, x, y, width, "mp");
				y += this.gaugeLineHeight();
				break;
			case 'TP':
				if($dataSystem.optDisplayTp) {
					this.changePaintOpacity(true);
					this.CGMZ_placeCustomGauge(actor, x, y, width, "tp");
					y += this.gaugeLineHeight();
				}
				break;
			case 'Blank Line': y += this.lineHeight(); break;
			case 'Custom Space': y += CGMZ.MenuCustomizer.ActorWindowCustomSpace; break;
			case 'Next Column':
				colCount++;
				col = CGMZ.MenuCustomizer.ActorDisplayColumnInfo[colCount];
				if(!col) col = CGMZ.MenuCustomizer.ActorDisplayColumnInfo[CGMZ.MenuCustomizer.ActorDisplayColumnInfo.length - 1];
				y = rect.y;
				x = rect.x + ((col.xType === 'absolute') ? col.x : rect.width * (col.x / 100.0));
				const widthVal = (col.widthType === 'absolute') ? col.width : rect.width * (col.width / 100.0);
				width = (col.width === -1) ? rect.x + rect.width - x : widthVal;
		}
	}
};
//-----------------------------------------------------------------------------
// Draw square actor face
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_drawSquareImage = function(index) {
	const actor = this.actor(index);
	const rect = this.itemRect(index);
	const width = ImageManager.faceWidth;
	const height = ImageManager.faceHeight;
	this.changePaintOpacity(actor.isBattleMember());
	this.drawActorFace(actor, rect.x + 2, rect.y + 2, width, height);
	this.changePaintOpacity(true);
};
//-----------------------------------------------------------------------------
// Draw vertical actor face
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_drawVerticalImage = function(index) {
	const actor = this.actor(index);
	const rect = this.itemRect(index);
	const width = (ImageManager.faceWidth < rect.width - 2) ? ImageManager.faceWidth : rect.width - 2;
	const x = (ImageManager.faceWidth < rect.width - 2) ? rect.x + ((rect.width - 2 - ImageManager.faceWidth) / 2) : rect.x + 1;
	const height = ImageManager.faceHeight;
	this.changePaintOpacity(actor.isBattleMember());
	this.drawActorFace(actor, x, rect.y + 1, width, height);
	this.changePaintOpacity(true);
};
//-----------------------------------------------------------------------------
// Draw custom actor face. Return y value below face image
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_drawCustomFaceImage = function(actor, x, y, colWidth, rect) {
	const fw = (ImageManager.faceWidth < rect.width - 2) ? ImageManager.faceWidth : rect.width - 2;
	const fh = (ImageManager.faceHeight < rect.height - 2) ? ImageManager.faceHeight : rect.height - 2;
	const fx = (CGMZ.MenuCustomizer.CenterActorImageHorizontal) ? x + ((colWidth - 2 - ImageManager.faceWidth) / 2) : x + 1;
	const fy = (CGMZ.MenuCustomizer.CenterActorImageVertical) ? y + ((rect.height - 2 - ImageManager.faceHeight) / 2) : y + 1;
	this.changePaintOpacity(actor.isBattleMember());
	this.drawActorFace(actor, fx, fy, fw, fh);
	this.changePaintOpacity(true);
	return fh + 4;
};
//-----------------------------------------------------------------------------
// Add an animated character walk sprite
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_addAnimatedCharacterWalkSprite = function(actor, x, y) {
	const sprite = this._cgmz_walkSprites[actor.actorId()];
	if(sprite) { 
		this._cgmz_walkSprites[actor.actorId()].move(x + CGMZ.MenuCustomizer.WalkSpriteXOffset, y + CGMZ.MenuCustomizer.WalkSpriteYOffset);
	} else {
		const sprite = new CGMZ_Sprite_WindowAnimatedWalkSprite(actor.characterName(), actor.characterIndex());
		this.addInnerChild(sprite);
		sprite.move(x + CGMZ.MenuCustomizer.WalkSpriteXOffset, y + CGMZ.MenuCustomizer.WalkSpriteYOffset);
		sprite.show();
		this._cgmz_walkSprites[actor.actorId()] = sprite;
	}
	return CGMZ.MenuCustomizer.WalkSpriteHeight;
};
//-----------------------------------------------------------------------------
// Add an animated character battle sprite
//-----------------------------------------------------------------------------
Window_MenuStatus.prototype.CGMZ_addAnimatedCharacterBattleSprite = function(actor, x, y) {
	const sprite = this._cgmz_battleSprites[actor.actorId()];
	if(sprite) { 
		this._cgmz_battleSprites[actor.actorId()].move(x + CGMZ.MenuCustomizer.BattleSpriteXOffset, y + CGMZ.MenuCustomizer.BattleSpriteYOffset);
	} else {
		const sprite = new CGMZ_Sprite_WindowAnimatedBattleSprite(actor.battlerName(), {motion: CGMZ.MenuCustomizer.BattleSpriteMotion});
		this.addInnerChild(sprite);
		sprite.move(x + CGMZ.MenuCustomizer.BattleSpriteXOffset, y + CGMZ.MenuCustomizer.BattleSpriteYOffset);
		sprite.show();
		this._cgmz_battleSprites[actor.actorId()] = sprite;
	}
	return CGMZ.MenuCustomizer.BattleSpriteHeight;
};
//-----------------------------------------------------------------------------
// Place the square gauges
//-----------------------------------------------------------------------------
Window_StatusBase.prototype.CGMZ_placeSquareBasicGauges = function(actor, x, y, width) {
	this.CGMZ_placeSquareGauge(actor, "hp", x, y, width);
	this.CGMZ_placeSquareGauge(actor, "mp", x, y + this.gaugeLineHeight(), width);
	if ($dataSystem.optDisplayTp) {
		this.CGMZ_placeSquareGauge(actor, "tp", x, y + this.gaugeLineHeight() * 2, width);
	}
};
//-----------------------------------------------------------------------------
// Place a square gauge
//-----------------------------------------------------------------------------
Window_StatusBase.prototype.CGMZ_placeSquareGauge = function(actor, type, x, y, width) {
	const key = "actor%1-gauge-%2".format(actor.actorId(), type);
	const sprite = this.CGMZ_createInnerSpriteForSquareGauge(key, CGMZ_Sprite_MenuGauge, width);
	sprite.setup(actor, type);
	sprite.move(x, y);
	sprite.show();
};
//-----------------------------------------------------------------------------
// Place a custom gauge
//-----------------------------------------------------------------------------
Window_StatusBase.prototype.CGMZ_placeCustomGauge = function(actor, x, y, width, type) {
	const key = "actor%1-gauge-%2".format(actor.actorId(), type);
	const sprite = this.CGMZ_createInnerSpriteForSquareGauge(key, CGMZ_Sprite_MenuGauge, width - 2);
	sprite.setup(actor, type);
	sprite.move(x, y);
	sprite.show();
};
//-----------------------------------------------------------------------------
// Create inner sprite for square gauge
//-----------------------------------------------------------------------------
Window_StatusBase.prototype.CGMZ_createInnerSpriteForSquareGauge = function(key, spriteClass, width) {
	const dict = this._additionalSprites;
	if (dict[key]) {
		return dict[key];
	} else {
		const sprite = new spriteClass(width);
		dict[key] = sprite;
		this.addInnerChild(sprite);
		return sprite;
	}
};
//=============================================================================
// CGMZ_Sprite_MenuGauge
//-----------------------------------------------------------------------------
// A menu gauge that takes a width parameter during create
//=============================================================================
function CGMZ_Sprite_MenuGauge() {
	this.initialize(...arguments);
}
CGMZ_Sprite_MenuGauge.prototype = Object.create(Sprite_Gauge.prototype);
CGMZ_Sprite_MenuGauge.prototype.constructor = CGMZ_Sprite_MenuGauge;
//-----------------------------------------------------------------------------
// Add width property to intialization
//-----------------------------------------------------------------------------
CGMZ_Sprite_MenuGauge.prototype.initialize = function(width) {
	this._gaugeWidth = width;
	Sprite_Gauge.prototype.initialize.call(this);
};
//-----------------------------------------------------------------------------
// Return width property for dynamic width
//-----------------------------------------------------------------------------
CGMZ_Sprite_MenuGauge.prototype.bitmapWidth = function() {
	return this._gaugeWidth;
};