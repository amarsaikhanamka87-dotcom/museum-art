'use client';
import { Component, type ReactNode } from 'react';

interface BoundaryState {
  hasFailed: boolean;
}

/** Keeps one broken upload (unreadable image or model) from taking down the whole hall. */
export class ExhibitBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasFailed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasFailed: true };
  }

  render() {
    return this.state.hasFailed ? null : this.props.children;
  }
}
