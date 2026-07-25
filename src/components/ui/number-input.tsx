"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "value"> {
  value: number;
  onChange: (v: number) => void;
  decimal?: boolean;
}

export function NumberInput({ value, onChange, decimal, min, max, className, ...props }: NumberInputProps) {
  const [str, setStr] = React.useState(() => String(value));
  const [focused, setFocused] = React.useState(false);

  const minNum = min !== undefined ? Number(min) : undefined;
  const maxNum = max !== undefined ? Number(max) : undefined;

  const clamp = (v: number): number => {
    if (minNum !== undefined && v < minNum) return minNum;
    if (maxNum !== undefined && v > maxNum) return maxNum;
    return v;
  };

  React.useEffect(() => {
    if (!focused) setStr(String(value));
  }, [value, focused]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "-" || e.key === "e" || e.key === "E") {
      e.preventDefault();
    }
  };

  return (
    <Input
      type="text"
      inputMode={decimal ? "decimal" : "numeric"}
      value={focused ? str : (value === 0 && !props.placeholder ? "" : String(value))}
      onKeyDown={handleKeyDown}
      onChange={(e) => {
        const raw = e.target.value;
        const regex = decimal ? /^\d*\.?\d{0,2}$/ : /^\d*$/;
        if (raw === "" || regex.test(raw)) {
          setStr(raw);
          if (raw !== "") {
            const parsed = decimal ? parseFloat(raw) : parseInt(raw, 10);
            if (!isNaN(parsed)) onChange(clamp(parsed));
          } else if (decimal) {
            onChange(clamp(0));
          }
        }
      }}
      onFocus={(e) => {
        setFocused(true);
        setStr(String(value));
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        if (str === "" || str === ".") setStr("0");
        const n = Number(str || "0");
        if (!isNaN(n)) onChange(clamp(n));
        props.onBlur?.(e);
      }}
      className={className}
      {...props}
    />
  );
}
