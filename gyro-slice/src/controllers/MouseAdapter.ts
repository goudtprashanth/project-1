import { inputManager } from './InputManager';

export class MouseAdapter {
  private isMouseDown: boolean = false;
  private attachedElement: HTMLElement | null = null;

  public attach(element: HTMLElement) {
    this.detach();
    this.attachedElement = element;

    element.addEventListener('mousemove', this.onMouseMove, { passive: true });
    element.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);

    // Touch events for mobile screens
    element.addEventListener('touchmove', this.onTouchMove, { passive: false });
    element.addEventListener('touchstart', this.onTouchStart, { passive: false });
    window.addEventListener('touchend', this.onTouchEnd);
    window.addEventListener('touchcancel', this.onTouchEnd);
  }

  public detach() {
    if (!this.attachedElement) return;
    this.attachedElement.removeEventListener('mousemove', this.onMouseMove);
    this.attachedElement.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);

    this.attachedElement.removeEventListener('touchmove', this.onTouchMove);
    this.attachedElement.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('touchcancel', this.onTouchEnd);
    this.attachedElement = null;
  }

  private getElementCoordinates(clientX: number, clientY: number): { x: number; y: number } {
    if (!this.attachedElement) return { x: clientX, y: clientY };

    const rect = this.attachedElement.getBoundingClientRect();
    const canvas = this.attachedElement as HTMLCanvasElement;

    // Accurate canvas scale mapping for responsive and Retina / high-DPI viewports
    const scaleX = canvas.width && rect.width > 0 ? canvas.width / rect.width : 1;
    const scaleY = canvas.height && rect.height > 0 ? canvas.height / rect.height : 1;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  private onMouseMove = (e: MouseEvent) => {
    const coords = this.getElementCoordinates(e.clientX, e.clientY);
    inputManager.updateRawInput(coords.x, coords.y, this.isMouseDown, 'mouse');
  };

  private onMouseDown = (e: MouseEvent) => {
    this.isMouseDown = true;
    const coords = this.getElementCoordinates(e.clientX, e.clientY);
    inputManager.updateRawInput(coords.x, coords.y, true, 'mouse');
  };

  private onMouseUp = () => {
    this.isMouseDown = false;
    const current = inputManager.getCurrentInput();
    inputManager.updateRawInput(current.x, current.y, false, 'mouse');
  };

  private onTouchMove = (e: TouchEvent) => {
    if (e.cancelable) e.preventDefault();
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const coords = this.getElementCoordinates(touch.clientX, touch.clientY);
      inputManager.updateRawInput(coords.x, coords.y, true, 'mouse');
    }
  };

  private onTouchStart = (e: TouchEvent) => {
    if (e.cancelable) e.preventDefault();
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const coords = this.getElementCoordinates(touch.clientX, touch.clientY);
      inputManager.updateRawInput(coords.x, coords.y, true, 'mouse');
    }
  };

  private onTouchEnd = () => {
    const current = inputManager.getCurrentInput();
    inputManager.updateRawInput(current.x, current.y, false, 'mouse');
  };
}

export const mouseAdapter = new MouseAdapter();
