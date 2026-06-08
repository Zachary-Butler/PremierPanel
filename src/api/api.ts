import * as uxpAPI from "./uxp";
import * as fileService from "./file-service";

export const api = {
  ...uxpAPI,
  openFile: fileService.openFile,
};

export type API = typeof api;
