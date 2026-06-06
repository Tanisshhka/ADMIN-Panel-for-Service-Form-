import React from "react";
import { cn } from "../../lib/utils";

const variantStyles = {
  default:
    "bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-700",
  elevated: "bg-white shadow-md dark:bg-gray-800",
  outlined: "border-2 border-gray-200 bg-transparent dark:border-gray-700",
};

export const CardHeader = ({ className, children, ...props }) => (
  <div
    className={cn(
      "border-b border-gray-200 px-6 py-4 dark:border-gray-700",
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardBody = ({ className, children, ...props }) => (
  <div className={cn("px-6 py-4", className)} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ className, children, ...props }) => (
  <div
    className={cn(
      "border-t border-gray-200 px-6 py-4 dark:border-gray-700",
      className
    )}
    {...props}
  >
    {children}
  </div>
);

const Card = ({
  variant = "default",
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn("rounded-xl", variantStyles[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;

