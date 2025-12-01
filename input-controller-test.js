(function() {
    const testArea = document.getElementById('testArea');
    const box = document.getElementById('box');
    const log = document.getElementById('log');

    const KEY_CODES = {
        LEFT: 37,
        A: 65,
        RIGHT: 39,
        D: 68,
        UP: 38,
        W: 87,
        DOWN: 40,
        S: 83,
        SPACE: 32
    };

    const actions = {
        'left': { keys: [KEY_CODES.LEFT, KEY_CODES.A], enabled: true },
        'right': { keys: [KEY_CODES.RIGHT, KEY_CODES.D], enabled: true },
        'up': { keys: [KEY_CODES.UP, KEY_CODES.W], enabled: true },
        'down': { keys: [KEY_CODES.DOWN, KEY_CODES.S], enabled: true }
    };

    const controller = new InputController(actions, testArea);

    let x = 200;
    let y = 150;

    function addLog(text) {
        const p = document.createElement('p');
        p.textContent = text;
        log.appendChild(p);
        if (log.children.length > 10) log.removeChild(log.firstChild);
    }

    function updateBox() {
        const speed = 5;
        if (controller.isActionActive('left')) x -= speed;
        if (controller.isActionActive('right')) x += speed;
        if (controller.isActionActive('up')) y -= speed;
        if (controller.isActionActive('down')) y += speed;

        box.style.left = x + 'px';
        box.style.top = y + 'px';
    }

    testArea.addEventListener(InputController.ACTION_ACTIVATED, function(e) {
        addLog('Нажато: ' + e.detail.action);
    });

    testArea.addEventListener(InputController.ACTION_DEACTIVATED, function(e) {
        addLog('Отжато: ' + e.detail.action);
    });

    document.getElementById('attachBtn').onclick = function() {
        controller.attach(testArea);
        addLog('Контроллер подключен');
    };

    document.getElementById('detachBtn').onclick = function() {
        controller.detach();
        addLog('Контроллер отключен');
    };

    document.getElementById('jumpBtn').onclick = function() {
        controller.bindActions({
            'jump': { keys: [KEY_CODES.SPACE], enabled: true }
        });
        addLog('Прыжок на пробел добавлен');
    };

    document.getElementById('enableBtn').onclick = function() {
        controller.enabled = true;
        addLog('Контроллер включен');
    };

    document.getElementById('disableBtn').onclick = function() {
        controller.enabled = false;
        addLog('Контроллер выключен');
    };

    function gameLoop() {
        updateBox();
        requestAnimationFrame(gameLoop);
    }

    gameLoop();
})();