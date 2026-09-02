import { inputManager } from './InputManager';

export class MouseAdapter {
  private isMouseDown: boolean = false;
  private attachedElement: HTMLElement | null = null;

  public attach(element: HTMLElement) {
    this.detach();
    this.attachedElement = element;

    element.addEventListener('mousemove', this.onMouseMove);
    element.addEventListener('mousedown', this.onMouseDown);
    element.addEventListener('mouseup', this.onMouseUp);

    element.addEventListener('touchmove', this.onTouchMove, { passive: false });
    element.addEventListener('touchstart', this.onTouchStart, { passive: false });
    element.addEventListener('touchend', this.onTouchEnd);
  }

  public detach() {
    if (!this.attachedElement) return;
    this.attachedElement.removeEventListener('mousemove', this.onMouseMove);
    this.attachedElement.removeEventListener('mousedown', this.onMouseDown);
    this.attachedElement.removeEventListener('mouseup', this.onMouseUp);

    this.attachedElement.removeEventListener('touchmove', this.onTouchMove);
    this.attachedElement.removeEventListener('touchstart', this.onTouchStart);
    this.attachedElement.removeEventListener('touchend', this.onTouchEnd);
    this.attachedElement = null;
  }

  private onMouseMove = (e: MouseEvent) => {
    inputManager.updateRawInput(e.clientX, e.clientY, this.isMouseDown, 'mouse');
  };

  private onMouseDown = (e: MouseEvent) => {
    this.isMouseDown = true;
    inputManager.updateRawInput(e.clientX, e.clientY, true, 'mouse');
  };

  private onMouseUp = () => {
    this.isMouseDown = false;
    const current = inputManager.getCurrentInput();
    inputManager.updateRawInput(current.x, current.y, false, 'mouse');
  };

  private onTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      inputManager.updateRawInput(touch.clientX, touch.clientY, true, 'mouse');
    }
  };

  private onTouchStart = (e: TouchEvent) => {
    e.preventDefault();
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      inputManager.updateRawInput(touch.clientX, touch.clientY, true, 'mouse');
    }
  };

  private onTouchEnd = () => {
    const current = inputManager.getCurrentInput();
    inputManager.updateRawInput(current.x, current.y, false, 'mouse');
  };
}

export const mouseAdapter = new MouseAdapter();
