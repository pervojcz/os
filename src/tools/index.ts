import * as download from "./download";
import * as dracut from "./dracut";
import * as environment from "./environment";
import * as fedora from "./fedora";
import * as files from "./files";
import * as fonts from "./fonts";
import * as formatsOsrelease from "./formats-osrelease";
import * as git from "./git";
import * as github from "./github";
import * as gschema from "./gschema";
import * as oras from "./oras";
import * as packages from "./packages";
import * as repos from "./repos";
import * as ublue from "./ublue";
import * as utils from "./utils";

const tools = {
  download,
  dracut,
  environment,
  fedora,
  files,
  fonts,
  formats: {
    osrelease: formatsOsrelease,
  },
  git,
  github,
  gschema,
  oras,
  packages,
  repos,
  ublue,
  utils,
};

export default tools;
