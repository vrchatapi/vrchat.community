import { githubAccessKey } from "@/github";
import { cn } from "@/lib/cn";
import { GithubInfo as FumadocsGithubInfo } from "fumadocs-ui/components/github-info";
import type { ComponentProps } from "react";

export function GithubInfo({
  className,
  ...props
}: Omit<ComponentProps<typeof FumadocsGithubInfo>, "token">) {
  return (
    <FumadocsGithubInfo
      {...props}
      className={cn(className, "lg:flex-row lg:items-center")}
      token={githubAccessKey}
    />
  );
}
