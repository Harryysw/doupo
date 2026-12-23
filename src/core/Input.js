/**
 * 输入管理器
 * 统一处理键盘与鼠标输入（含右键格挡/弹反与左键长按蓄力）、自定义键位映射、防失焦卡键
 */
export class Input {
  constructor(canvas, settingsManager = null) {
    this.canvas = canvas;
    this.settingsManager = settingsManager;
    this.keys = new Map();
    this.justPressedKeys = new Set();

    this.mouse = {
      screenX: window.innerWidth / 2,
      screenY: window.innerHeight / 2,
      worldX: 0,
      worldY: 0,
      leftDown: false,
      rightDown: false,
      leftJustPressed: false,
      leftJustReleased: false,
      rightJustPressed: false,
      rightJustReleased: false
    };

    this.camera = null;
    this._bindEvents();
  }

  setCamera(camera) {
    this.camera = camera;
  }

  setSettingsManager(settingsManager) {
    this.settingsManager = settingsManager;
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (!this.keys.get(e.code)) {
        this.justPressedKeys.add(e.code);
      }
      this.keys.set(e.code, true);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.set(e.code, false);
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.screenX = e.clientX;
      this.mouse.screenY = e.clientY;
      this.refreshMouseWorld();
    });

    window.addEventListener('mousedown', (e) => {
      if (e.target !== this.canvas) return;
      if (e.button === 0) {
        this.mouse.leftDown = true;
        this.mouse.leftJustPressed = true;
      } else if (e.button === 2) {
        this.mouse.rightDown = true;
        this.mouse.rightJustPressed = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0 && this.mouse.leftDown) {
        this.mouse.leftDown = false;
        this.mouse.leftJustReleased = true;
      }
      if (e.button === 2 && this.mouse.rightDown) {
        this.mouse.rightDown = false;
        this.mouse.rightJustReleased = true;
      }
    });

    window.addEventListener('blur', () => {
      this.reset();
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  reset() {
    this.keys.clear();
    this.justPressedKeys.clear();
    this.mouse.leftDown = false;
    this.mouse.rightDown = false;
    this.mouse.leftJustPressed = false;
    this.mouse.leftJustReleased = false;
    this.mouse.rightJustPressed = false;
    this.mouse.rightJustReleased = false;
  }

  refreshMouseWorld() {
    if (this.camera) {
      const worldPos = this.camera.screenToWorld(this.mouse.screenX, this.mouse.screenY);
      this.mouse.worldX = worldPos.x;
      this.mouse.worldY = worldPos.y;
    } else {
      this.mouse.worldX = this.mouse.screenX;
      this.mouse.worldY = this.mouse.screenY;
    }
  }

  isKeyDown(code) {
    return !!this.keys.get(code);
  }

  isJustPressed(code) {
    return this.justPressedKeys.has(code);
  }

  isActionDown(action) {
    const code = this.settingsManager ? this.settingsManager.getBind(action) : null;
    return code ? this.isKeyDown(code) : false;
  }

  isActionJustPressed(action) {
    const code = this.settingsManager ? this.settingsManager.getBind(action) : null;
    return code ? this.isJustPressed(code) : false;
  }

  getMovementVector() {
    let dx = 0;
    let dy = 0;
    const upCode = this.settingsManager ? this.settingsManager.getBind('up') : 'KeyW';
    const downCode = this.settingsManager ? this.settingsManager.getBind('down') : 'KeyS';
    const leftCode = this.settingsManager ? this.settingsManager.getBind('left') : 'KeyA';
    const rightCode = this.settingsManager ? this.settingsManager.getBind('right') : 'KeyD';

    if (this.isKeyDown(upCode) || this.isKeyDown('ArrowUp')) dy -= 1;
    if (this.isKeyDown(downCode) || this.isKeyDown('ArrowDown')) dy += 1;
    if (this.isKeyDown(leftCode) || this.isKeyDown('ArrowLeft')) dx -= 1;
    if (this.isKeyDown(rightCode) || this.isKeyDown('ArrowRight')) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }
    return { dx, dy };
  }

  endFrame() {
    this.justPressedKeys.clear();
    this.mouse.leftJustPressed = false;
    this.mouse.leftJustReleased = false;
    this.mouse.rightJustPressed = false;
    this.mouse.rightJustReleased = false;
    this.refreshMouseWorld();
  }
}
