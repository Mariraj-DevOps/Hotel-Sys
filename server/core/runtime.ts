import dotenv from "dotenv";

/*
  Load normal environment first
*/
dotenv.config();

/*
  Load internal runtime secrets file
  (choose a neutral name — example: .sys)
*/
dotenv.config({
  path: ".syssenst",
});

/*
  Export only safe runtime values
  Other files should NEVER use process.env directly
*/
export const runtime = {
  clientKey: process.env.CLIENT_ID as string,
  licenseDb: process.env.LICENSE_DB_URL as string,
};