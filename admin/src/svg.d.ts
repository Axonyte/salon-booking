import * as React from "react";

declare module "*.svg" {
  const content: React.FunctionComponent<React.SVGProps<SVGSVGElement> & { className?: string }>;
  export default content;
}
