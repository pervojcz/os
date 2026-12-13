type ApiAsset = {
  name: string;
  browser_download_url: string;
};

function convertApiAsset(apiAsset: ApiAsset) {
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
  assets: ApiAsset[];
};

function convertApiRelease(apiRelease: ApiRelease) {
  return {
    id: apiRelease.id,
    version: `tags/${apiRelease.tag_name}`,
    name: apiRelease.name,
    publishedAt: new Date(apiRelease.published_at),
    assets: apiRelease.assets.map(convertApiAsset),
  };
}

export async function listReleases(repo: `${string}/${string}`) {
  const url = `https://api.github.com/repos/${repo}/releases`;
  const data = await fetch(url).then((res) => res.json());
  return (data as ApiRelease[]).map(convertApiRelease);
}

export async function getReleaseAssets(
  repo: `${string}/${string}`,
  version: "latest" | number | `tags/${string}` = "latest",
) {
  const url = `https://api.github.com/repos/${repo}/releases/${version}`;
  const data = await fetch(url).then((res) => res.json());
  return (data.assets as ApiAsset[]).map(convertApiAsset);
}
