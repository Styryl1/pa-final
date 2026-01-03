import React, { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { View, type ViewProps } from "react-native";

export type SwipeBlockerRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type SwipeBlockerContextValue = {
  registerBlocker: (id: string, rect: SwipeBlockerRect) => void;
  unregisterBlocker: (id: string) => void;
};

export const SwipeBlockerContext = createContext<SwipeBlockerContextValue | null>(null);

export function SwipeBlocker({ children, ...rest }: ViewProps) {
  const context = useContext(SwipeBlockerContext);
  const viewRef = useRef<View>(null);
  const idRef = useRef(`swipe-blocker-${Math.random().toString(36).slice(2, 9)}`);

  const register = useCallback(() => {
    if (!context || !viewRef.current) {
      return;
    }
    viewRef.current.measureInWindow((x, y, width, height) => {
      if (width > 0 && height > 0) {
        context.registerBlocker(idRef.current, { x, y, width, height });
      }
    });
  }, [context]);

  useEffect(() => {
    const id = idRef.current;
    return () => {
      context?.unregisterBlocker(id);
    };
  }, [context]);

  return (
    <View ref={viewRef} onLayout={register} {...rest}>
      {children}
    </View>
  );
}
