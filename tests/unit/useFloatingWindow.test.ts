import { describe, expect, it } from 'vitest';
import { dragRect, fitRect } from '@/hooks/useFloatingWindow';

const min = { width: 300, height: 200 };
const view = { width: 1000, height: 700 };
const at = { x: 400, y: 200, width: 400, height: 300 };

describe('떠 있는 창', () => {
  it('화면 밖 자리는 안으로, 작은 화면이면 화면에 맞춤', () => {
    expect(fitRect({ ...at, x: 5000, y: -50 }, min, view)).toEqual({
      x: 592,
      y: 8,
      width: 400,
      height: 300,
    });
    expect(fitRect(at, min, { width: 280, height: 150 })).toEqual({
      x: 8,
      y: 8,
      width: 264,
      height: 134,
    });
  });

  it('왼쪽·위를 끌면 오른쪽 아래는 그대로, 최소 크기에서 멈춤', () => {
    expect(dragRect(at, 'nw', -50, -20, min, view)).toEqual({
      x: 350,
      y: 180,
      width: 450,
      height: 320,
    });
    expect(dragRect(at, 'nw', 900, 900, min, view)).toEqual({
      x: 500,
      y: 300,
      width: 300,
      height: 200,
    });
  });

  it('오른쪽·아래는 화면 끝에서 멈추고 자리는 그대로', () => {
    expect(dragRect(at, 'se', 900, 900, min, view)).toEqual({
      x: 400,
      y: 200,
      width: 592,
      height: 492,
    });
  });
});
