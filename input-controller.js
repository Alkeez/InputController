class InputController {
    static ACTION_ACTIVATED = 'input-controller:action-activated';
    static ACTION_DEACTIVATED = 'input-controller:action-deactivated';

    constructor(actionsToBind = {}, target = null) {
        this.enabled = true;
        this.focused = true;
        this.target = null;
        this.actions = new Map();
        this.keyToAction = new Map();
        this.pressedKeys = new Set();
        this.activeActions = new Set();

        this.KeyDown = this.KeyDown.bind(this);
        this.KeyUp = this.KeyUp.bind(this);
        this.Focus = this.Focus.bind(this);
        this.Blur = this.Blur.bind(this);

        if (Object.keys(actionsToBind).length > 0) {
            this.bindActions(actionsToBind);
        }

        if (target) {
            this.attach(target);
        }
    }

    bindActions(actionsToBind) {
        for (const [actionName, config] of Object.entries(actionsToBind)) {
            this.addOrUpdateAction(actionName, config.keys, config.enabled);
        }
    }

    enableAction(actionName) {
        const action = this.actions.get(actionName);
        if (action) {
            action.enabled = true;
        }
    }

    disableAction(actionName) {
        const action = this.actions.get(actionName);
        if (action) {
            action.enabled = false;
            if (this.activeActions.has(actionName)) {
                this.activeActions.delete(actionName);
            }
        }
    }

    attach(target, dontEnable = false) {
        this.detach();
        this.target = target;

        if (!dontEnable) {
            this.enabled = true;
        }

        target.addEventListener('keydown', this.KeyDown);
        target.addEventListener('keyup', this.KeyUp);
        window.addEventListener('focus', this.Focus);
        window.addEventListener('blur', this.Blur);

        if (!target.hasAttribute('tabindex')) {
            target.setAttribute('tabindex', '-1');
        }
        target.focus();
    }

    detach() {
        if (this.target) {
            this.target.removeEventListener('keydown', this.KeyDown);
            this.target.removeEventListener('keyup', this.KeyUp);
            window.removeEventListener('focus', this.Focus);
            window.removeEventListener('blur', this.Blur);
            this.target = null;
            this.enabled = false;
            this.clearPressedKeys();
        }
    }

    isActionActive(actionName) {
        if (!this.enabled || !this.focused) return false;
        const action = this.actions.get(actionName);
        if (!action || !action.enabled) return false;
        return this.activeActions.has(actionName);
    }

    isKeyPressed(keyCode) {
        if (!this.enabled || !this.focused) return false;
        return this.pressedKeys.has(keyCode);
    }

    addOrUpdateAction(actionName, keys, enabled = true) {
        let action = this.actions.get(actionName);
        if (!action) {
            action = { keys: new Set(), enabled: enabled !== undefined ? enabled : true };
            this.actions.set(actionName, action);
        } else if (enabled !== undefined) {
            action.enabled = enabled;
        }

        const newKeys = new Set(keys);
        for (const key of action.keys) {
            if (!newKeys.has(key)) {
                const actionSet = this.keyToAction.get(key);
                if (actionSet) {
                    actionSet.delete(actionName);
                    if (actionSet.size === 0) this.keyToAction.delete(key);
                }
            }
        }

        for (const key of newKeys) {
            if (!this.keyToAction.has(key)) this.keyToAction.set(key, new Set());
            this.keyToAction.get(key).add(actionName);
        }
        action.keys = newKeys;
    }

    KeyDown(event) {
        if (!this.enabled || !this.focused) return;
        const keyCode = event.keyCode;
        this.pressedKeys.add(keyCode);
        const actions = this.keyToAction.get(keyCode);
        if (actions) {
            for (const actionName of actions) {
                const action = this.actions.get(actionName);
                if (action && action.enabled && !this.activeActions.has(actionName)) {
                    this.activeActions.add(actionName);
                    this.dispatchEvent(InputController.ACTION_ACTIVATED, actionName);
                }
            }
        }
        if ([32, 37, 38, 39, 40].includes(keyCode)) event.preventDefault();
    }

    KeyUp(event) {
        if (!this.enabled || !this.focused) return;
        const keyCode = event.keyCode;
        this.pressedKeys.delete(keyCode);
        const actions = this.keyToAction.get(keyCode);
        if (actions) {
            for (const actionName of actions) {
                const action = this.actions.get(actionName);
                if (action && action.enabled && this.activeActions.has(actionName)) {
                    let stillActive = false;
                    for (const key of action.keys) {
                        if (this.pressedKeys.has(key)) {
                            stillActive = true;
                            break;
                        }
                    }
                    if (!stillActive) {
                        this.activeActions.delete(actionName);
                        this.dispatchEvent(InputController.ACTION_DEACTIVATED, actionName);
                    }
                }
            }
        }
    }

    Focus() { this.focused = true; }
    Blur() {
        this.focused = false;
        this.clearPressedKeys();
    }

    clearPressedKeys() {
        const prevActions = Array.from(this.activeActions);
        this.pressedKeys.clear();
        this.activeActions.clear();
        for (const actionName of prevActions) {
            const action = this.actions.get(actionName);
            if (action && action.enabled) this.dispatchEvent(InputController.ACTION_DEACTIVATED, actionName);
        }
    }

    dispatchEvent(eventName, actionName) {
        if (!this.target || !this.enabled || !this.focused) return;
        const event = new CustomEvent(eventName, { detail: { action: actionName }, bubbles: true });
        this.target.dispatchEvent(event);
    }
}