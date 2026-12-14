import { cn } from "@/lib/utils";

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: "div" | "section" | "article";
}

export function Container({
  className,
  as: Comp = "div",
  ...props
}: ContainerProps) {
  return <Comp className={cn("container", className)} {...props} />;
}
