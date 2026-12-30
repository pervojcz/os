type ApiReleaseAsset = {
  name: string;
  browser_download_url: string;
};

function convertApiReleaseAsset(apiAsset: ApiReleaseAsset) {
  return {
    name: apiAsset.name,
    url: apiAsset.browser_download_url,
  };
}

type ApiRelease = {
  id: number;
  tag_name: string;
  name: string;
  published_at: string;
  assets: ApiReleaseAsset[];
};

function convertApiRelease(apiRelease: ApiRelease) {
  return {
    id: apiRelease.id,
    version: `tags/${apiRelease.tag_name}`,
    name: apiRelease.name,
    publishedAt: new Date(apiRelease.published_at),
    assets: apiRelease.assets.map(convertApiReleaseAsset),
  };
}

type ApiFileObject = {
  name: string;
  path: string;
  sha: string;
  url: string;
  html_url: string;
  git_url: string;
} & (
  | ({
      type: "file";
      size: number;
      download_url: string;
    } & (
      | { encoding: "none"; content: "" }
      | { encoding: "base64"; content: string }
    ))
  | {
      type: "dir";
      entries: Omit<ApiFileObject, "encoding" | "entries">[];
    }
  | {
      type: "symlink";
      size: number;
      target: string;
      download_url: string;
    }
  | {
      type: "submodule";
      submodule_git_url: string;
    }
);

async function fetchGitHubRes<T = unknown>(
  ...args: Parameters<typeof fetch>
): Promise<
  | { ok: false; status: "error"; error: { message: string } }
  | { ok: true; status: "success"; data: T }
> {
  try {
    const res = await fetch(...args);
    const json = await res.json();

    if (!res.ok) {
      return {
        ok: false,
        status: "error",
        error: {
          message: `${json.message}`,
        },
      };
    }

    return {
      ok: true,
      status: "success",
      data: json as T,
    };
  } catch (err) {
    return {
      ok: false,
      status: "error",
      error: {
        message: `${err}`,
      },
    };
  }
}

export async function listReleases(repo: `${string}/${string}`) {
  const url = `https://api.github.com/repos/${repo}/releases`;
  const res = await fetchGitHubRes<ApiRelease[]>(url);
  if (!res.ok) throw new Error(res.error.message);
  return res.data.map(convertApiRelease);
}

export async function getReleaseAssets(
  repo: `${string}/${string}`,
  version: "latest" | number | `tags/${string}` = "latest",
) {
  const url = `https://api.github.com/repos/${repo}/releases/${version}`;
  const res = await fetchGitHubRes<{ assets: ApiReleaseAsset[] }>(url);
  if (!res.ok) throw new Error(res.error.message);
  return res.data.assets.map(convertApiReleaseAsset);
}

export async function getFileObject(
  repo: `${string}/${string}`,
  path: string,
  ref?: string,
) {
  const base = `https://api.github.com/repos/${repo}/contents/`;
  const url = new URL(path.trim().replace(/^\//, ""), base);
  if (!url.href.startsWith(base)) throw new Error("Invalid path");
  if (ref) url.searchParams.set("ref", ref);
  const res = await fetchGitHubRes<ApiFileObject>(url, {
    headers: { Accept: "application/vnd.github.object" },
  });
  if (!res.ok) throw new Error(res.error.message);
  return res.data;
}

export function decodeFileObjectContent(fileObject: ApiFileObject) {
  if (fileObject.type != "file" || fileObject.encoding == "none") {
    throw new Error("Unsupported file object");
  }
  return Buffer.from(fileObject.content, fileObject.encoding);
}

export async function getFileObjectContent(
  ...args: Parameters<typeof getFileObject>
) {
  return getFileObject(...args).then(decodeFileObjectContent);
}
