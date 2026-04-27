import path from "node:path";
import { fileExists, readJsonFile } from "./fs.js";
import type { ProjectAdapter } from "./types.js";

export interface LoadedProjectAdapter {
  adapter: ProjectAdapter;
  source: "explicit" | "inferred";
  path?: string;
}

interface PackageJsonShape {
  name?: string;
  scripts?: Record<string, string>;
  packageManager?: string;
}

export function loadProjectAdapter(projectRoot: string): LoadedProjectAdapter {
  const adapterPath = path.join(projectRoot, ".dev", "project.json");
  if (fileExists(adapterPath)) {
    return {
      adapter: readJsonFile<ProjectAdapter>(adapterPath),
      source: "explicit",
      path: adapterPath,
    };
  }

  const inferred = inferProjectAdapter(projectRoot);
  return { adapter: inferred, source: "inferred" };
}

function inferProjectAdapter(projectRoot: string): ProjectAdapter {
  const packageJsonPath = path.join(projectRoot, "package.json");
  const name = path.basename(projectRoot);

  if (!fileExists(packageJsonPath)) {
    return {
      name,
      packageManager: "other",
      commands: {},
    };
  }

  const packageJson = readJsonFile<PackageJsonShape>(packageJsonPath);
  const scripts = packageJson.scripts ?? {};

  return {
    name: packageJson.name ?? name,
    packageManager: inferPackageManager(packageJson.packageManager),
    commands: {
      test: scripts.test,
      lint: scripts.lint,
      build: scripts.build,
      typecheck: scripts.typecheck,
      dev: scripts.dev,
      install: scripts.install,
      format: scripts.format,
    },
  };
}

function inferPackageManager(packageManagerField?: string): ProjectAdapter["packageManager"] {
  if (!packageManagerField) {
    return "npm";
  }

  if (packageManagerField.startsWith("pnpm")) {
    return "pnpm";
  }
  if (packageManagerField.startsWith("yarn")) {
    return "yarn";
  }
  if (packageManagerField.startsWith("npm")) {
    return "npm";
  }

  return "other";
}
