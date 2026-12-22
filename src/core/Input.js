/**
 * 输入管理器
 * 统一处理键盘与鼠标输入、屏幕到世界坐标换算、防失焦卡键与防弹窗穿透
 */
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Map();
    this.justPressedKeys = new Set();

    // 鼠标屏幕坐标与状态
    this.mouse = {
      screenX: window.innerWidth / 2,
      screenY: window.innerHeight / 2,
      worldX: 0,
      worldY: 0,
      leftDown: false,
      rightDown: false,
      leftJustPressed: false
    };

    this.camera = null;
    this._bindEvents();
  }

  setCamera(camera) {
    this.camera = camera;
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
      // 若点击在 UI 弹窗/按钮上，不触发画布攻击
      if (e.target !== this.canvas) return;
      if (e.button === 0) {
        this.mouse.leftDown = true;
        this.mouse.leftJustPressed = true;
      } else if (e.button === 2) {
        this.mouse.rightDown = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.leftDown = false;
      if (e.button === 2) this.mouse.rightDown = false;
    });

    // 窗口失焦时清空按键，杜绝自动乱跑卡键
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
  }

  clearTransient() {
    this.justPressedKeys.clear();
    this.mouse.leftJustPressed = false;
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

  getMovementVector() {
    let dx = 0;
    let dy = 0;
    if (this.isKeyDown('KeyW') || this.isKeyDown('ArrowUp')) dy -= 1;
    if (this.isKeyDown('KeyS') || this.isKeyDown('ArrowDown')) dy += 1;
    if (this.isKeyDown('KeyA') || this.isKeyDown('ArrowLeft')) dx -= 1;
    if (this.isKeyDown('KeyD') || this.isKeyDown('ArrowRight')) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }
    return { dx, dy };
  }

  // 每帧结束时清空单次触发状态
  endFrame() {
    this.justPressedKeys.clear();
    this.mouse.leftJustPressed = false;
    this.refreshMouseWorld();
  }
}
