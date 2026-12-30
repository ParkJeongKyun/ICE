import React from 'react';

/**
 * 한 부분을 그리다 난 오류가 앱 전체(열린 탭, 메모)를 지우지 않게 그 부분만 안내로 바꿈
 * key를 바꾸면 다시 그려 봄
 */
export default class PartBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('[PartBoundary]', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
