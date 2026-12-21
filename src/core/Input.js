/**
 * 输入管理器
 * 统一处理键盘与鼠标输入，支持屏幕坐标到世界坐标的实时转换
 */
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Map();
    this.justPressedKeys = new Set();
    
    // 鼠标屏幕坐标与状态
    this.mouse = {
      screenX: 0,
      screenY: 0,
      worldX: 0,
      worldY: 0,
      leftDown: false,
      rightDown: false,
      leftJustPressed: false
    };

    this.camera = null; // 稍后挂载摄像机实例以换算坐标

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
      this._updateMouseWorld();
    });

    window.addEventListener('mousedown', (e) => {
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

    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _updateMouseWorld() {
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
    this._updateMouseWorld();
  }
}
