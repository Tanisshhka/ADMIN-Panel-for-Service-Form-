import React from "react";
import { cn } from "../../lib/utils";

type CardVariant = "default" | "elevated" | "outlined";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const variantStyles: Record<CardVariant, string> = {
  default:
    "bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-700",
  elevated:
    "bg-white shadow-md dark:bg-gray-800",
  outlined:
    "border-2 border-gray-200 bg-transparent dark:border-gray-700",
};

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {}
interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardHeader: React.FC<CardHeaderProps> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn("border-b border-gray-200 px-6 py-4 dark:border-gray-700", className)}
    {...props}
  >
    {children}
  </div>
);

export const CardBody: React.FC<CardBodyProps> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn("px-6 py-4", className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<CardFooterProps> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn("border-t border-gray-200 px-6 py-4 dark:border-gray-700", className)}
    {...props}
  >
    {children}
  </div>
);

const Card: React.FC<CardProps> = ({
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
