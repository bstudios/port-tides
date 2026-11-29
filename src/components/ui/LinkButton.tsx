import { Button, type ButtonProps } from "@mantine/core";
import { Link, type LinkProps } from "@tanstack/react-router";
import type React from "react";

/**
 * A router link that looks like a button. Rendering the anchor as the button's
 * root avoids a <button> nested inside an <a>, which is invalid HTML and gives
 * keyboard users two tab stops for one control.
 */
export function LinkButton({
  to,
  params,
  "aria-label": ariaLabel,
  ...buttonProps
}: ButtonProps & {
  to: LinkProps["to"];
  params?: LinkProps["params"];
  "aria-label"?: string;
  children?: React.ReactNode;
}) {
  return (
    <Button
      {...buttonProps}
      renderRoot={(rootProps) => (
        <Link to={to} params={params} aria-label={ariaLabel} {...rootProps} />
      )}
    />
  );
}
