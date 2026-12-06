import React, { isValidElement, cloneElement } from "react";
import { BottomNavbarAction, type BottomNavbarActionProps } from "./BottomNavbarAction";

export interface BottomNavbarProps {
  children: React.ReactNode;
  value: string;
  onChangeValue: (value: string) => void;
}

export const BottomNavbar: React.FC<BottomNavbarProps> = ({
  children,
  value,
  onChangeValue,
}) => {
  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 z-50 w-full bg-white border-t border-gray-200 dark:bg-neutral-900 dark:border-neutral-800"
    >
      <div className="flex items-stretch justify-center h-full max-w-lg mx-auto font-medium">
        {React.Children.map(children, (child) => {
          if (isValidElement(child) && child.type === BottomNavbarAction) {
            return cloneElement(
              child as React.ReactElement<BottomNavbarActionProps>,
              {
                selectedValue: value,
                onChangeValue,
              }
            );
          }
          return null;
        })}
      </div>
    </nav>
  );
};