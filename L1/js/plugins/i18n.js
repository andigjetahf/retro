/*:
 * @target MZ
 * @plugindesc Internationalization (i18n) Plugin for RPG Maker MZ, with event key substitution support including actor names and dynamic label updates. Includes an option to add a language menu to the options menu.
 * @author omanoloneto
 * 
 * @help This plugin allows you to configure multiple languages and choose the game's language.
 * It also supports localization keys in event text and actor names using the format ${key}.
 *
 * @param defaultLanguage
 * @text Default Language Code
 * @desc The default language code of the game (en, pt, jp, etc).
 * @default en
 *
 * @param addLanguageMenu
 * @text Add Language Menu
 * @desc Whether to add a language option to the options menu. true or false
 * @type boolean
 * @default true
 */

(() => {
    const pluginName = "i18n";
    const parameters = PluginManager.parameters(pluginName);
    const defaultLanguage = parameters['defaultLanguage'] || 'en';
    const addLanguageMenu = parameters['addLanguageMenu'] === 'true';

    const storageKey = 'i18nLanguage';
    let currentLanguage = localStorage.getItem(storageKey) || defaultLanguage;
    let translations = {};
    let normalizedTranslations = {};

    // This plugin runs in the browser, so translations are fetched as static JSON.
    const translationsBaseUrl = new URL("../../data/i18n/", document.currentScript.src);
    const supportedLanguages = ["en", "sq"];

    function normalizeI18nKey(key) {
        if (typeof key !== "string") return key;
        return key
            .replace(/[’]/g, "'")
            .replace(/\s+/g, " ")
            .trim();
    }

    function buildNormalizedTranslations() {
        normalizedTranslations = {};
        for (const [languageCode, data] of Object.entries(translations)) {
            const normalizedData = {};
            for (const [key, value] of Object.entries(data)) {
                const normalizedKey = normalizeI18nKey(key);
                if (normalizedKey) normalizedData[normalizedKey] = value;
            }
            normalizedTranslations[languageCode] = normalizedData;
        }
    }

    // Load available language JSON files synchronously before the game initializes.
    function loadTranslations() {
        const languages = Array.from(new Set([
            ...supportedLanguages,
            defaultLanguage,
            currentLanguage
        ]));

        languages.forEach(languageCode => {
            const request = new XMLHttpRequest();
            request.open("GET", new URL(`${languageCode}.json`, translationsBaseUrl).href, false);
            request.send();
            if (request.status >= 200 && request.status < 300) {
                translations[languageCode] = JSON.parse(request.responseText);
            }
        });
        buildNormalizedTranslations();
    }


    // Translate a key or raw text when a direct mapping exists.
    function translate(key) {
        const langMap = translations[currentLanguage];
        if (langMap && langMap[key]) {
            return langMap[key];
        }
        const normalizedKey = normalizeI18nKey(key);
        const normalizedMap = normalizedTranslations[currentLanguage];
        if (normalizedMap && normalizedMap[normalizedKey]) {
            return normalizedMap[normalizedKey];
        }
        return key;
    }

    // Function to replace localization keys in text
    function replaceLocalizationKeys(text) {
        return text.replace(/\${(.*?)}/g, (match, p1) => translate(p1));
    }

    function translateText(text) {
        if (typeof text !== "string") return text;
        return translate(replaceLocalizationKeys(text));
    }

    // Extend Game_Message.add to handle localization keys
    const _Game_Message_add = Game_Message.prototype.add;
    Game_Message.prototype.add = function (text) {
        text = translateText(text);
        _Game_Message_add.call(this, text);
    };

    const _Game_Message_setChoices = Game_Message.prototype.setChoices;
    Game_Message.prototype.setChoices = function (choices, defaultType, cancelType) {
        const localizedChoices = Array.isArray(choices)
            ? choices.map(choice => translateText(choice))
            : choices;
        _Game_Message_setChoices.call(this, localizedChoices, defaultType, cancelType);
    };

    const _Game_Message_setSpeakerName = Game_Message.prototype.setSpeakerName;
    Game_Message.prototype.setSpeakerName = function (speakerName) {
        _Game_Message_setSpeakerName.call(this, translateText(speakerName));
    };

    // Extend Game_Actor.name to handle localization keys
    const _Game_Actor_name = Game_Actor.prototype.name;
    Game_Actor.prototype.name = function () {
        const name = _Game_Actor_name.call(this);
        return translateText(name);
    };

    const _Window_Base_drawText = Window_Base.prototype.drawText;
    Window_Base.prototype.drawText = function (text, x, y, maxWidth, align) {
        _Window_Base_drawText.call(this, translateText(text), x, y, maxWidth, align);
    };

    const _Window_Base_drawTextEx = Window_Base.prototype.drawTextEx;
    Window_Base.prototype.drawTextEx = function (text, x, y, width) {
        return _Window_Base_drawTextEx.call(this, translateText(text), x, y, width);
    };

    const _Bitmap_drawText = Bitmap.prototype.drawText;
    Bitmap.prototype.drawText = function (text, x, y, maxWidth, lineHeight, align) {
        _Bitmap_drawText.call(this, translateText(text), x, y, maxWidth, lineHeight, align);
    };

    // Refresh all windows to reflect language change
    function refreshAllWindows() {
        SceneManager._scene._windowLayer.children.forEach(window => {
            if (window.refresh) {
                window.refresh();
            }
        });
    }

    // Set the language
    function setLanguage(languageCode) {
        if (translations[languageCode]) {
            currentLanguage = languageCode;
            localStorage.setItem(storageKey, currentLanguage);
            console.log(`Language set to: ${languageCode}`);
            refreshAllWindows();
        } else {
            console.error(`Language not found: ${languageCode}`);
        }
    }

    // Cycle to the next language
    function nextLanguage() {
        const keys = Object.keys(translations);
        const index = keys.indexOf(currentLanguage);
        const nextIndex = (index + 1) % keys.length;
        if (keys[nextIndex]) {
            setLanguage(keys[nextIndex]);
        }
    }

    // Cycle to the previous language
    function previousLanguage() {
        const keys = Object.keys(translations);
        const index = keys.indexOf(currentLanguage);
        const prevIndex = (index - 1 + keys.length) % keys.length;
        if (keys[prevIndex]) {
            setLanguage(keys[prevIndex]);
        }
    }

    // Initialize plugin
    function initialize() {
        loadTranslations();
    }

    // Load translations at the start
    initialize();

    // ------------------------------------------------------------------
    // Background auto-translation: fills sq.json progressively while the
    // game runs, using the free MyMemory translation API. Non-blocking.
    // ------------------------------------------------------------------
    function collectTextsFromCommandList(list, collector) {
        if (!Array.isArray(list)) return;
        list.forEach(cmd => {
            if (!cmd || !Array.isArray(cmd.parameters)) return;
            if (cmd.code === 401 && typeof cmd.parameters[0] === "string") {
                collector.add(cmd.parameters[0]);
            }
            if (cmd.code === 102 && Array.isArray(cmd.parameters[0])) {
                cmd.parameters[0].forEach(choice => {
                    if (typeof choice === "string") collector.add(choice);
                });
            }
        });
    }

    function collectAllGameTexts() {
        const texts = new Set();
        const dataPath = path.join(process.cwd(), "data");
        let files = [];
        try {
            files = fs.readdirSync(dataPath).filter(name => /^Map\d+\.json$/.test(name));
        } catch (e) {
            return [];
        }
        files.push("CommonEvents.json", "Troops.json");
        files.forEach(fileName => {
            const fullPath = path.join(dataPath, fileName);
            if (!fs.existsSync(fullPath)) return;
            let content;
            try {
                content = JSON.parse(fs.readFileSync(fullPath, "utf8"));
            } catch (e) {
                return;
            }
            if (fileName === "CommonEvents.json" || fileName === "Troops.json") {
                (content || []).forEach(entry => {
                    if (!entry) return;
                    collectTextsFromCommandList(entry.list, texts);
                    (entry.pages || []).forEach(page => collectTextsFromCommandList(page.list, texts));
                });
                return;
            }
            (content.events || []).forEach(event => {
                if (!event || !Array.isArray(event.pages)) return;
                event.pages.forEach(page => collectTextsFromCommandList(page.list, texts));
            });
        });
        return Array.from(texts);
    }

    function preserveEscapes(text) {
        const tokens = [];
        const replaced = text.replace(/\\[A-Za-z]+(\[[^\]]*\])?/g, (match) => {
            const placeholder = `__I18N${tokens.length}__`;
            tokens.push({ placeholder, match });
            return placeholder;
        });
        return { text: replaced, tokens };
    }

    function restoreEscapes(text, tokens) {
        let result = text;
        tokens.forEach(({ placeholder, match }) => {
            result = result.split(placeholder).join(match);
        });
        return result;
    }

    function fetchAlbanianTranslation(text) {
        const { text: prepared, tokens } = preserveEscapes(text);
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(prepared)}&langpair=en|sq`;
        return fetch(url, { method: "GET" })
            .then(resp => resp.json())
            .then(json => {
                const translated = json && json.responseData && json.responseData.translatedText;
                if (!translated) return null;
                return restoreEscapes(translated, tokens);
            })
            .catch(() => null);
    }

    function persistAlbanianDictionary() {
        const sqPath = path.join(basePath, "sq.json");
        try {
            fs.writeFileSync(sqPath, JSON.stringify(translations.sq, null, 2));
        } catch (e) {
            console.warn("i18n: failed to write sq.json", e);
        }
    }

    let backgroundFillRunning = false;
    function startBackgroundAlbanianFill() {
        if (backgroundFillRunning) return;
        if (!translations.sq) return;
        backgroundFillRunning = true;
        const allTexts = collectAllGameTexts();
        const queue = allTexts.filter(text => text && text.trim() && !translations.sq[text]);
        if (queue.length === 0) {
            backgroundFillRunning = false;
            return;
        }
        console.log(`i18n: background Albanian translation queue size = ${queue.length}`);
        let pendingSaves = 0;
        let processed = 0;
        const intervalMs = 350;
        const timer = setInterval(() => {
            if (queue.length === 0) {
                clearInterval(timer);
                if (pendingSaves > 0) persistAlbanianDictionary();
                backgroundFillRunning = false;
                console.log("i18n: background Albanian translation complete.");
                return;
            }
            const next = queue.shift();
            fetchAlbanianTranslation(next).then(translated => {
                if (translated && typeof translated === "string") {
                    translations.sq[next] = translated;
                    const normalizedKey = normalizeI18nKey(next);
                    if (!normalizedTranslations.sq) normalizedTranslations.sq = {};
                    normalizedTranslations.sq[normalizedKey] = translated;
                    pendingSaves += 1;
                    if (pendingSaves >= 10) {
                        persistAlbanianDictionary();
                        pendingSaves = 0;
                        if (currentLanguage === "sq" && SceneManager._scene && SceneManager._scene._windowLayer) {
                            try { refreshAllWindows(); } catch (e) {}
                        }
                    }
                }
                processed += 1;
                if (processed % 25 === 0) {
                    console.log(`i18n: translated ${processed} lines, ${queue.length} remaining`);
                }
            });
        }, intervalMs);
    }

    // Background auto-translation disabled to keep dictionary high quality.
    // Curated translations live in data/i18n/sq.json.
    // To re-enable, uncomment the next two lines:
    // if (typeof fetch === "function") setTimeout(startBackgroundAlbanianFill, 5000);
    void startBackgroundAlbanianFill;

    // Register plugin command
    PluginManager.registerCommand(pluginName, "setLanguage", args => {
        setLanguage(args.language);
    });

    // Extend makeCommandList for menu windows to handle localization keys
    const _Window_MenuCommand_makeCommandList = Window_MenuCommand.prototype.makeCommandList;
    Window_MenuCommand.prototype.makeCommandList = function () {
        _Window_MenuCommand_makeCommandList.call(this);
        this._list.forEach(command => {
            command.name = translateText(command.name);
        });
    };

    const _Window_TitleCommand_makeCommandList = Window_TitleCommand.prototype.makeCommandList;
    Window_TitleCommand.prototype.makeCommandList = function () {
        _Window_TitleCommand_makeCommandList.call(this);
        this._list.forEach(command => {
            command.name = translateText(command.name);
        });
    };

    if (addLanguageMenu) {
        const _Window_Options_makeCommandList = Window_Options.prototype.makeCommandList;
        Window_Options.prototype.makeCommandList = function () {
            _Window_Options_makeCommandList.call(this);
            this._list.forEach(command => {
                command.name = translateText(command.name);
            });
            this.addCommand(translate("language"), 'language');
        };

        const _Window_Options_getConfigValue = Window_Options.prototype.getConfigValue;
        Window_Options.prototype.getConfigValue = function (symbol) {
            if (symbol === 'language') {
                return currentLanguage;
            }
            return _Window_Options_getConfigValue.call(this, symbol);
        };

        const _Window_Options_setConfigValue = Window_Options.prototype.setConfigValue;
        Window_Options.prototype.setConfigValue = function (symbol, value) {
            if (symbol === 'language') {
                setLanguage(value);
            } else {
                _Window_Options_setConfigValue.call(this, symbol, value);
            }
        };

        const _Window_Options_statusText = Window_Options.prototype.statusText;
        Window_Options.prototype.statusText = function (index) {
            const symbol = this.commandSymbol(index);
            if (symbol === 'language') {
                const langCode = this.getConfigValue(symbol);
                return translations[langCode]['i18n-name'] || langCode;
            }
            return _Window_Options_statusText.call(this, index);
        };

        const _Window_Options_cursorRight = Window_Options.prototype.cursorRight;
        Window_Options.prototype.cursorRight = function (wrap) {
            const index = this.index();
            const symbol = this.commandSymbol(index);
            if (symbol === 'language') {
                nextLanguage();
                this.redrawItem(index);
                refreshAllWindows();
            } else {
                _Window_Options_cursorRight.call(this, wrap);
            }
        };

        const _Window_Options_cursorLeft = Window_Options.prototype.cursorLeft;
        Window_Options.prototype.cursorLeft = function (wrap) {
            const index = this.index();
            const symbol = this.commandSymbol(index);
            if (symbol === 'language') {
                previousLanguage();
                this.redrawItem(index);
                refreshAllWindows();
            } else {
                _Window_Options_cursorLeft.call(this, wrap);
            }
        };
    }
})();
